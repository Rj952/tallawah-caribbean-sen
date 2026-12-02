/* Tallawah — rule-based engine (no AI, no network).
   Notes parser, SMART goal composer, plan-quality checker, and encrypted local vault.
   Everything runs in the teacher's own browser. Nothing is sent anywhere. */
(function (T) {
  "use strict";

  /* ---------- helpers ---------- */
  function norm(s) { return String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim(); }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function hasPhrase(text, phrase) {
    var p = norm(phrase);
    var re = new RegExp("(^|[^a-z0-9])" + escRe(p) + "($|[^a-z0-9])");
    return re.test(text);
  }
  T.esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };
  T.uid = function () {
    var a = new Uint8Array(8); (globalThis.crypto || T._cryptoShim).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  };
  T.today = function () { var d = new Date(); return d.toISOString().slice(0, 10); };
  T.daysBetween = function (a, b) {
    if (!a) return null; var d1 = new Date(a + "T00:00:00"), d2 = new Date((b || T.today()) + "T00:00:00");
    if (isNaN(d1) || isNaN(d2)) return null; return Math.round((d2 - d1) / 86400000);
  };
  T.addMonths = function (iso, n) {
    var d = new Date((iso || T.today()) + "T00:00:00"); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 10);
  };

  /* ---------- notes parser ---------- */
  T.parseNotes = function (raw, ctx) {
    ctx = ctx || {};
    var text = norm(raw);
    var out = { needs: [], safeguarding: [], numbers: [], strengths: [], gaps: [], cautions: [], wordCount: text ? text.split(" ").length : 0 };
    if (!text) return out;

    (T.NEEDS || []).forEach(function (n) {
      var hits = [];
      (n.keywords || []).forEach(function (k) { if (hasPhrase(text, k) && hits.indexOf(k) < 0) hits.push(k); });
      if (hits.length) {
        var conf = hits.length >= 3 ? "strong" : hits.length === 2 ? "moderate" : "light";
        out.needs.push({ id: n.id, name: n.name, area: n.area, hits: hits, score: hits.length, confidence: conf });
      }
    });
    out.needs.sort(function (a, b) { return b.score - a.score; });

    (T.SAFEGUARDING || []).forEach(function (k) { if (hasPhrase(text, k) && out.safeguarding.indexOf(k) < 0) out.safeguarding.push(k); });

    // Numerical evidence that can become a baseline.
    var m, reOutOf = /(\d+)\s*(?:out of|\/)\s*(\d+)/g;
    while ((m = reOutOf.exec(text))) out.numbers.push({ kind: "score", text: m[0], value: +m[1], of: +m[2] });
    var rePct = /(\d{1,3})\s*(?:%|per ?cent)/g;
    while ((m = rePct.exec(text))) out.numbers.push({ kind: "percent", text: m[0], value: +m[1] });
    var reWpm = /(\d{1,3})\s*(?:wcpm|words? (?:correct )?per minute|wpm)/g;
    while ((m = reWpm.exec(text))) out.numbers.push({ kind: "fluency", text: m[0], value: +m[1] });

    // Grade-level gap: "reads at grade 2 level", "working at grade 3", "reading age 7"
    var grade = parseInt(ctx.grade, 10), age = parseFloat(ctx.age);
    var reGrade = /(read(?:s|ing)?|work(?:s|ing)?|math(?:s|ematics)?|spell(?:s|ing)?|writ(?:es|ing))[a-z ]{0,20}?(?:at|on)\s+(?:a\s+)?(?:grade|gr\.?|level)\s*(\d{1,2})/g;
    while ((m = reGrade.exec(text))) {
      var g = +m[2];
      var subj = /read/.test(m[1]) ? "Reading" : /spell/.test(m[1]) ? "Spelling" : /writ/.test(m[1]) ? "Writing" : /math/.test(m[1]) ? "Mathematics" : "Overall work";
      var gap = isNaN(grade) ? null : grade - g;
      out.gaps.push({ subject: subj, working: g, current: isNaN(grade) ? null : grade, gap: gap, text: m[0] });
    }
    var reAge = /reading age (?:of )?(\d{1,2}(?:\.\d)?)/g;
    while ((m = reAge.exec(text))) {
      var ra = +m[1]; out.gaps.push({ subject: "Reading age", working: ra, current: isNaN(age) ? null : age, gap: isNaN(age) ? null : +(age - ra).toFixed(1), text: m[0], unit: "years" });
    }

    // Strengths: phrases after strength markers.
    var reStr = /(good at|great at|strong in|strength(?:s)? (?:is|are|include)|enjoys|loves|likes|talented in|excels at|interested in)\s+([a-z0-9 ,'\-]{3,60}?)(?:[.;!?]|$| but | however )/g;
    while ((m = reStr.exec(text))) out.strengths.push(m[1] + " " + m[2].trim());

    // Cautions
    var lang = ["creole", "patois", "patwa", "kweyol", "kwéyòl", "kriol", "creolese", "dialect", "spanish"].some(function (w) { return hasPhrase(text, w); });
    var lit = out.needs.some(function (n) { return n.id === "dyslexia" || n.id === "slcn"; });
    if (lang && lit) out.cautions.push("Notes mention a Creole or another home language alongside reading or language concerns. Check that difficulties show in BOTH languages before considering a learning difficulty.");
    if (out.needs.some(function (n) { return n.id === "adhd"; }) && out.needs.some(function (n) { return n.id === "trauma"; })) out.cautions.push("Attention and trauma indicators overlap. Trauma can look like ADHD; seek a full clinical picture before any conclusion.");
    if (out.needs.some(function (n) { return n.id === "context"; })) out.cautions.push("Attendance, language or circumstance factors appear. Rule these out before identifying a special educational need.");
    if (out.needs.length && !out.numbers.length && !out.gaps.length) out.cautions.push("No numerical evidence found. Add baseline data (scores, words per minute, frequency counts) so goals can be measured.");
    return out;
  };

  /* ---------- goal composer and checker ---------- */
  T.composeGoal = function (g, name) {
    var who = (name || "the student").trim();
    var parts = [];
    parts.push("By " + (g.date ? T.fmtDate(g.date) : "[date]") + ",");
    if (g.condition) parts.push("when " + g.condition.replace(/^when\s+/i, "") + ",");
    parts.push(who + " will " + (g.skill || "[observable skill]"));
    if (g.criterion) parts.push("achieving " + g.criterion.replace(/^(with|achieving)\s+/i, ""));
    var s = parts.join(" ");
    if (g.measure) s += ", as measured by " + g.measure;
    s += ".";
    return s;
  };
  T.checkGoal = function (g) {
    var issues = [];
    var s = norm(g.skill);
    if (!g.skill) issues.push("No observable skill.");
    (T.VAGUE_VERBS || []).forEach(function (v) { if (hasPhrase(s, v)) issues.push("'" + v + "' cannot be observed. Use a verb you can see or count (read, write, name, solve, ask, use)."); });
    if (!g.criterion || !/\d/.test(g.criterion)) issues.push("Criterion has no number. Say how well or how often (e.g. 4 out of 5).");
    if (!g.measure) issues.push("No measure. Say how progress will be checked.");
    if (!g.date) issues.push("No target date.");
    else if (T.daysBetween(T.today(), g.date) < 0) issues.push("Target date is in the past.");
    if (!g.baseline) issues.push("No baseline. Record where the child is now.");
    return issues;
  };
  T.fmtDate = function (iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00"); if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  };

  /* ---------- plan-quality audit ---------- */
  T.auditPlan = function (r) {
    var checks = [], p = r || {};
    var st = p.student || {}, v = p.voice || {}, pr = p.present || {}, goals = p.goals || [], team = p.team || [], cons = p.consent || {}, home = p.home || {}, rev = p.review || {}, inc = p.inclusion || {};
    function add(group, ok, text, std, weight) { checks.push({ group: group, ok: !!ok, text: text, std: std, w: weight || 1 }); }
    var roles = team.map(function (t) { return norm(t.role); }).join(" | ");
    add("Voice", (v.child || "").trim().length > 15, "The child's views are recorded in their own words", "UK s.19 CFA 2014; UNCRC Art. 12", 2);
    add("Voice", (v.parent || "").trim().length > 15, "Parent or carer views are recorded", "IDEA §300.324; UK s.19", 2);
    add("Voice", (v.strengths || "").split(/[,;\n]/).filter(function (x) { return x.trim(); }).length >= 2, "At least two strengths are named", "Strengths-based practice", 1);
    var plText = [pr.notes].concat(Object.keys(pr.levels || {}).map(function (k) { return pr.levels[k]; })).join(" ");
    add("Present levels", plText.trim().length > 80, "Present levels are described in enough detail", "IDEA PLAAFP; UK EHCP Section B", 2);
    add("Present levels", /\d/.test(plText), "Present levels include numerical data", "Baseline for measurable goals", 2);
    add("Needs", (p.needs || []).length > 0, "Areas of need are identified", "UK four broad areas", 1);
    add("Goals", goals.length >= 1, "At least one goal is set", "IDEA §300.320(a)(2); UK Section E", 3);
    add("Goals", goals.length >= 1 && goals.length <= 6, "A focused number of goals (1–6)", "Good practice", 1);
    var bad = goals.filter(function (g) { return T.checkGoal(g).length; }).length;
    add("Goals", goals.length && bad === 0, goals.length ? (bad === 0 ? "Every goal is SMART" : bad + " goal(s) need attention") : "Every goal is SMART", "SMART outcomes", 3);
    add("Provision", (p.strategies || []).length >= 2, "Teaching strategies and interventions are listed", "IDEA supplementary aids; UK Section F", 2);
    var svcOk = (p.services || []).every(function (s) { return s.freq && s.provider; });
    add("Provision", (p.services || []).length === 0 || svcOk, "Every service states who provides it and how often", "IDEA §300.320(a)(7); UK: 'specified and quantified'", 2);
    add("Provision", ((p.accommodations || {}).assessment || []).length > 0, "Assessment and examination accommodations are considered", "IDEA §300.320(a)(6); national exam and CXC arrangements", 1);
    add("Inclusion", (inc.statement || "").trim().length > 15, "Time with peers / least restrictive environment is explained", "IDEA §300.320(a)(5); national LRE policy; CRPD Art. 24", 2);
    add("Team", /parent|carer|guardian|mother|father|grand/.test(roles), "A parent or carer is on the team", "IDEA §300.321", 2);
    add("Team", /teacher/.test(roles), "A class teacher is on the team", "IDEA §300.321", 1);
    add("Consent", !!cons.plan, "Parent consent to the plan is recorded", "IDEA §300.300; national data-protection law", 2);
    add("Consent", (p.services || []).length === 0 || !!cons.share, "Consent to share information with other services is recorded", "National data-protection law", 2);
    add("Partnership", !!home.channel && !!home.frequency, "A home–school communication plan is agreed", "Epstein: communicating", 1);
    add("Partnership", (home.activities || "").trim().length > 10, "Home activities linked to the goals are suggested", "Epstein: learning at home", 1);
    add("Review", !!rev.termly, "A termly review date is set", "UK graduated approach", 1);
    add("Review", !!rev.annual, "An annual review date is set", "IDEA §300.324(b)", 1);
    add("Review", !!rev.reporting, "How progress will be reported to parents is stated", "IDEA §300.320(a)(3)", 1);
    var age = T.ageFromDob(st.dob);
    if (age !== null && age >= 14) add("Transition", (p.transition || "").trim().length > 20, "Transition planning is included (student aged 14+)", "IDEA from 16; UK from Year 9", 2);
    var tot = 0, got = 0; checks.forEach(function (c) { tot += c.w; if (c.ok) got += c.w; });
    var score = tot ? Math.round(100 * got / tot) : 0;
    var band = score >= 85 ? "Strong" : score >= 65 ? "Developing" : "Needs work";
    return { score: score, band: band, checks: checks };
  };
  T.ageFromDob = function (dob) {
    if (!dob) return null; var d = new Date(dob + "T00:00:00"); if (isNaN(d)) return null;
    var n = new Date(), a = n.getFullYear() - d.getFullYear();
    if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--;
    return a;
  };


  /* ---------- progress monitoring (aim-line method) ---------- */
  T.progress = function (g) {
    var pts = (g.data || []).filter(function (d) { return d.date && d.value !== "" && d.value != null && !isNaN(+d.value); })
      .map(function (d) { return { date: d.date, value: +d.value }; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var out = { points: pts, status: "No data yet", aim: null, last: null };
    if (!pts.length) return out;
    out.last = pts[pts.length - 1];
    var b = parseFloat(g.baseNum), t = parseFloat(g.targetNum);
    if (isNaN(b) || isNaN(t) || !g.date) { out.status = pts.length + " data point" + (pts.length > 1 ? "s" : "") + " recorded"; return out; }
    var start = g.baseDate || pts[0].date, span = T.daysBetween(start, g.date);
    if (!span || span <= 0) { out.status = "Check the dates"; return out; }
    var el = Math.max(0, T.daysBetween(start, out.last.date)), expected = b + (t - b) * Math.min(1, el / span);
    var up = t >= b, ok = up ? out.last.value >= expected : out.last.value <= expected;
    out.aim = { start: start, end: g.date, from: b, to: t, expected: +expected.toFixed(1) };
    var reached = up ? out.last.value >= t : out.last.value <= t;
    out.status = reached ? "Target reached" : ok ? "On track" : "Below the aim line: review the teaching";
    return out;
  };

  /* ---------- coordination analytics ---------- */
  T.coordSummary = function (coord) {
    coord = coord || {}; var s = { active: 0, waiting: 0, longestWait: 0, overdue: [], dueSoon: [], completed: 0 };
    (coord.services || []).forEach(function (x) {
      if (x.status === "Active") s.active++;
      if (x.status === "Completed") s.completed++;
      if (x.status === "Referred" || x.status === "Waitlisted") {
        s.waiting++; var d = T.daysBetween(x.referredOn); if (d !== null && d > s.longestWait) s.longestWait = d;
      }
    });
    (coord.contacts || []).concat(coord.meetings || []).forEach(function (c) {
      if (c.followUp && !c.done) {
        var d = T.daysBetween(T.today(), c.followUp);
        if (d < 0) s.overdue.push(c); else if (d <= 7) s.dueSoon.push(c);
      }
    });
    return s;
  };
  T.timeline = function (coord) {
    var ev = []; coord = coord || {};
    (coord.services || []).forEach(function (x) {
      if (x.referredOn) ev.push({ date: x.referredOn, kind: "Referral", text: x.name + " — referred to " + (x.agency || "provider") });
      if (x.startedOn) ev.push({ date: x.startedOn, kind: "Service start", text: x.name + " started" });
      if (x.endedOn) ev.push({ date: x.endedOn, kind: "Service end", text: x.name + " ended (" + x.status + ")" });
    });
    (coord.contacts || []).forEach(function (c) { ev.push({ date: c.date, kind: "Contact", text: (c.mode ? c.mode + " with " : "Contact with ") + (c.with || "") + (c.summary ? ": " + c.summary : "") }); });
    (coord.meetings || []).forEach(function (m) { ev.push({ date: m.date, kind: "Meeting", text: (m.type || "Meeting") + (m.decisions ? ": " + m.decisions : "") }); });
    (coord.docs || []).forEach(function (d) { if (d.date) ev.push({ date: d.date, kind: "Document", text: d.name + (d.received ? " received" : " requested") }); });
    return ev.filter(function (e) { return e.date; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  };
  T.toCSV = function (rows, cols) {
    function cell(v) { v = v == null ? "" : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    return [cols.map(function (c) { return cell(c.label); }).join(",")].concat(rows.map(function (r) { return cols.map(function (c) { return cell(r[c.key]); }).join(","); })).join("\r\n");
  };

  /* ---------- encrypted vault (AES-GCM 256, key from PBKDF2-SHA-256) ---------- */
  var ITER = 310000;
  function b64(buf) { var s = "", a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  T.deriveKey = function (pass, salt, iter) {
    var c = globalThis.crypto.subtle, enc = new TextEncoder();
    return c.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]).then(function (base) {
      return c.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter || ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  };
  T.seal = function (obj, key, salt, iter) {
    var iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    var data = new TextEncoder().encode(JSON.stringify(obj));
    return globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, data).then(function (ct) {
      return { app: "tallawah", v: 1, kdf: "PBKDF2-SHA256", iter: iter || ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
    });
  };
  T.open = function (env, key) {
    return globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, key, unb64(env.ct)).then(function (pt) {
      return JSON.parse(new TextDecoder().decode(pt));
    });
  };
  T.newSalt = function () { return globalThis.crypto.getRandomValues(new Uint8Array(16)); };
  T.saltFrom = function (env) { return unb64(env.salt); };
  T.ITER = ITER;
})(globalThis.Tallawah = globalThis.Tallawah || {});
