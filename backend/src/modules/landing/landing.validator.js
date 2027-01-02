'use strict';

const Joi = require('joi');

// Option ids and limits mirror admin/src/constants/share-problem.ts.
const PERSONAS = [
  'tech-founder',
  'non-tech-founder',
  'salon-owner',
  'school-owner',
  'smb-owner',
  'corporate',
  'other',
];
const GOALS = [
  'build-product',
  'idea-to-prototype',
  'solve-problem',
  'automate-process',
  'explore-ai',
  'build-ai-agent',
  'validate-idea',
  'not-sure',
];
const HEARD_FROM = [
  'whatsapp',
  'linkedin',
  'google',
  'founder',
  'college',
  'event',
  'other',
];
const RUNNING_FOR = ['just-starting', 'under-1-year', '1-3-years', '3-plus-years'];
const TEAM_SIZE = ['just-me', '2-10', '11-50', '50-plus'];
const BLOCKERS = ['no-time', 'no-tech-person', 'too-costly', 'unsure-works', 'other'];
const HELP_NEEDED = [
  'customer-app',
  'staff-tool',
  'whatsapp-reminders',
  'simple-reports',
  'not-sure',
  'other',
];
const TIMELINES = ['immediately', 'within-month', '1-3-months', 'exploring'];

/** Returns the number as +<country><number>, or null when it is not usable. */
function normalizePhone(value) {
  const raw = String(value).trim();
  if (!/^\+?[\d\s().-]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, '');

  if (raw.startsWith('+') && !digits.startsWith('91')) {
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }
  const local = digits.replace(/^(?:91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}

/** Trimmed text that must hold something readable, with one message per field. */
function text({ min, max, pattern, message }) {
  return Joi.string()
    .trim()
    .min(min)
    .max(max)
    .pattern(pattern)
    .required()
    .messages({
      '*': message,
      'string.max': `Keep this under ${max} characters.`,
    });
}

function choice(ids, message) {
  return Joi.string().valid(...ids).required().messages({ '*': message });
}

const otherText = (max, message) =>
  Joi.string().trim().min(2).max(max).required().messages({
    '*': message,
    'string.max': `Keep this under ${max} characters.`,
  });

const interestSchema = Joi.object({
  /** Present when the founder goes back and edits step 1. */
  uuid: Joi.string().guid().optional(),
  name: text({
    min: 2,
    max: 160,
    pattern: /^(?=.*\p{L})[\p{L}\p{M} .'’-]+$/u,
    message: 'Enter your name using letters only.',
  }),
  company: text({
    min: 2,
    max: 200,
    pattern: /[\p{L}\p{N}]/u,
    message: 'Enter your business name.',
  }),
  role: text({
    min: 2,
    max: 120,
    pattern: /\p{L}/u,
    message: 'Enter your role, e.g. Owner.',
  }),
  phone: Joi.string()
    .required()
    .custom((value, helpers) => normalizePhone(value) ?? helpers.error('any.invalid'))
    .messages({ '*': 'Enter a valid 10-digit WhatsApp number.' }),
  persona: choice(PERSONAS, 'Choose what describes you best.'),
  goal: choice(GOALS, 'Choose what you want to do.'),
  heardFrom: Joi.string()
    .valid(...HEARD_FROM)
    .allow('')
    .default('')
    .messages({ '*': 'Choose one of the listed options.' }),
  heardFromOther: Joi.when('heardFrom', {
    is: 'other',
    then: otherText(160, 'Tell us where you heard about us.'),
    otherwise: Joi.any().strip(),
  }),
}).unknown(false);

const detailsSchema = Joi.object({
  businessType: text({
    min: 2,
    max: 160,
    pattern: /\p{L}/u,
    message: 'Enter the kind of business, e.g. School.',
  }),
  runningFor: choice(RUNNING_FOR, 'Choose how long it has been running.'),
  teamSize: choice(TEAM_SIZE, 'Choose how many people work there.'),
  problem: text({
    min: 15,
    max: 2000,
    pattern: /\p{L}/u,
    message: 'Describe the problem in a sentence or two.',
  }),
  blocker: choice(BLOCKERS, "Choose what's stopping you today."),
  helpNeeded: Joi.array()
    .items(Joi.string().valid(...HELP_NEEDED))
    .unique()
    .default([])
    .messages({ '*': 'Choose from the listed options.' }),
  helpNeededOther: Joi.when('helpNeeded', {
    is: Joi.array().items(Joi.string().valid('other').required(), Joi.any()).required(),
    then: otherText(255, 'Describe what you need.'),
    otherwise: Joi.any().strip(),
  }),
  timeline: choice(TIMELINES, 'Choose how soon you want this solved.'),
}).unknown(false);

// Mirrors SOLUTION_TYPES and validateLaunchRequest in admin/src/constants/founder-landing.ts.
const SOLUTION_TYPES = [
  'Website',
  'Web app / internal tool',
  'Mobile app',
  'AI tool',
  'Automation',
  'Data analysis / dashboard',
  'Not sure yet',
];

const launchRequestSchema = Joi.object({
  problem: text({
    min: 15,
    max: 1000,
    pattern: /\p{L}/u,
    message: 'Describe the problem in a sentence or two.',
  }),
  name: text({
    min: 2,
    max: 120,
    pattern: /^(?=.*\p{L})[\p{L}\p{M} .'’-]+$/u,
    message: 'Enter your name using letters only.',
  }),
  phone: Joi.string()
    .trim()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .custom((value) => `+91${value}`)
    .messages({ '*': 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.' }),
  company: text({
    min: 2,
    max: 200,
    pattern: /[\p{L}\p{N}]/u,
    message: 'Enter your organisation name.',
  }),
  solutionType: choice(SOLUTION_TYPES, 'Choose a type of solution.'),
}).unknown(false);

// Mirrors ClickTarget in admin/src/components/landing/landing-analytics.ts.
const CLICK_PLACEMENTS = {
  launch: ['header'],
  whatsapp: ['header', 'mobile-menu', 'final-cta', 'footer'],
};

const clickSchema = Joi.object({
  event: choice(Object.keys(CLICK_PLACEMENTS), 'Unknown event.'),
  placement: Joi.string()
    .required()
    .when('event', {
      switch: Object.entries(CLICK_PLACEMENTS).map(([event, placements]) => ({
        is: event,
        then: Joi.valid(...placements),
      })),
    })
    .messages({ '*': 'Unknown placement.' }),
  visitorId: Joi.string().guid().required(),
}).unknown(false);

/** 400s carry `errors` keyed by field so the form can mark the right inputs. */
function validateBody(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body ?? {}, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      const errors = {};
      for (const detail of error.details) {
        const field = String(detail.path[0] ?? 'form');
        errors[field] ??= detail.message;
      }
      return res.status(400).json({
        message: Object.values(errors)[0] || 'Invalid request',
        errors,
      });
    }
    req.body = value;
    return next();
  };
}

module.exports = {
  interestSchema,
  detailsSchema,
  launchRequestSchema,
  CLICK_PLACEMENTS,
  clickSchema,
  validateBody,
};
