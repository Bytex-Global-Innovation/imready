// Mirrors CLICK_PLACEMENTS in backend/src/modules/landing/landing.validator.js.
type ClickTarget =
  | ["launch", "header"]
  | ["whatsapp", "header" | "mobile-menu" | "final-cta" | "footer"];

const VISITOR_KEY = "imready-visitor-id";
let visitorId = "";

function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // randomUUID is missing on plain-http origins such as a LAN address.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Anonymous id that lets repeat clicks from one browser count as one user. */
function getVisitorId() {
  if (visitorId) return visitorId;
  try {
    const stored = localStorage.getItem(VISITOR_KEY);
    visitorId = stored && /^[0-9a-f-]{36}$/.test(stored) ? stored : newId();
    localStorage.setItem(VISITOR_KEY, visitorId);
  } catch {
    visitorId ||= newId();
  }
  return visitorId;
}

/** Fire and forget: tracking must never delay or break the click itself. */
export function trackClick(...[event, placement]: ClickTarget) {
  try {
    const base = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");
    fetch(`${base}/landing/click`, {
      method: "POST",
      // Form encoding needs no CORS preflight, and keepalive outlives the page.
      body: new URLSearchParams({ event, placement, visitorId: getVisitorId() }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore tracking failures.
  }
}
