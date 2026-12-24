// The universal concept template: theme.json drives the look, list facts get their own cards, nothing breaks
// when facts are missing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadNiche } from "../src/config.js";
import { renderConcept } from "../src/agents/knight.js";

const copy = { headline: "Harbour Dental", subheadline: "Check-ups in Sampleton", about: "A family practice.", services: [{ name: "Check-ups", description: "" }], cta: "Book an appointment" };

test("dental uses the universal template with its theme", () => {
  const html = renderConcept(loadNiche("dental"), { facts: { name: "Harbour Dental", phone: "+00 555 0101", hours: ["Mon–Fri 9–5"], extras: ["Free parking"], town: "Sampleton" }, fictional: true }, copy);
  assert.match(html, /--brand:#0f7c8c/);
  assert.match(html, /Treatments/);
  assert.match(html, /Dental practice/);
  assert.match(html, /Good to know[\s\S]*Free parking/);
  assert.match(html, /href="tel:\+005550101"/);
  assert.match(html, /Concept preview/);
  assert.doesNotMatch(html, /\{\{[#^/]?\s*[\w.]+\s*\}\}/, "no unrendered tags");
});

test("logistics list facts get their own titled cards", () => {
  const html = renderConcept(loadNiche("logistics"), { facts: { name: "Sampleton Haulage", email: "a@b.example", routes: ["Port to Midlands"], accreditations: [] } }, { ...copy, about: "" });
  assert.match(html, /Where we move freight[\s\S]*Port to Midlands/);
  assert.doesNotMatch(html, /Accreditations/, "empty lists are hidden");
  assert.match(html, /mailto:a@b.example/, "email CTA when there's no phone");
  assert.doesNotMatch(html, /\{\{[#^/]?\s*[\w.]+\s*\}\}/);
});

test("button text stays readable on a light brand colour", async () => {
  const { themeView, DEFAULT_THEME } = await import("../src/theme.js");
  const v = themeView({ ...DEFAULT_THEME, colors: { ...DEFAULT_THEME.colors, brand: "#ffe066" } }, { facts: { fields: [] } }, { name: "X" }, { services: [] });
  assert.equal(v.css.onBrand, "#111111");
});
