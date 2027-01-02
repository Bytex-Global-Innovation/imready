'use strict';

const crypto = require('crypto');
const { Op } = require('sequelize');
const LandingShareProblem = require('@modules/landing/landing-submission.model');
const LandingLaunchRequest = require('@modules/landing/launch-request.model');

function formatSubmittedAt(value) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function serializeClient(row, { includeMessage = false } = {}) {
  const base = {
    id: String(row.id),
    uuid: row.uuid,
    status: row.status,
    name: row.name,
    company: row.company,
    role: row.role || '',
    phone: row.phone,
    persona: row.persona || '',
    goal: row.goal || '',
    heardFrom: row.heardFrom || '',
    heardFromOther: row.heardFromOther || '',
    businessType: row.businessType || '',
    runningFor: row.runningFor || '',
    teamSize: row.teamSize || '',
    helpNeeded: Array.isArray(row.helpNeeded) ? row.helpNeeded : [],
    helpNeededOther: row.helpNeededOther || '',
    timeline: row.timeline || '',
    email: row.email || '',
    paymentReference: row.paymentReference || '',
    ideaStage: row.ideaStage || '',
    problem: row.problem || '',
    blocker: row.blocker || '',
    blockerOther: row.blockerOther || '',
    projectTypes: Array.isArray(row.projectTypes) ? row.projectTypes : [],
    projectTypeOther: row.projectTypeOther || '',
    readyPlan: Array.isArray(row.readyPlan) ? row.readyPlan : [],
    source: row.source,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    submittedAtLabel: formatSubmittedAt(row.createdAt),
  };

  if (includeMessage) {
    base.messageText = row.messageText || '';
  }

  return base;
}

/** Step 1. Creates the lead, or updates it when the founder edits step 1. */
async function saveInterest(payload) {
  const fields = {
    name: payload.name,
    company: payload.company,
    role: payload.role,
    phone: payload.phone,
    persona: payload.persona,
    goal: payload.goal,
    heardFrom: payload.heardFrom || null,
    heardFromOther: payload.heardFromOther || null,
  };

  const existing = payload.uuid
    ? await LandingShareProblem.findOne({ where: { uuid: payload.uuid } })
    : null;
  if (existing) {
    await existing.update(fields);
    return { uuid: existing.uuid };
  }

  const row = await LandingShareProblem.create({
    ...fields,
    uuid: crypto.randomUUID(),
    status: 'interested',
  });
  return { uuid: row.uuid };
}

/** Step 2. Completes the lead saved in step 1. */
async function saveDetails(uuid, payload) {
  const row = await LandingShareProblem.findOne({ where: { uuid } });
  if (!row) {
    const error = new Error('We could not find your signup. Please start again.');
    error.status = 404;
    throw error;
  }

  await row.update({
    businessType: payload.businessType,
    runningFor: payload.runningFor,
    teamSize: payload.teamSize,
    problem: payload.problem,
    blocker: payload.blocker,
    helpNeeded: payload.helpNeeded,
    helpNeededOther: payload.helpNeededOther || null,
    timeline: payload.timeline,
    status: 'submitted',
  });
  return { uuid: row.uuid };
}

async function listShareProblems({ page = 1, pageSize = 10, search } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safePageSize = Math.min(50, Math.max(1, Number(pageSize) || 10));
  const where = {};

  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    where[Op.or] = [
      { name: { [Op.like]: term } },
      { company: { [Op.like]: term } },
      { businessType: { [Op.like]: term } },
      { email: { [Op.like]: term } },
      { phone: { [Op.like]: term } },
      { paymentReference: { [Op.like]: term } },
    ];
  }

  const { rows, count } = await LandingShareProblem.findAndCountAll({
    where,
    order: [['id', 'DESC']],
    limit: safePageSize,
    offset: (safePage - 1) * safePageSize,
  });

  return {
    clients: rows.map((row) => serializeClient(row)),
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(count / safePageSize)),
    total: count,
  };
}

async function getShareProblem(id) {
  const row = await LandingShareProblem.findByPk(id);
  if (!row) {
    const error = new Error('Client submission not found');
    error.status = 404;
    throw error;
  }
  return serializeClient(row, { includeMessage: true });
}

async function saveLaunchRequest(payload) {
  const row = await LandingLaunchRequest.create({
    uuid: crypto.randomUUID(),
    name: payload.name,
    phone: payload.phone,
    company: payload.company,
    solutionType: payload.solutionType,
    problem: payload.problem,
  });
  return { uuid: row.uuid };
}

async function listLaunchRequests({ page = 1, pageSize = 10, search } = {}) {
  const safePage = Math.max(1, Math.floor(Number(page)) || 1);
  const safePageSize = Math.min(50, Math.max(1, Math.floor(Number(pageSize)) || 10));
  const where = {};

  const query = typeof search === 'string' ? search.trim() : '';
  if (query) {
    const term = `%${query}%`;
    where[Op.or] = ['name', 'company', 'phone', 'solutionType', 'problem'].map(
      (field) => ({ [field]: { [Op.like]: term } }),
    );
  }

  const { rows, count } = await LandingLaunchRequest.findAndCountAll({
    where,
    order: [['id', 'DESC']],
    limit: safePageSize,
    offset: (safePage - 1) * safePageSize,
  });

  return {
    clients: rows.map((row) => ({
      id: String(row.id),
      uuid: row.uuid,
      name: row.name,
      phone: row.phone,
      company: row.company,
      solutionType: row.solutionType,
      problem: row.problem,
      createdAt: row.createdAt,
      submittedAtLabel: formatSubmittedAt(row.createdAt),
    })),
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(count / safePageSize)),
    total: count,
  };
}

async function deleteLaunchRequest(id) {
  const deleted = /^\d{1,20}$/.test(String(id))
    ? await LandingLaunchRequest.destroy({ where: { id } })
    : 0;
  if (!deleted) {
    const error = new Error('This client was already deleted or does not exist.');
    error.status = 404;
    throw error;
  }
  return { id: String(id), deleted: true };
}

module.exports = {
  formatSubmittedAt,
  deleteLaunchRequest,
  saveLaunchRequest,
  listLaunchRequests,
  saveInterest,
  saveDetails,
  listShareProblems,
  getShareProblem,
};
