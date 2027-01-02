export const SITE = {
  name: "ImReady",
  linkedIn: "https://www.linkedin.com/company/imready-in/",
  tagline: "A working demo of your problem in 2–3 weeks",
  description:
    "Get a team of talented students to research, design, validate and build your solution.",
  businessChat:
    "Hello, I have a business problem I'd like to discuss with ImReady.",
  reservationFee: "₹449",
  reservationAmount: "449",
  batchLabel: "Batch 1: only 10 founder projects",
  privacyNote:
    "We only use form details to contact you about your problem.",
  /** Set a real email when ready (values containing TODO are treated as unset). */
  contactEmail: process.env.NEXT_PUBLIC_LANDING_CONTACT_EMAIL || "TODO_CONTACT_EMAIL",
  whatsappNumber: process.env.NEXT_PUBLIC_LANDING_WHATSAPP || "919370756768",
  upiId: process.env.NEXT_PUBLIC_LANDING_UPI_ID || "9168605001@hdfc",
  upiPayeeName: process.env.NEXT_PUBLIC_LANDING_UPI_NAME || "Navah & Co",
  paymentLink: process.env.NEXT_PUBLIC_LANDING_PAYMENT_LINK || "TODO_PAYMENT_LINK",
  shareProblemHash: "share-problem",
  /** Turn on to bring back the multi-step signup page at #share-problem. */
  shareProblemEnabled: false as boolean,
} as const;

export const REFUND_COPY =
  "Fully refundable if your problem isn't a fit for us, or if no team ships a demo. Non-refundable once demos are delivered." as const;

export function isConfigured(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 && !trimmed.toUpperCase().includes("TODO");
}

export function buildUpiUri() {
  if (!isConfigured(SITE.upiId)) return null;
  const params = new URLSearchParams({
    pa: SITE.upiId.trim(),
    pn: isConfigured(SITE.upiPayeeName) ? SITE.upiPayeeName.trim() : "ImReady",
    am: SITE.reservationAmount,
    cu: "INR",
    tn: "ImReady reservation fee",
  });
  return `upi://pay?${params.toString()}`;
}

export function upiQrImageUrl(size = 180) {
  const uri = buildUpiUri();
  if (!uri) return null;
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(uri)}`;
}

export function whatsappUrl(message?: string) {
  if (!isConfigured(SITE.whatsappNumber)) return null;
  const digits = SITE.whatsappNumber.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  const text =
    message ??
    "Hello, I have a question before reserving an ImReady demo project.";
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function contactEmail() {
  if (!isConfigured(SITE.contactEmail)) return null;
  const email = SITE.contactEmail.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

/** The WhatsApp number written for people, e.g. "+91 93707 56768". */
export function whatsappDisplayNumber() {
  if (!isConfigured(SITE.whatsappNumber)) return null;
  const digits = SITE.whatsappNumber.replace(/\D/g, "");
  const indian = digits.match(/^91(\d{5})(\d{5})$/);
  return indian ? `+91 ${indian[1]} ${indian[2]}` : `+${digits}`;
}

export function paymentPageUrl() {
  if (!isConfigured(SITE.paymentLink)) return null;
  try {
    const url = new URL(SITE.paymentLink.trim());
    if (url.protocol === "https:") return url.toString();
    return null;
  } catch {
    return null;
  }
}

export const NAV_LINKS = [
  { href: "#why", label: "Why" },
  { href: "#how", label: "How it works" },
  { href: "#work", label: "Work" },
  { href: "#fit", label: "Who it's for" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "Questions" },
] as const;

export const BUSINESS_NAV = {
  forBusiness: [
    { href: "#benefits", label: "Why ImReady" },
    { href: "#how", label: "How ImReady Works" },
    { href: "#work", label: "Work We've Built" },
  ],
  resources: [
    { href: "#faq", label: "Questions" },
    { href: "#work", label: "Work We've Built" },
    { href: "#how", label: "How ImReady Works" },
  ],
  studentsHref: "https://imready.in/",
  collegesHref: "https://imready.in/",
} as const;

export const CASE_STUDIES = [
  {
    name: "GetMyRefund.in",
    title: "Agentic AI Automation",
    body: "From client discovery to refund recovery, ImReady helped GetMyRefund.in deploy AI agents to automate complex, time-consuming legal workflows — reducing manual effort and supporting better client experiences.",
    solution: "Multi-agent workflow automation.",
    media: {
      kind: "image" as const,
      src: "/getmyrefund.png",
      alt: "GetMyRefund.in agent dashboard showing AI agents handling refund recovery",
    },
  },
  {
    name: "Aurashie",
    title: "E-Commerce Website & Shopping Experience",
    body: "From product discovery to purchase, ImReady helped Aurashie showcase lifestyle and home essentials through an engaging online shopping experience, making it easier for customers to explore collections and shop.",
    solution:
      "E-commerce website with product catalogues, category-based browsing and shopping experience.",
    media: {
      kind: "image" as const,
      src: "/Aurashie.png",
      alt: "Aurashie e-commerce homepage with product collections and shopping navigation",
    },
  },
  {
    name: "IndiaAnnotate",
    title: "AI-Powered Crowdsourced Data Annotation Platform",
    body: "IndiaAnnotate addresses the shortage of high-quality, region-specific datasets by enabling collaborative annotation of Indian audio and images, supporting diverse languages, accents and cultural contexts.",
    solution:
      "Image bounding boxes, audio waveform annotation, quality assurance and structured JSON dataset exports.",
    media: {
      kind: "video" as const,
      src: "/indiaannotate.mp4",
      alt: "IndiaAnnotate platform walkthrough",
    },
  },
  {
    name: "Satav Patil Group",
    title: "Automated WhatsApp Messaging System",
    body: "Sending client updates by hand across many WhatsApp groups is slow, repetitive and prone to mistakes. Built for Satav Patil Group, this system takes client data, turns it into ready-to-send messages and delivers each one to the right Client groups, saving the team time and keeping communication consistent.",
    solution:
      "WhatsApp automation with data-driven message drafting, automatic group-wise delivery and easy group management.",
    media: {
      kind: "image" as const,
      src: "/whatsapp-automation.jpg",
      alt: "Diagram comparing manual WhatsApp updates with automated delivery to client groups",
    },
  },
] as const;

export const HERO = {
  eyebrow: "For founders",
  title: "A working demo in 2–3 weeks.",
  body: "Up to three trained student teams each turn your problem into a working demo. You pick the best one, then decide whether to continue the build.",
  note: "Every team is made up of engineering students we screen before they start on your project.",
  refund:
    "Fully refundable if your problem isn't a fit for us, or if no team ships a demo. Non-refundable once demos are delivered.",
  headline: [
    "Turn your business",
    "problem into a working",
    "technology solution.",
  ],
  sub: "Get a team of talented students to research, design,",
  points: [
    { title: "Real solutions", detail: "for real problems" },
    { title: "Multiple approaches", detail: "(1–3 student teams)" },
    { title: "Working demos", detail: "in 2–3 weeks" },
  ],
  formTitle: "Launch your industry project",
  formSub:
    "Tell us what you want to solve or build. We'll get in touch to understand your problem.",
  formNote:
    "No payment or commitment now. We'll first understand your problem and share a proposed approach.",
} as const;

export const SOLUTION_TYPES = [
  "Website",
  "Web app / internal tool",
  "Mobile app",
  "AI tool",
  "Automation",
  "Data analysis / dashboard",
  "Not sure yet",
] as const;

export const BENEFITS = [
  { title: "Explore possibilities", detail: "with fresh perspectives" },
  { title: "Validate with", detail: "real prototypes" },
  { title: "Get a working demo", detail: "to make a decision" },
  { title: "Continue and scale", detail: "the solution, if it fits" },
] as const;

export const BUSINESS_HOW = {
  title: "How ImReady Works",
  badge: "From business problem to working demo",
  steps: [
    {
      title: "Share your problem",
      body: "Tell us what you want to solve or build. There is no charge to start a conversation.",
    },
    {
      title: "Discovery & understanding",
      body: "We discuss your need, clarify the problem and assess whether it is suitable for an ImReady project.",
    },
    {
      title: "Review our approach",
      body: "We share the proposed approach, likely deliverables, timeline and project commitment. You decide whether to proceed.",
    },
    {
      title: "Build, review & decide",
      body: "Once you agree to proceed, student teams research, design, validate and build working demos for your review.",
    },
  ],
  note: "You review the proposed approach before making any project commitment. Further development is scoped and quoted separately, before you decide whether to continue.",
} as const;

export const NEXT_STEP = {
  eyebrow: "Start with your problem",
  title: "Explore the right approach before you commit.",
  body: "We'll first understand what you need and share how ImReady could approach it. If you're happy with the proposed plan, you can choose to proceed.",
  points: [
    "Understand your problem and scope",
    "Review the proposed approach and deliverables",
    "See the project commitment before deciding",
    "Further development scoped separately",
  ],
} as const;

export const BUSINESS_WHY = [
  { title: "Talented & mentored", detail: "student teams" },
  { title: "Structured and", detail: "fast execution" },
  { title: "Clear scope,", detail: "informed decisions" },
  { title: "A pipeline for", detail: "future talent" },
] as const;

export const FINAL_CTA = {
  title: "Not sure if your problem is a fit?",
  body: "Chat with us on WhatsApp. We'll help you explore the right approach.",
} as const;

export type LaunchRequest = {
  name: string;
  company: string;
  phone: string;
  problem: string;
  solutionType: string;
};

// Rules and SOLUTION_TYPES mirror launchRequestSchema in
// backend/src/modules/landing/landing.validator.js.
function launchTextError(
  value: string,
  min: number,
  max: number,
  pattern: RegExp,
  message: string
) {
  const text = value.trim();
  if (text.length > max) return `Keep this under ${max} characters.`;
  return text.length < min || !pattern.test(text) ? message : "";
}

export function validateLaunchProblem(problem: string) {
  return launchTextError(
    problem,
    15,
    1000,
    /\p{L}/u,
    "Describe the problem in a sentence or two."
  );
}

/** Returns the first problem with the contact step, or "" when it is valid. */
export function validateLaunchRequest(request: LaunchRequest) {
  return (
    validateLaunchProblem(request.problem) ||
    launchTextError(
      request.name,
      2,
      120,
      /^(?=.*\p{L})[\p{L}\p{M} .'’-]+$/u,
      "Enter your name using letters only."
    ) ||
    (/^[6-9]\d{9}$/.test(request.phone.trim())
      ? ""
      : "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.") ||
    launchTextError(
      request.company,
      2,
      200,
      /[\p{L}\p{N}]/u,
      "Enter your organisation name."
    ) ||
    ((SOLUTION_TYPES as readonly string[]).includes(request.solutionType)
      ? ""
      : "Choose a type of solution.")
  );
}

/** Pre-filled WhatsApp message sent from the hero form. */
export function buildLaunchMessage(request: LaunchRequest) {
  return [
    "Hello ImReady, I would like to register my interest in an industry project.",
    "",
    `Project requirement: ${request.problem.trim()}`,
    `Your name: ${request.name.trim()}`,
    `Mobile number: +91 ${request.phone.trim()}`,
    `Organisation name: ${request.company.trim()}`,
    `Type of solution: ${request.solutionType}`,
    "",
    "I understand this is an initial enquiry; no payment is being made at this stage.",
  ].join("\n");
}

export const TERMS = [
  ["First", "Pay ₹449 to reserve"],
  ["Then", "Share your problem"],
  ["Kickoff", "30 minutes, we scope it"],
  ["Teams", "Up to 3"],
  ["They ship", "A working demo each"],
  ["Time", "2–3 weeks"],
  ["Review", "Pick a team, or stop there"],
  ["After demos", "Fixed quote, no hourly billing"],
] as const;

export const PROMISE_CHIPS = [
  "Refund if it's not a fit, or no demo ships",
  "The demo you pick is yours",
  "NDA on request",
  "No commitment after demos",
  "GST invoice",
] as const;

export const PROMISE_DETAILS = [
  "Your ₹449 is fully refundable if your problem isn't a fit for us, or if no team ships a demo. We decide fit at the 30-minute kickoff, before any team starts building. Once demos are delivered, the fee is non-refundable.",
  "The demo you pick, and everything built after it, is yours. Demos you don't pick stay with the teams that made them.",
  "We sign an NDA on request. For the demo stage, we recommend using sample or dummy data.",
  "After the demos, you decide whether to continue, and you keep the insights and feedback from the teams.",
  "You receive a GST invoice, so you can claim input credit.",
] as const;

export const WHY_ITEMS = [
  {
    title: "Working demos at marginal cost",
    body: "The ₹449 reservation fee reserves the work. Up to three teams each ship a working demo. You see every demo before deciding anything else.",
  },
  {
    title: "Test the team before you invest in the build",
    body: "See how a team actually works before you commit more time or money to the build.",
  },
  {
    title:
      "Experiment with innovative ideas without pulling your team off core work",
    body: "The student teams take the experiment. Your people stay on the work that already runs the business.",
  },
  {
    title: "Compare different approaches side by side",
    body: "Each team tries the problem its own way. You look at the demos together and continue the build with the one you pick.",
  },
] as const;

export const HOW_STEPS = [
  "Reserve your spot with the ₹449 reservation fee.",
  "Share your problem.",
  "30-min kickoff where ImReady scopes it.",
  "Up to 3 teams build in 2–3 weeks.",
  "Demo review: continue the build with the team you pick, or decide not to continue.",
] as const;

export const HOW_TIME =
  "Total founder time about 1–2 hours.";

export const HOW_TIME_DETAIL =
  "A 30-minute kickoff, a check-in at the end of week 1, and a demo review. Teams may ask a few questions on WhatsApp or email.";

export const PROCESS_STAGES = [
  "Understand the problem",
  "User research",
  "Analyze & plan",
  "Build",
  "Proof & handover",
] as const;

export const PROCESS_FLOW = "idea → validation → build → iterate";

export const FIT_FOR = [
  "You are a founder or an SME business owner.",
  "You have one tech problem, or only a rough idea.",
  "You can give about 1 to 2 hours: a kickoff, a check-in at the end of week 1, and a demo review.",
  "You want to see working demos before you invest in a longer build.",
] as const;

export const FIT_NOT = [
  "Non-tech work like sales calls or content writing.",
  "A production-ready system at the demo stage. The demo is a working prototype, and going production-ready is part of the paid build if you choose to continue.",
  "A problem that cannot be prototyped in a few weeks.",
] as const;

export const PRICING_INTRO =
  "It reserves your project. A longer build is quoted only after you have seen the demos, and only if you want to continue.";

export const PRICING_POINTS = [
  {
    title: "What the fee covers",
    body: "Your problem gets scoped by ImReady, and up to 3 student teams each work on it and ship a working demo. You see every demo before deciding anything else.",
  },
  {
    title: "If you continue the build",
    body: "Continuing the build starts from ₹25,000 for a web or mobile MVP over 10–12 weeks. Pricing is fixed with no hourly billing, and you get a written quote based on the demo you picked before you commit.",
  },
  {
    title: "Production-ready build",
    body: "Yes, once you choose to continue. The demo is a working prototype that proves the idea, and the paid build that follows takes it to production-ready.",
  },
  {
    title: "Invoice",
    body: "Yes, you'll get a GST invoice, so you can claim input credit.",
  },
] as const;

export const PRICING_MODEL = {
  eyebrow: "Pricing",
  title: "Pay ₹449 to see the work. Decide on the rest after.",
  body: "Often, you pay a deposit and wait weeks before seeing anything. Here, you see up to three working demos first. If you want to continue, the web or mobile MVP build starts from ₹25,000 for a 10–12 week project.",
  points: [
    {
      title: "Fixed price, no hourly billing",
      body: "You get a written quote based on the demo you picked, before you commit to anything.",
    },
    {
      title: "Scoped to your demo",
      body: "Covers a web or mobile MVP over 10–12 weeks. The final price depends on scope, and you will know it before you decide.",
    },
    {
      title: "₹449 is all you spend if you stop",
      body: "If you decide not to continue after the demos, the reservation fee is all you have spent.",
    },
  ],
} as const;

export const FAQ_ITEMS = [
  {
    question: "What do I get for ₹449?",
    answer:
      "Your problem gets scoped by ImReady, and up to 3 student teams each work on it and ship a working demo. You see every demo before deciding anything else.",
  },
  {
    question: "Is the reservation fee refundable?",
    answer:
      "Fully refundable if your problem isn't a fit for us, or if no team ships a demo. Non-refundable once demos are delivered. ImReady decides fit at the 30-minute kickoff, before any team starts building.",
  },
  {
    question: "How long?",
    answer: "2 to 3 weeks from the problem being finalised.",
  },
  {
    question: "My time?",
    answer:
      "About 1 to 2 hours: a 30-minute kickoff, a check-in at the end of week 1 and a demo review. Teams may ask a few questions over WhatsApp or email.",
  },
  {
    question: "Who are the students?",
    answer:
      "Screened engineering students who work through a structured product process. Up to three teams work on your problem, so you are not relying on any one team.",
  },
  {
    question: "Who owns the work?",
    answer:
      "The demo you pick, and everything built after, is yours. Demos you don't pick stay with the teams that made them.",
  },
  {
    question: "Data safety / NDA?",
    answer:
      "Yes, an NDA on request, and we recommend sample or dummy data for the demo stage.",
  },
  {
    question: "What if I don't like any demo?",
    answer:
      "You have no further commitment, and you keep the insights and feedback from the teams.",
  },
  {
    question: "What does continuing cost?",
    answer:
      "Continuing the build starts from ₹25,000 for a web or mobile MVP over 10–12 weeks. Pricing is fixed with no hourly billing, and you get a written quote based on the demo you picked before you commit.",
  },
  {
    question: "What problems fit?",
    answer:
      "Tech problems that can be prototyped in a few weeks: an MVP, a clickable prototype, a website or store, an AI feature or chatbot, data tools, dashboards, workflow automation, an internal tool, or a check of the idea before a bigger build. Not non-tech work like sales calls or content writing.",
  },
  {
    question: "Only a rough idea?",
    answer:
      "That works. Teams start with the Understand the problem and User research stages, talking to users to sharpen the problem before building.",
  },
  {
    question: "Production-ready?",
    answer:
      "Yes, once you choose to continue. The demo is a working prototype that proves the idea, and the paid build that follows takes it to production-ready.",
  },
  {
    question: "GST invoice?",
    answer:
      "Yes, you'll get a GST invoice, so you can claim input credit.",
  },
] as const;
