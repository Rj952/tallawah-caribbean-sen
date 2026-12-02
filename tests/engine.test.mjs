// Run: node tests/engine.test.mjs   (Node 20+; no dependencies)
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

if (!globalThis.crypto) globalThis.crypto = webcrypto;
for (const f of ["assets/js/data/needs.js", "assets/js/data/goals.js", "assets/js/data/guide.js", "assets/js/data/countries.js", "assets/js/data/research.js", "assets/js/engine.js"]) {
  vm.runInThisContext(readFileSync(new URL("../" + f, import.meta.url), "utf8"), { filename: f });
}
const T = globalThis.Tallawah;
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("  ✔ " + name); };

await test("data integrity: every need references real goal domains and has keywords", () => {
  assert.ok(T.NEEDS.length >= 19);
  const ids = new Set();
  for (const n of T.NEEDS) {
    assert.ok(!ids.has(n.id), "duplicate id " + n.id); ids.add(n.id);
    assert.ok(T.AREAS[n.area], n.id + " area");
    for (const d of n.goalDomains) assert.ok(T.GOAL_DOMAINS[d], n.id + " → missing domain " + d);
    for (const k of ["notice", "jm", "assess", "tier1", "tier2", "tier3", "home", "keywords"]) assert.ok(n[k].length, n.id + " empty " + k);
  }
});
await test("parser finds reading and attention indicators, grade gap and baseline", () => {
  const r = T.parseNotes("Kemar reads at grade 2 level, 34 words correct per minute. Guesses words and reverses b and d. Gets up from seat, easily distracted. He is good at drawing and loves cricket.", { grade: "5" });
  const ids = r.needs.map(n => n.id);
  assert.ok(ids.includes("dyslexia")); assert.ok(ids.includes("adhd"));
  assert.equal(r.gaps[0].gap, 3);
  assert.ok(r.numbers.some(n => n.kind === "fluency" && n.value === 34));
  assert.ok(r.strengths.some(s => s.includes("drawing")));
  assert.equal(r.safeguarding.length, 0);
});
await test("parser raises safeguarding and Creole cautions without concluding", () => {
  const r = T.parseNotes("Speaks Patois at home, can't read the passage. Said she is afraid to go home and has bruises.");
  assert.ok(r.safeguarding.includes("bruises")); assert.ok(r.safeguarding.includes("afraid to go home"));
  assert.ok(r.cautions.some(c => /Creole/.test(c)));
});
await test("parser respects word boundaries (no 'add' inside 'address')", () => {
  const r = T.parseNotes("We will address the paddock issue.");
  assert.ok(!r.needs.some(n => n.id === "adhd"));
});
await test("empty notes are safe", () => { const r = T.parseNotes(""); assert.equal(r.needs.length, 0); });
await test("goal composer and checker", () => {
  const g = { skill: "read CVC words", condition: "given 10 word cards", criterion: "9 out of 10 words", measure: "word probe", baseline: "3/10", date: T.addMonths(T.today(), 6) };
  const s = T.composeGoal(g, "Kemar");
  assert.match(s, /^By .+, when given 10 word cards, Kemar will read CVC words achieving 9 out of 10 words, as measured by word probe\.$/);
  assert.deepEqual(T.checkGoal(g), []);
  const bad = T.checkGoal({ skill: "understand fractions", criterion: "well" });
  assert.ok(bad.some(x => x.includes("understand"))); assert.ok(bad.some(x => x.includes("number")));
  assert.ok(bad.some(x => x.includes("date"))); assert.ok(bad.some(x => x.includes("baseline")));
});
await test("audit rewards a complete plan and penalises an empty one", () => {
  const empty = T.auditPlan({ student: {}, team: [], goals: [] });
  assert.ok(empty.score < 20, "empty score " + empty.score);
  const full = {
    student: { dob: "2016-05-01" }, team: [{ role: "Parent / carer" }, { role: "Class teacher" }], consent: { plan: true, share: true },
    voice: { child: "I like cricket and drawing pictures.", parent: "We want him to read the Bible at church.", strengths: "art, cricket, kind" },
    present: { notes: "Reads at grade 2 level with 34 words correct per minute; knows 18 of 26 letter sounds. Maths is at grade level. Attention lasts about 5 minutes." },
    needs: ["dyslexia"], goals: [{ skill: "read CVC words", criterion: "9 out of 10", measure: "probe", baseline: "3/10", date: T.addMonths(T.today(), 6) }],
    strategies: [{ text: "a" }, { text: "b" }], services: [{ service: "SLT", provider: "Mico", freq: "weekly" }], accommodations: { assessment: ["Extra time"] },
    inclusion: { statement: "He will learn in his regular class for 90% of the day." }, home: { channel: "Phone", frequency: "Weekly", activities: "Read together nightly." },
    review: { termly: "2027-03-01", annual: "2027-12-01", reporting: "Termly note" }
  };
  const a = T.auditPlan(full); assert.equal(a.score, 100, JSON.stringify(a.checks.filter(c => !c.ok)));
});
await test("coordination summary: waiting days and overdue follow-ups", () => {
  const past = T.addMonths(T.today(), -2);
  const s = T.coordSummary({ services: [{ status: "Waitlisted", referredOn: past }, { status: "Active" }], contacts: [{ followUp: "2020-01-01", done: false }, { followUp: "2020-01-01", done: true }] });
  assert.equal(s.waiting, 1); assert.equal(s.active, 1); assert.ok(s.longestWait >= 58); assert.equal(s.overdue.length, 1);
  assert.equal(T.timeline({ services: [{ name: "SLT", referredOn: past }] }).length, 1);
});
await test("CSV export neutralises spreadsheet formula injection", () => {
  const csv = T.toCSV([{ a: "=HYPERLINK(\"x\")", b: 'say "hi"' }], [{ key: "a", label: "A" }, { key: "b", label: "B" }]);
  assert.ok(csv.includes("\"'=HYPERLINK")); assert.ok(csv.includes('"say ""hi"""'));
});
await test("escaping blocks HTML injection", () => { assert.equal(T.esc('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;"); });
await test("vault round-trip; wrong passphrase fails; ciphertext hides content", async () => {
  const salt = T.newSalt(), key = await T.deriveKey("correct horse battery", salt, 1000);
  const env = await T.seal({ records: [{ student: { name: "Kemar Brown" } }] }, key, salt, 1000);
  assert.ok(!JSON.stringify(env).includes("Kemar"));
  const back = await T.open(env, await T.deriveKey("correct horse battery", T.saltFrom(env), env.iter));
  assert.equal(back.records[0].student.name, "Kemar Brown");
  await assert.rejects(T.open(env, await T.deriveKey("wrong passphrase!!", T.saltFrom(env), env.iter)));
});
await test("12 CARICOM country profiles are complete and every need has Caribbean notes", () => {
  assert.equal(T.COUNTRY_ORDER.length, 12);
  for (const k of T.COUNTRY_ORDER) {
    const c = T.COUNTRIES[k]; assert.ok(c, k);
    for (const f of ["name", "police", "disability", "education", "child", "data", "dataShort", "exams", "languages"]) assert.ok(c[f], k + " missing " + f);
    assert.ok(c.report.agency, k + " agency"); assert.ok(c.services.length, k + " services");
  }
  for (const n of T.NEEDS) { assert.ok(T.CARIB_NOTES[n.id] && T.CARIB_NOTES[n.id].length, "notes for " + n.id); assert.ok(n.jm && n.jm.length, "jm notes " + n.id); }
});
await test("parser recognises Kwéyòl and Kriol as home languages", () => {
  const r = T.parseNotes("Speaks Kweyol at home; cannot read the passage and guesses words.");
  assert.ok(r.cautions.some(c => /home language/.test(c)));
});
await test("progress monitoring: aim line, on track, below aim, target reached", () => {
  const base = T.addMonths(T.today(), -3), end = T.addMonths(T.today(), 3), mid = T.today();
  const g = { baseNum: 20, targetNum: 60, baseDate: base, date: end, data: [{ date: base, value: 20 }, { date: mid, value: 45 }] };
  assert.equal(T.progress(g).status, "On track");
  g.data[1].value = 25; assert.match(T.progress(g).status, /Below the aim line/);
  g.data[1].value = 61; assert.equal(T.progress(g).status, "Target reached");
  assert.equal(T.progress({ data: [] }).status, "No data yet");
  assert.match(T.progress({ data: [{ date: mid, value: 3 }] }).status, /1 data point/);
  const down = { baseNum: 10, targetNum: 2, baseDate: base, date: end, data: [{ date: mid, value: 5 }] };
  assert.equal(T.progress(down).status, "On track");
});
await test("research database: unique ids, https links, valid topics, scopes and alignment references", () => {
  const ids = new Set();
  assert.ok(T.RESEARCH.length >= 40);
  for (const r of T.RESEARCH) {
    assert.ok(!ids.has(r.id), "dup " + r.id); ids.add(r.id);
    assert.match(r.url, /^https:\/\//, r.id);
    assert.ok(T.RESEARCH_TYPES.includes(r.type), r.id + " type");
    for (const t of r.topics) assert.ok(T.RESEARCH_TOPICS[t], r.id + " topic " + t);
    for (const sc of r.scope) assert.ok(["CAR", "LAC", "INT"].includes(sc) || T.COUNTRIES[sc], r.id + " scope " + sc);
    for (const f of ["title", "who", "summary", "use"]) assert.ok(r[f], r.id + " " + f);
  }
  for (const a of T.ALIGN) for (const id of a.refs) assert.ok(ids.has(id), "align ref " + id);
  for (const o of T.ORGS) assert.match(o.url, /^https:\/\//);
  assert.equal(T.FUNCTION_DOMAINS.length, 13);
});
console.log(`\n${passed} tests passed`);
