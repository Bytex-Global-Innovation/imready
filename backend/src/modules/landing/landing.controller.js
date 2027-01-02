'use strict';

const landingService = require('@modules/landing/landing.service');
const analyticsService = require('@modules/landing/landing-analytics.service');

const ANALYTICS_RANGES = [7, 30, 90];

async function saveInterest(req, res, next) {
  try {
    const result = await landingService.saveInterest(req.body);
    return res.status(201).json({
      success: true,
      message: 'Interest saved',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function saveDetails(req, res, next) {
  try {
    const result = await landingService.saveDetails(req.params.uuid, req.body);
    return res.status(200).json({
      success: true,
      message: 'Problem shared',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function listShareProblems(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const search = req.query.search || '';
    const result = await landingService.listShareProblems({
      page,
      pageSize,
      search,
    });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getShareProblem(req, res, next) {
  try {
    const result = await landingService.getShareProblem(req.params.id);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function saveLaunchRequest(req, res, next) {
  try {
    const result = await landingService.saveLaunchRequest(req.body);
    return res.status(201).json({
      success: true,
      message: 'Project request saved',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function listLaunchRequests(req, res, next) {
  try {
    const { page, pageSize, search } = req.query;
    const result = await landingService.listLaunchRequests({ page, pageSize, search });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function saveClick(req, res, next) {
  try {
    await analyticsService.saveClick(req.body);
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
}

async function getAnalytics(req, res, next) {
  try {
    const requested = Number(req.query.days);
    const days = ANALYTICS_RANGES.includes(requested) ? requested : 0;
    return res.status(200).json(await analyticsService.getAnalytics(days));
  } catch (err) {
    return next(err);
  }
}

async function deleteLaunchRequest(req, res, next) {
  try {
    return res.status(200).json(await landingService.deleteLaunchRequest(req.params.id));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  deleteLaunchRequest,
  saveClick,
  getAnalytics,
  saveLaunchRequest,
  listLaunchRequests,
  saveInterest,
  saveDetails,
  listShareProblems,
  getShareProblem,
};
