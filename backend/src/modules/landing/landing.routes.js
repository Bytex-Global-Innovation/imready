'use strict';

const express = require('express');
const landingController = require('@modules/landing/landing.controller');
const {
  interestSchema,
  detailsSchema,
  launchRequestSchema,
  clickSchema,
  validateBody,
} = require('@modules/landing/landing.validator');
const { createRateLimiter } = require('@middleware/rate-limit.middleware');

const router = express.Router();

// One signup is two requests, one per step.
const shareProblemLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'Too many submissions. Please try again in 15 minutes.',
});

router.post(
  '/share-problem',
  shareProblemLimiter,
  validateBody(interestSchema),
  landingController.saveInterest,
);

router.put(
  '/share-problem/:uuid',
  shareProblemLimiter,
  validateBody(detailsSchema),
  landingController.saveDetails,
);

router.post(
  '/launch-request',
  shareProblemLimiter,
  validateBody(launchRequestSchema),
  landingController.saveLaunchRequest,
);

// Separate from the form limiter so clicks never use up form submissions.
const clickLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 120 });

router.post(
  '/click',
  clickLimiter,
  validateBody(clickSchema),
  landingController.saveClick,
);

module.exports = router;
