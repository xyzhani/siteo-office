// Exa web research: the request we send, the parsing, and the rule that a web fact is only kept when its
// words are really on the cited page and the website left that field empty. No network: fetch is mocked.
import { test } from "node:test";
import assert from "node:assert/strict";

process.env.EXA_API_KEY = "test-key";
process.env.DEMO_MODE = "false";
process.env.ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";
const research = await import("../src/providers/research/index.js");
const { acceptWebFacts } = await import("../src/agents/tom.js");

test("exa: sends a highlights search that skips the business's own site", async (t) => {
  let sent;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    sent = { url, headers: init.headers, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ results: [
      { title: "Harbour Dental - Town directory", url: "https://directory.example.org/harbour-dental", highlights: ["Harbour Dental, 12 Quay Street. Open Saturday 9:00-13:00."] },
      { title: "Own site", url: "https://harbourdental.example/about", highlights: ["should be dropped"] },
      { title: "No text", url: "https://empty.example.org/" },
    ] }), { status: 200, headers: { "content-type": "application/json" } });
  });
  const out = await research.exa("Harbour Dental in Sampleton", { excludeDomains: ["harbourdental.example"], limit: 5 });
  assert.equal(sent.url, "https://api.exa.ai/search");
  assert.equal(sent.headers["x-api-key"], "test-key");
  assert.deepEqual(sent.body.excludeDomains, ["harbourdental.example"]);
  assert.equal(sent.body.numResults, 5);
  assert.ok(sent.body.contents.highlights, "asks for highlights");
  assert.equal(out.length, 2, "results without text are dropped");
  assert.match(out[0].text, /Quay Street/);
});

test("exa: a failed request throws a readable error", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("bad key", { status: 401 }));
  await assert.rejects(research.exa("x"), /Exa 401/);
});

test("web facts: only fill empty fields, only with words on the cited page", () => {
  const mentions = [{ url: "https://directory.example.org/a", title: "Harbour Dental", text: "Harbour Dental, 12 Quay Street. Open Saturday 9:00-13:00. Offers teeth whitening." }];
  const facts = { name: "Harbour Dental", phone: "01 234 5678", address: null, hours: [], services: ["Check-ups"] };
  const found = {
    address: "12 Quay Street",                       // empty on the site, on the page → kept
    hours: ["Saturday 9:00-13:00", "Sunday 10:00"],  // only the item on the page is kept
    phone: "099 999",                                // the website already has a phone → ignored
    services: ["Teeth whitening"],                   // website already lists services → ignored
    owner: "Dr. Invented",                           // not on the page → dropped
  };
  const sources = { address: mentions[0].url, hours: mentions[0].url, phone: mentions[0].url, services: mentions[0].url, owner: mentions[0].url };
  const r = acceptWebFacts(found, sources, mentions, facts);
  assert.deepEqual(r.facts, { address: "12 Quay Street", hours: ["Saturday 9:00-13:00"] });
  assert.deepEqual(r.sources, { address: mentions[0].url, hours: mentions[0].url });
});

test("web facts: a source that isn't one of the pages found is rejected", () => {
  const r = acceptWebFacts({ address: "12 Quay Street" }, { address: "https://made-up.example/" }, [{ url: "https://a.example/", title: "", text: "12 Quay Street" }], { address: null });
  assert.deepEqual(r.facts, {});
});
