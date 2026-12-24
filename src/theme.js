// The universal concept template: one well-built page (themes/universal.html) that every niche shares.
// A niche only describes its look in niches/<id>/theme.json (colours, font, icon, section titles) instead of
// writing its own HTML. A niche can still ship template/index.html and set "template": "custom" in theme.json.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./config.js";

export const FONTS = {
  sans: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif',
  rounded: 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", system-ui, sans-serif',
  mono: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace',
};

// Simple line icons (24×24, stroke = currentColor). Pick one per niche with "icon" in theme.json.
export const ICONS = {
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  tooth: '<path d="M12 5.5C10 4 5 3 4 7.5c-.8 3.3 1.3 5.8 1.8 8.6.5 3 .9 4.9 2.3 4.9 1.5 0 1.5-3.8 2.4-5.2.7-1 2.3-1 3 0 .9 1.4.9 5.2 2.4 5.2 1.4 0 1.8-1.9 2.3-4.9.5-2.8 2.6-5.3 1.8-8.6C19 3 14 4 12 5.5z"/>',
  truck: '<path d="M2 6h11v10H2z"/><path d="M13 9h4.5L21 12.5V16h-8z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  ship: '<path d="M3 15l2 5h14l2-5-9-3z"/><path d="M6 13V7h12v6"/><path d="M12 3v4"/>',
  scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5L20 18M8 16.5L20 6"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 005 5L13 18a2.1 2.1 0 01-3-3l6.5-6.5a4 4 0 01-2-2z"/><path d="M14.5 6.5L17 4l3 3-2.5 2.5"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l7-7"/>',
  paw: '<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6" r="1.8"/><circle cx="15" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12 12c-3 0-5.5 3.5-5.5 5.5 0 1.7 1.6 2.5 3 2 1.4-.4 1.6-.8 2.5-.8s1.1.4 2.5.8c1.4.5 3-.3 3-2C17.5 15.5 15 12 12 12z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  cup: '<path d="M4 8h13v5a6 6 0 01-6 6h-1a6 6 0 01-6-6z"/><path d="M17 10h1.5a2.5 2.5 0 010 5H17"/><path d="M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>',
  utensils: '<path d="M6 3v8M4 3v5a2 2 0 004 0V3M6 11v10"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
  dumbbell: '<path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 7a3.5 3.5 0 006 0zM19 7l-3 7a3.5 3.5 0 006 0z"/>',
  car: '<path d="M4 16v-4l2-5h12l2 5v4z"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M4 12h16"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  briefcase: '<path d="M3 8h18v11H3z"/><path d="M9 8V5h6v3M3 13h18"/>',
  stethoscope: '<path d="M6 3v6a4 4 0 008 0V3"/><path d="M10 13v2a5 5 0 0010 0v-2"/><circle cx="20" cy="11" r="2"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
};
const ICON_SVG = (k, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.sparkle}</svg>`;

export const DEFAULT_THEME = {
  template: "universal",
  layout: "classic",
  font: "sans",
  headingFont: null,
  icon: "sparkle",
  kicker: "",
  colors: { brand: "#2b59c3", accent: "#7fb2ff", ink: "#14213d", paper: "#f7f8fb", card: "#ffffff" },
  labels: { services: "Services", about: "About us", visit: "Visit us", hours: "Opening hours", contact: "Contact", cta: "Ready when you are", ctaSub: "Get in touch and we'll take it from there." },
  // list facts other than services/hours get their own block, titled here (key → title)
  lists: { extras: "Good to know" },
};

const readJSON = (p) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } };
let universal = null;
export const universalTemplate = () => (universal ??= fs.readFileSync(path.join(ROOT, "themes", "universal.html"), "utf8"));

export function loadTheme(nicheDir) {
  const t = readJSON(path.join(nicheDir, "theme.json")) || {};
  return { ...DEFAULT_THEME, ...t, colors: { ...DEFAULT_THEME.colors, ...(t.colors || {}) }, labels: { ...DEFAULT_THEME.labels, ...(t.labels || {}) }, lists: { ...DEFAULT_THEME.lists, ...(t.lists || {}) } };
}

const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : d);
// readable text colour on a background (WCAG relative luminance)
function onColor(bg) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? "#111111" : "#ffffff";
}

// Everything the universal template needs, built from the theme, the facts and Knight's copy.
export function themeView(theme, niche, facts, copy) {
  const c = theme.colors, D = DEFAULT_THEME.colors;
  const brand = hex(c.brand, D.brand);
  const labelOf = (k) => theme.lists[k] || (niche.facts?.fields || []).find((f) => f.key === k)?.label?.split(/[,(:]/)[0].trim() || k;
  const listKeys = Object.keys(facts).filter((k) => Array.isArray(facts[k]) && facts[k].length && !["services", "hours"].includes(k));
  const initials = String(facts.name || "").replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter((w) => w && !/^(the|and|of|&)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  return {
    layout: /^[a-z-]+$/.test(theme.layout || "") ? theme.layout : "classic",
    css: {
      brand, accent: hex(c.accent, D.accent), ink: hex(c.ink, D.ink), paper: hex(c.paper, D.paper), card: hex(c.card, D.card), onBrand: onColor(brand),
      font: FONTS[theme.font] || FONTS.sans, headingFont: FONTS[theme.headingFont || theme.font] || FONTS.sans,
    },
    icon: ICON_SVG(theme.icon, 28), iconSmall: ICON_SVG(theme.icon, 18), iconBig: ICON_SVG(theme.icon, 120),
    kicker: theme.kicker || niche.search?.label || "",
    labels: theme.labels,
    initials: initials || "•",
    extraLists: listKeys.map((k) => ({ title: labelOf(k), items: facts[k] })),
    serviceCount: (copy.services || []).length,
    mapUrl: facts.address ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(facts.address)}` : "",
  };
}
