export function goToSection(href: string) {
  const id = href.startsWith("#") ? href.slice(1) : href;
  if (!id) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";
  const targetHash = `#${id}`;

  if (id === "top") {
    window.scrollTo({ top: 0, behavior });
  } else {
    document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });
  }

  if (window.location.hash !== targetHash) {
    window.history.pushState(null, "", targetHash);
  }
}
