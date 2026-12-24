// Web research about one business: other pages on the web that mention it (directories, local news,
// association listings). Tom uses them to fill facts the business's own website leaves empty, and keeps the
// source link for every fact found this way, so Snow Bell and the human can see where it came from.
//
// Built in: Exa (https://exa.ai), set EXA_API_KEY. Off in demo mode and when no key is set.
// To add a provider: write async function(query, { excludeDomains, limit }) that returns
// [{ title, url, text }] and register it in PROVIDERS.
import { settings, demoMode } from "../../config.js";

const EXA_URL = process.env.EXA_API_URL || "https://api.exa.ai/search";

// Exa search with highlights: the few sentences on each page most relevant to the query.
export async function exa(query, { excludeDomains = [], limit = 5, highlightQuery } = {}) {
  if (!settings.research.exaKey) throw new Error("Set EXA_API_KEY to use RESEARCH_PROVIDER=exa");
  const r = await fetch(EXA_URL, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": settings.research.exaKey },
    body: JSON.stringify({
      query,
      type: "auto",
      numResults: limit,
      excludeDomains,
      contents: { highlights: { query: highlightQuery || query, numSentences: 3, highlightsPerUrl: 2 } },
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`Exa ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const data = await r.json();
  return (data.results || [])
    .map((x) => ({ title: String(x.title || "").slice(0, 200), url: x.url, text: (x.highlights || []).join(" … ").slice(0, 1500) || String(x.text || "").slice(0, 1500) }))
    .filter((x) => /^https?:\/\//.test(x.url || "") && x.text);
}

const PROVIDERS = { exa };

export const ready = () => !demoMode && settings.research.provider !== "none" && !!PROVIDERS[settings.research.provider] && (settings.research.provider !== "exa" || !!settings.research.exaKey);
export const providerName = () => (ready() ? settings.research.provider : "off");

const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return null; } };

// Pages about this business that are NOT its own website.
export async function findMentions({ name, town, website }) {
  if (!ready()) return [];
  const own = hostOf(website);
  const query = `${name}${town ? " in " + town : ""}`;
  const out = await PROVIDERS[settings.research.provider](query, {
    excludeDomains: own ? [own] : [],
    limit: settings.research.maxSources,
    highlightQuery: `${name} address phone opening hours services`,
  });
  return out.filter((x) => hostOf(x.url) && hostOf(x.url) !== own);
}
