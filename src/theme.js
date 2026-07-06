// Shared design tokens for Anvaya Films — Garden Romance theme.
// Import COLORS / font style objects from here in any new component so the
// whole app (marketing site + quotation builder + anything added later)
// stays visually consistent.

export const COLORS = {
  ivory: "#F6F5EF",
  blush: "#DCE5D4", // soft sage-green (kept the "blush" key name for continuity)
  champagne: "#D8B978", // gold accent
  sage: "#8FA37E", // mid green accent
  ink: "#384030", // deep botanical green — primary text / dark sections
  rose: "#7C8F6F", // muted green — script accents, error text
};

export const fontStyles = {
  serif: { fontFamily: "'Fraunces', serif" },
  script: { fontFamily: "'Parisienne', cursive" },
  sans: { fontFamily: "'Jost', sans-serif" },
  mono: { fontFamily: "monospace" },
};

const FONT_LINK_ID = "anvaya-films-fonts";
const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,500&family=Jost:wght@300;400;500;600&family=Parisienne&display=swap";

// Call once from any top-level component's useEffect to load the theme fonts.
export function injectThemeFonts() {
  if (typeof document === "undefined") return;
  if (document.getElementById(FONT_LINK_ID)) return;
  const link = document.createElement("link");
  link.id = FONT_LINK_ID;
  link.rel = "stylesheet";
  link.href = FONT_HREF;
  document.head.appendChild(link);
}
