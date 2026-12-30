import { SITE } from "@/constants/founder-landing";

export type Option = { readonly id: string; readonly label: string };

// Option ids and limits mirror backend/src/modules/landing/landing.validator.js.
export const PERSONA_OPTIONS: readonly Option[] = [
  { id: "tech-founder", label: "Tech founder" },
  { id: "non-tech-founder", label: "Non-tech founder" },
  { id: "salon-owner", label: "Salon owner" },
  { id: "school-owner", label: "School owner / management" },
  { id: "smb-owner", label: "Small / medium business owner" },
  { id: "corporate", label: "Corporate professional / employee" },
  { id: "other", label: "Other" },
];

export const GOAL_OPTIONS: readonly Option[] = [
  { id: "build-product", label: "Build a technology product / app" },
  { id: "idea-to-prototype", label: "Turn an idea into a working prototype" },
  { id: "solve-problem", label: "Solve an operational / business problem" },
  { id: "automate-process", label: "Automate an existing process" },
  { id: "explore-ai", label: "Explore an AI / technology solution" },
  {
    id: "build-ai-agent",
    label: "Build an AI agent to handle tasks autonomously",
  },
  { id: "validate-idea", label: "Validate an idea before investing" },
  {
    id: "not-sure",
    label: "I'm not sure yet – help me identify the right solution",
  },
];

export const HEARD_FROM_OPTIONS: readonly Option[] = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "google", label: "Google search" },
  { id: "founder", label: "Another founder told me" },
  { id: "college", label: "College / alumni network" },
  { id: "event", label: "Event or meetup" },
  { id: "other", label: "Other" },
];

export const RUNNING_FOR_OPTIONS: readonly Option[] = [
  { id: "just-starting", label: "Just starting" },
  { id: "under-1-year", label: "Less than 1 year" },
  { id: "1-3-years", label: "1–3 years" },
  { id: "3-plus-years", label: "3+ years" },
];

export const TEAM_SIZE_OPTIONS: readonly Option[] = [
  { id: "just-me", label: "Just me" },
  { id: "2-10", label: "2–10" },
  { id: "11-50", label: "11–50" },
  { id: "50-plus", label: "50+" },
];

export const BLOCKER_OPTIONS: readonly Option[] = [
  { id: "no-time", label: "No time" },
  { id: "no-tech-person", label: "No tech person" },
  { id: "too-costly", label: "Too costly" },
  { id: "unsure-works", label: "Not sure it will work" },
  { id: "other", label: "Other" },
];

export const HELP_NEEDED_OPTIONS: readonly Option[] = [
  { id: "customer-app", label: "An app for my customers" },
  { id: "staff-tool", label: "A tool for my staff" },
  { id: "whatsapp-reminders", label: "Automatic WhatsApp reminders" },
  { id: "simple-reports", label: "Simple reports" },
  { id: "not-sure", label: "Not sure yet" },
  { id: "other", label: "Other" },
];

export const TIMELINE_OPTIONS: readonly Option[] = [
  { id: "immediately", label: "Immediately" },
  { id: "within-month", label: "Within a month" },
  { id: "1-3-months", label: "In 1–3 months" },
  { id: "exploring", label: "Just exploring" },
];

export function optionLabel(options: readonly Option[], id: string) {
  return options.find((option) => option.id === id)?.label ?? id;
}

export type SignupForm = {
  name: string;
  company: string;
  role: string;
  phone: string;
  persona: string;
  goal: string;
  heardFrom: string;
  heardFromOther: string;
  businessType: string;
  runningFor: string;
  teamSize: string;
  problem: string;
  blocker: string;
  helpNeeded: string[];
  helpNeededOther: string;
  timeline: string;
};

export type SignupErrors = Partial<Record<keyof SignupForm, string>>;

export const EMPTY_SIGNUP: SignupForm = {
  name: "",
  company: "",
  role: "",
  phone: "",
  persona: "",
  goal: "",
  heardFrom: "",
  heardFromOther: "",
  businessType: "",
  runningFor: "",
  teamSize: "",
  problem: "",
  blocker: "",
  helpNeeded: [],
  helpNeededOther: "",
  timeline: "",
};

/** Returns the number as +<country><number>, or null when it is not usable. */
export function normalizePhone(value: string) {
  const raw = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");

  if (raw.startsWith("+") && !digits.startsWith("91")) {
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }
  const local = digits.replace(/^(?:91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}

function textError(
  value: string,
  { min, max, pattern, message }: {
    min: number;
    max: number;
    pattern?: RegExp;
    message: string;
  }
) {
  const text = value.trim();
  if (text.length > max) return `Keep this under ${max} characters.`;
  if (text.length < min || (pattern && !pattern.test(text))) return message;
  return undefined;
}

/** Drops fields without an error. Key order is the on-screen order. */
function onlyErrors(errors: SignupErrors): SignupErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message)
  );
}

export function validateStepOne(form: SignupForm): SignupErrors {
  return onlyErrors({
    name: textError(form.name, {
      min: 2,
      max: 160,
      pattern: /^(?=.*\p{L})[\p{L}\p{M} .'’-]+$/u,
      message: "Enter your name using letters only.",
    }),
    company: textError(form.company, {
      min: 2,
      max: 200,
      pattern: /[\p{L}\p{N}]/u,
      message: "Enter your business name.",
    }),
    role: textError(form.role, {
      min: 2,
      max: 120,
      pattern: /\p{L}/u,
      message: "Enter your role, e.g. Owner.",
    }),
    phone: normalizePhone(form.phone)
      ? undefined
      : "Enter a valid 10-digit WhatsApp number.",
    persona: form.persona ? undefined : "Choose what describes you best.",
    goal: form.goal ? undefined : "Choose what you want to do.",
    heardFromOther:
      form.heardFrom === "other"
        ? textError(form.heardFromOther, {
            min: 2,
            max: 160,
            message: "Tell us where you heard about us.",
          })
        : undefined,
  });
}

export function validateStepTwo(form: SignupForm): SignupErrors {
  return onlyErrors({
    businessType: textError(form.businessType, {
      min: 2,
      max: 160,
      pattern: /\p{L}/u,
      message: "Enter the kind of business, e.g. School.",
    }),
    runningFor: form.runningFor
      ? undefined
      : "Choose how long it has been running.",
    teamSize: form.teamSize ? undefined : "Choose how many people work there.",
    problem: textError(form.problem, {
      min: 15,
      max: 2000,
      pattern: /\p{L}/u,
      message: "Describe the problem in a sentence or two.",
    }),
    blocker: form.blocker ? undefined : "Choose what's stopping you today.",
    helpNeededOther: form.helpNeeded.includes("other")
      ? textError(form.helpNeededOther, {
          min: 2,
          max: 255,
          message: "Describe what you need.",
        })
      : undefined,
    timeline: form.timeline
      ? undefined
      : "Choose how soon you want this solved.",
  });
}

/** Long problems would make the wa.me link too long; the full text is saved. */
function shorten(value: string, max = 400) {
  const text = value.trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

/** "Other" shows what they typed instead of the word Other. */
function withOther(options: readonly Option[], id: string, other: string) {
  const typed = other.trim();
  return id === "other" && typed ? typed : optionLabel(options, id);
}

/**
 * Pre-filled when the founder lands in WhatsApp after step 2: every answer
 * from both steps, then the payment details. A wa.me link can only draft a
 * message from the visitor, so this is in the founder's voice.
 */
export function buildFounderMessage(form: SignupForm) {
  const heard = form.heardFrom
    ? withOther(HEARD_FROM_OPTIONS, form.heardFrom, form.heardFromOther)
    : "";
  const help = form.helpNeeded.map((id) =>
    withOther(HELP_NEEDED_OPTIONS, id, form.helpNeededOther)
  );

  return [
    "Hi ImReady 👋 I've just filled in the form.",
    "",
    `*Name:* ${form.name.trim()}`,
    `*Business:* ${form.company.trim()}`,
    `*Role:* ${form.role.trim()}`,
    `*WhatsApp:* ${normalizePhone(form.phone) ?? form.phone.trim()}`,
    `*I'm a:* ${optionLabel(PERSONA_OPTIONS, form.persona)}`,
    `*I want to:* ${optionLabel(GOAL_OPTIONS, form.goal)}`,
    ...(heard ? [`*Heard about ImReady:* ${heard}`] : []),
    "",
    `*Kind of business:* ${form.businessType.trim()}`,
    `*Running for:* ${optionLabel(RUNNING_FOR_OPTIONS, form.runningFor)}`,
    `*People:* ${optionLabel(TEAM_SIZE_OPTIONS, form.teamSize)}`,
    `*Problem:* ${shorten(form.problem)}`,
    `*What's stopping me:* ${optionLabel(BLOCKER_OPTIONS, form.blocker)}`,
    ...(help.length ? [`*Would help most:* ${help.join(", ")}`] : []),
    `*Need it:* ${optionLabel(TIMELINE_OPTIONS, form.timeline)}`,
    "",
    `*To reserve my spot: ${SITE.reservationFee}*`,
    "This is a *reservation deposit, not a purchase.*",
    "",
    "• I'll see up to *3 working demos*, each a first, simple version of the solution.",
    "• *Full refund* if no working demo is delivered, within 7 days to the same UPI ID.",
    "• Nothing more to pay unless I want one demo turned into a *complete, ready-to-use tool*. That's a separate quote, usually *₹10,000–15,000*, covering the build and the team's time.",
    "",
    `Pay to: *${SITE.upiPayeeName}*`,
    `UPI ID: ${SITE.upiId}`,
    "",
    "Once you confirm it's a fit, I'll pay and reply here with my *UPI reference (UTR)* or a *payment screenshot*.",
  ].join("\n");
}

/** Sent by the team from the client page once they decide the problem fits. */
export function buildReservationMessage(name: string) {
  const firstName = name.trim().split(/\s+/)[0];
  return [
    `Hi ${firstName} 👋 Thanks for sharing your problem. Good news: it's a fit for ImReady.`,
    "",
    `*To reserve your spot: ${SITE.reservationFee}*`,
    "This is a *reservation deposit, not a purchase.*",
    "",
    "• You'll see up to *3 working demos*, each a first, simple version of the solution.",
    "• *Full refund* if no working demo is delivered, within 7 days to the same UPI ID.",
    "• Nothing more to pay unless you want one demo turned into a *complete, ready-to-use tool*. That's a separate quote, usually *₹10,000–15,000*, covering the build and the team's time.",
    "",
    `Pay to: *${SITE.upiPayeeName}*`,
    `UPI ID: ${SITE.upiId}`,
    "",
    "After paying, just reply here with your *UPI reference (UTR)* or a *payment screenshot*. We'll confirm within 24 hours, introduce your teams, and send your first update within 7 days.",
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Labels for submissions saved by the earlier pay-first form.
// ---------------------------------------------------------------------------

export const LEGACY_INVOLVEMENT: readonly Option[] = [
  { id: "students", label: "Students do it fully" },
  { id: "share", label: "I'll share inputs, students figure out the rest" },
  { id: "skip", label: "Skip, students shouldn't focus on this" },
];

export const LEGACY_EFFORT: readonly Option[] = [
  { id: "light", label: "Light" },
  { id: "moderate", label: "Moderate" },
  { id: "deep", label: "Deep" },
];

export const LEGACY_PHASES: readonly Option[] = [
  { id: "reality", label: "Understand the problem" },
  { id: "engage", label: "User research" },
  { id: "analyze", label: "Analyze & plan" },
  { id: "do", label: "Build" },
  { id: "proof", label: "Proof & handover" },
];

export const LEGACY_IDEA_STAGES: readonly Option[] = [
  { id: "rough", label: "Rough idea" },
  { id: "defined", label: "Defined problem" },
];

export const LEGACY_BLOCKERS: readonly Option[] = [
  { id: "no-tech-team", label: "No tech team" },
  { id: "no-agency-budget", label: "No budget for an agency" },
  { id: "unsure-idea", label: "Unsure if the idea works" },
  { id: "tried-failed", label: "Tried before and failed" },
];

export const LEGACY_PROJECT_TYPES: readonly Option[] = [
  { id: "mvp", label: "Raw idea to working product / MVP (web or mobile)" },
  { id: "ui-prototype", label: "UI/UX design or clickable prototype" },
  {
    id: "web-store",
    label: "Website, portfolio, landing page or online store, incl. hosting",
  },
  {
    id: "ai-agent",
    label:
      "AI feature, AI agent or chatbot (new, or take an existing AI build to production)",
  },
  {
    id: "data-tools",
    label: "Data tools: annotation, cleaning, scraping or migration",
  },
  {
    id: "dashboards",
    label: "Dashboards, analytics, or automated reports & documents",
  },
  {
    id: "workflow",
    label:
      "Workflow automation & tool integrations (WhatsApp, email, sheets, CRM, APIs)",
  },
  {
    id: "internal-tool",
    label: "Internal tool, admin panel or spreadsheet-to-app",
  },
  {
    id: "improve-product",
    label:
      "Add features, testing/QA automation or cloud setup for an existing product",
  },
  {
    id: "validate-idea",
    label: "Validate an idea before building (user research, market check)",
  },
  { id: "other", label: "Other" },
];
