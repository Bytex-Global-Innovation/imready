'use strict';

const { Op, fn, col, where: sequelizeWhere } = require('sequelize');
const LandingClickEvent = require('@modules/landing/click-event.model');
const LandingLaunchRequest = require('@modules/landing/launch-request.model');
const { CLICK_PLACEMENTS } = require('@modules/landing/landing.validator');
const { formatSubmittedAt } = require('@modules/landing/landing.service');

const REPEAT_LIMIT = 20;

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 330 * 60 * 1000;
const TREND_DAYS = 14;

/** Calendar day in India, e.g. "2027-01-02". */
const istDay = (value) =>
  new Date(new Date(value).getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);

async function saveClick({ event, placement, visitorId }) {
  await LandingClickEvent.create({ event, placement, visitorId });
}

const unique = (field) => [fn('COUNT', fn('DISTINCT', col(field))), 'users'];
const total = [fn('COUNT', col('id')), 'total'];
const counts = (row) => ({
  total: Number(row?.total || 0),
  users: Number(row?.users || 0),
});

const count = fn('COUNT', col('id'));

/** Groups with more than one row, most repeated first. */
function repeatGroups(Model, keys, where) {
  return Model.findAll({
    attributes: [
      ...keys,
      total,
      [fn('MAX', col('id')), 'lastId'],
      [fn('MIN', col('created_at')), 'firstAt'],
      [fn('MAX', col('created_at')), 'lastAt'],
    ],
    where,
    group: keys,
    having: sequelizeWhere(count, { [Op.gt]: 1 }),
    order: [[count, 'DESC'], [fn('MAX', col('id')), 'DESC']],
    raw: true,
  });
}

const repeatSpan = (row) => ({
  total: Number(row.total),
  firstAtLabel: formatSubmittedAt(row.firstAt),
  lastAtLabel: formatSubmittedAt(row.lastAt),
});

/** People and browsers that did the same thing more than once. */
async function getRepeats(where) {
  const [formGroups, clickGroups] = await Promise.all([
    repeatGroups(LandingLaunchRequest, ['phone'], where),
    repeatGroups(LandingClickEvent, ['event', 'visitorId'], where),
  ]);

  const topForms = formGroups.slice(0, REPEAT_LIMIT);
  const latest = topForms.length
    ? await LandingLaunchRequest.findAll({
        attributes: ['id', 'name', 'company'],
        where: { id: topForms.map((row) => row.lastId) },
        raw: true,
      })
    : [];
  const byId = new Map(latest.map((row) => [String(row.id), row]));

  return {
    forms: {
      users: formGroups.length,
      items: topForms.map((row) => {
        const client = byId.get(String(row.lastId));
        return {
          phone: row.phone,
          name: client?.name || '',
          company: client?.company || '',
          ...repeatSpan(row),
        };
      }),
    },
    clicks: {
      users: new Set(clickGroups.map((row) => row.visitorId)).size,
      groups: clickGroups.length,
      items: clickGroups.slice(0, REPEAT_LIMIT).map((row) => ({
        visitor: row.visitorId.slice(0, 8),
        event: row.event,
        ...repeatSpan(row),
      })),
    },
  };
}

/** `days` limits the totals to that many recent days; 0 means all time. */
async function getAnalytics(days) {
  const now = Date.now();
  const where = days ? { createdAt: { [Op.gte]: new Date(now - days * DAY_MS) } } : {};

  const trend = new Map();
  for (let i = TREND_DAYS - 1; i >= 0; i -= 1) {
    const date = istDay(now - i * DAY_MS);
    trend.set(date, { date, forms: 0, launch: 0, whatsapp: 0 });
  }
  const trendStart = new Date(`${[...trend.keys()][0]}T00:00:00+05:30`);
  const recent = { createdAt: { [Op.gte]: trendStart } };

  const repeatsPromise = getRepeats(where);
  repeatsPromise.catch(() => {});

  const [forms, solutions, byEvent, byPlacement, recentForms, recentClicks] =
    await Promise.all([
      LandingLaunchRequest.findOne({ attributes: [total, unique('phone')], where, raw: true }),
      LandingLaunchRequest.findAll({
        attributes: ['solutionType', total],
        where,
        group: ['solutionType'],
        order: [[fn('COUNT', col('id')), 'DESC']],
        raw: true,
      }),
      LandingClickEvent.findAll({
        attributes: ['event', total, unique('visitor_id')],
        where,
        group: ['event'],
        raw: true,
      }),
      LandingClickEvent.findAll({
        attributes: ['event', 'placement', total, unique('visitor_id')],
        where,
        group: ['event', 'placement'],
        raw: true,
      }),
      LandingLaunchRequest.findAll({ attributes: ['createdAt'], where: recent, raw: true }),
      LandingClickEvent.findAll({
        attributes: ['event', 'createdAt'],
        where: recent,
        raw: true,
      }),
    ]);

  for (const row of recentForms) {
    const day = trend.get(istDay(row.createdAt));
    if (day) day.forms += 1;
  }
  for (const row of recentClicks) {
    const day = trend.get(istDay(row.createdAt));
    if (day && row.event in CLICK_PLACEMENTS) day[row.event] += 1;
  }

  const clicks = {};
  for (const [event, placements] of Object.entries(CLICK_PLACEMENTS)) {
    clicks[event] = {
      ...counts(byEvent.find((row) => row.event === event)),
      placements: placements.map((placement) => ({
        placement,
        ...counts(
          byPlacement.find((row) => row.event === event && row.placement === placement),
        ),
      })),
    };
  }

  return {
    days,
    forms: counts(forms),
    clicks,
    repeats: await repeatsPromise,
    solutionTypes: solutions.map((row) => ({
      solutionType: row.solutionType,
      total: Number(row.total),
    })),
    trend: [...trend.values()],
  };
}

module.exports = { saveClick, getAnalytics };
