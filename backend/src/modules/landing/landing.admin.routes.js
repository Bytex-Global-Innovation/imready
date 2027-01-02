'use strict';

const express = require('express');
const landingController = require('@modules/landing/landing.controller');
const { requireAdmin } = require('@modules/auth/admin.guard');

const router = express.Router();

router.use(requireAdmin);
router.get('/clients', landingController.listShareProblems);
router.get('/clients/:id', landingController.getShareProblem);
router.get('/launch-requests', landingController.listLaunchRequests);
router.delete('/launch-requests/:id', landingController.deleteLaunchRequest);
router.get('/analytics', landingController.getAnalytics);

module.exports = router;
