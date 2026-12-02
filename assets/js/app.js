/* Tallawah — application layer. Static, client-side only. No network calls, no AI, no tracking. */
(function (T) {
  "use strict";
  var E = T.esc, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var VAULT_KEY = "tallawah.vault.v1", ACK_KEY = "tallawah.ack.v1", COUNTRY_KEY = "tallawah.country.v1", LOCK_MIN = 20;
  T.CONTENT_STATUS = "Content written with AI assistance.";
  var S = { geo: null, mapd: null, mview: "world", mlevel: "PRIMAR", mlayer: "law", msel: "", news: null, nfc: "", nft: "", rq: "", rtype: "", rscope: "", rtopic: "", country: "JM", key: null, salt: null, data: null, saveTimer: null, idleTimer: null, composer: {}, coordTab: "services", atlasArea: "all", atlasQ: "" };

  /* ---------- country ---------- */
  function CC(r) { var k = (r && r.student && r.student.country) || S.country || "JM"; return T.COUNTRIES[k] || T.COUNTRIES.JM; }
  function lineText(c) { return c.report.line ? c.report.agency + ": " + c.report.line : c.report.agency + " (confirm the number locally) or the police on " + c.police; }
  function countryOptions(sel) { return T.COUNTRY_ORDER.map(function (k) { return '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + E(T.COUNTRIES[k].name) + "</option>"; }).join(""); }
  function setCountry(k) {
    if (!T.COUNTRIES[k]) return; S.country = k; try { store().setItem(COUNTRY_KEY, k); } catch (e) { }
    var c = T.COUNTRIES[k], b = $("#bannerdisc");
    if (b) b.textContent = "A planning guide, not a diagnostic or official tool. If a child may be at risk in " + c.name + ", report to " + lineText(c) + ".";
    var sel = $("#countrysel"); if (sel) sel.value = k;
  }

  /* ---------- storage ---------- */
  function store() { try { return window.localStorage; } catch (e) { return null; } }
  function getEnv() { var s = store(); if (!s) return null; try { return JSON.parse(s.getItem(VAULT_KEY) || "null"); } catch (e) { return null; } }
  function cryptoOK() { return !!(window.crypto && window.crypto.subtle && window.TextEncoder); }
  function persist(key, salt, data) {
    return T.seal(data, key, salt).then(function (env) {
      try { store().setItem(VAULT_KEY, JSON.stringify(env)); status("Saved (encrypted on this device)"); }
      catch (e) { toast("Could not save: storage is full or blocked. Export a backup now."); }
    });
  }
  function save(now) {
    if (!S.key) return;
    clearTimeout(S.saveTimer); S.saveTimer = null;
    var run = function () { S.saveTimer = null; if (S.key) persist(S.key, S.salt, S.data); };
    if (now) run(); else S.saveTimer = setTimeout(run, 600);
  }
  function lock(msg) {
    if (S.saveTimer && S.key) { clearTimeout(S.saveTimer); S.saveTimer = null; persist(S.key, S.salt, S.data); }
    S.key = null; S.data = null; S.salt = null; clearTimeout(S.idleTimer);
    $("#lockbtn").hidden = true; if (msg) toast(msg); go("#/records");
  }
  function touch() {
    clearTimeout(S.idleTimer);
    if (S.key) S.idleTimer = setTimeout(function () { lock("Locked after " + LOCK_MIN + " minutes without activity."); }, LOCK_MIN * 60000);
  }

  /* ---------- tiny utilities ---------- */
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 3800); }
  function status(msg) { var s = $("#live"); if (s) s.textContent = msg; }
  function getP(o, path) { return path.split(".").reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setP(o, path, v) { var ks = path.split("."), last = ks.pop(); var t = ks.reduce(function (a, k, i) { if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1] || last) ? [] : {}; return a[k]; }, o); t[last] = v; }
  function needById(id) { return T.NEEDS.filter(function (n) { return n.id === id; })[0]; }
  function rec(id) { return S.data && S.data.records.filter(function (r) { return r.id === id; })[0]; }
  function displayName(r) { var s = r.student || {}; return s.preferred || s.name || "Unnamed learner"; }
  function download(name, text, type) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type || "application/json" }));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function opt(list, sel) { return list.map(function (o) { var v = typeof o === "string" ? o : o.v, l = typeof o === "string" ? o : o.l; return '<option value="' + E(v) + '"' + (v === sel ? " selected" : "") + ">" + E(l) + "</option>"; }).join(""); }
  function field(label, path, r, o) { return '<div class="fld">' + fieldInner(label, path, r, o) + "</div>"; }
  function fieldInner(label, path, r, o) {
    o = o || {}; var v = getP(r, path); v = v == null ? "" : v; var id = "f_" + path.replace(/\./g, "_");
    var hint = o.hint ? '<span class="hint">' + E(o.hint) + "</span>" : "";
    var extra = (o.rerender ? ' data-rerender="1"' : "") + (o.goal != null ? ' data-goal="' + o.goal + '"' : "");
    if (o.type === "textarea") return '<label for="' + id + '">' + E(label) + hint + '</label><textarea id="' + id + '" data-bind="' + path + '"' + extra + (o.rows ? ' rows="' + o.rows + '"' : "") + ">" + E(v) + "</textarea>";
    if (o.type === "select") return '<label for="' + id + '">' + E(label) + hint + '</label><select id="' + id + '" data-bind="' + path + '"' + extra + '><option value="">Choose…</option>' + opt(o.options, v) + "</select>";
    if (o.type === "check") return '<label class="check"><input type="checkbox" data-bind="' + path + '"' + extra + (v ? " checked" : "") + "> <span>" + E(label) + hint + "</span></label>";
    return '<label for="' + id + '">' + E(label) + hint + '</label><input id="' + id + '" type="' + (o.type || "text") + '" data-bind="' + path + '"' + extra + ' value="' + E(v) + '"' + (o.list ? ' list="' + o.list + '"' : "") + ">";
  }
  function list(items) { return "<ul>" + (items || []).map(function (i) { return "<li>" + E(i) + "</li>"; }).join("") + "</ul>"; }
  function newRecord() {
    var t = T.today();
    return { id: T.uid(), created: t, updated: t, student: { planType: "Individual Education Plan (IEP)", started: t }, team: [{ name: "", role: "Parent / carer" }, { name: "", role: "Class teacher" }],
      consent: {}, voice: {}, present: { levels: {} }, needs: [], goals: [], strategies: [], accommodations: { classroom: [], assessment: [] }, services: [], inclusion: {},
      home: {}, review: { termly: T.addMonths(t, 3), annual: T.addMonths(t, 12) }, transition: "", coord: { services: [], contacts: [], meetings: [], docs: T.DEFAULT_DOCS.map(function (d) { return { name: d, received: false, date: "" }; }) } };
  }
  T.DEFAULT_DOCS = ["Parent / carer consent to the plan", "Consent to share information with named services", "Psycho-educational assessment report", "Medical or doctor's letter", "Hearing test result", "Vision test result", "Previous school records / Individual Learning Profile", "Exam access arrangement application (national / CXC)"];

  /* ---------- views: knowledge ---------- */
  var V = {};
  V.home = function () {
    return '<section class="paper"><p class="kicker">Inclusive education for every Caribbean child</p><h2>Plan with the child, the family and the evidence.</h2>' +
      '<p class="lede">Tallawah helps teachers, SEN coordinators and guidance counsellors understand a wide range of special educational needs, write rigorous individual education plans, partner with families, and track every service around a child. It covers 12 CARICOM countries and draws on Caribbean law and practice, the UK SEND Code of Practice and US IDEA. You are viewing guidance for <strong>' + E(CC().name) + '</strong>; change the country at the top of the page.</p>' +
      '<div class="btnrow"><a class="btn" href="#/records">Start or open a plan</a><a class="btn sun" href="#/atlas">Explore the Needs Atlas</a><a class="btn ghost" href="#/about">Read the disclaimer</a></div></section>' +
      '<div class="dominoes">' +
      card("#/atlas", "19 areas of need", "From dyslexia, autism and ADHD to sickle cell, Deaf and blind learners, trauma and giftedness: what you may notice, tiered interventions, accommodations, barriers and home tips.") +
      card("#/records", "IEP builder", "Eight guided steps, a rule-based notes analyser, a SMART goal composer and a plan-quality audit against international standards.") +
      card("#/records", "Services coordination", "Log referrals, waiting times, contacts, meetings and documents so every service is tracked, traced and documented.") +
      card("#/partnership", "Home–school partnership", "Why it matters, Caribbean family realities, meeting toolkit, parents' rights and ready-to-use templates.") +
      card("#/inclusion", "Removing barriers", "Nine kinds of barrier with practical fixes, Universal Design for Learning, and a school inclusion self-review.") +
      card("#/map", "World inclusion map", "A live map of schools' readiness for learners with disabilities (UN SDG data), with a Caribbean close-up of laws and news.") +
      card("#/news", "Latest updates", "Caribbean special education news, collected automatically every 48 hours and filtered by country and topic.") +
      card("#/research", "Research & evidence", "A searchable database of Caribbean studies, reports, data and policies, plus international guidance from UNESCO, UNICEF, WHO and others.") +
      card("#/international", "International practice", "How Tallawah connects to UNESCO, UNICEF, WHO, the World Bank, CARICOM, the OECS and leading evidence organisations.") +
      card("#/standards", "Standards crosswalk", "Your country's laws, a 12-country Caribbean comparison, and England and the United States side by side.") +
      "</div>" +
      '<section class="paper" id="hometeaser"><p class="kicker">Latest updates · refreshed every 48 hours</p><h3>Special education news across the Caribbean</h3><div id="teaser"><p class="hint">Loading…</p></div><p><a href="#/news">See all updates →</a></p></section>' +
      '<section class="paper blue"><p class="kicker">Private by design</p><h3>No server. No AI. No tracking.</h3><p>Every page and every calculation runs inside your own browser. Student records never leave this device: they are encrypted with your passphrase (AES-256) before they are stored. There is no back end to break into, no account, no cost and no credits. Use it free at its web address in any modern browser.</p></section>';
    function card(h, t, d) { return '<a class="tile" href="' + h + '"><span class="pip" aria-hidden="true">✦</span><span class="face"><strong>' + E(t) + "</strong>" + E(d) + "</span></a>"; }
  };

  V.atlas = function () {
    var areas = [{ k: "all", n: "All" }].concat(Object.keys(T.AREAS).map(function (k) { return { k: k, n: T.AREAS[k].short }; }));
    var q = norm(S.atlasQ);
    var items = T.NEEDS.filter(function (n) {
      return (S.atlasArea === "all" || n.area === S.atlasArea) && (!q || norm(n.name + " " + n.summary + " " + n.keywords.join(" ")).indexOf(q) >= 0);
    });
    return '<section class="paper blue"><p class="kicker">Needs Atlas</p><h2>Know the need behind the behaviour.</h2><p>Guidance only. A teacher can notice and support; only qualified professionals diagnose.</p>' +
      '<label for="atlasq">Search the atlas</label><input id="atlasq" type="text" data-ui="atlasq" value="' + E(S.atlasQ) + '" placeholder="e.g. reading, noise, sickle cell">' +
      '<div class="filters" role="group" aria-label="Filter by broad area of need">' + areas.map(function (a) { return '<button class="chip" data-action="area" data-k="' + a.k + '" aria-pressed="' + (S.atlasArea === a.k) + '">' + E(a.n) + "</button>"; }).join("") + "</div></section>" +
      '<div class="dominoes">' + items.map(function (n) { return '<a class="tile" href="#/need/' + n.id + '"><span class="pip" aria-hidden="true">' + E(n.icon) + '</span><span class="face"><em>' + E(T.AREAS[n.area].short) + "</em><strong>" + E(n.name) + "</strong></span></a>"; }).join("") + "</div>" +
      (items.length ? "" : '<p class="paper">No match. Try another word.</p>');
  };
  function norm(s) { return String(s || "").toLowerCase(); }

  V.need = function (id) {
    var n = needById(id); if (!n) return '<p class="paper">Not found.</p>';
    return '<section class="paper"><p class="kicker">' + E(T.AREAS[n.area].name) + " · IDEA: " + E(n.idea) + "</p><h2>" + E(n.name) + '</h2><p class="lede">' + E(n.summary) + "</p>" +
      '<div class="callout red"><strong>Not a diagnosis.</strong> These are signs that may prompt support and referral. ' + E((n.cautions || []).join(" ")) + "</div>" +
      "<h3>What you may notice</h3>" + list(n.notice) +
      '<div class="callout jm"><strong>In the Caribbean context</strong>' + list(T.CARIB_NOTES[n.id] || []) +
      (S.country === "JM" ? "<strong>In Jamaica</strong>" + list(n.jm) : "<p><strong>In " + E(CC().name) + ":</strong> " + E(CC().exams) + " Languages: " + E(CC().languages) + "</p>") + "</div>" +
      "<h3>Gathering evidence</h3>" + list(n.assess) +
      "<h3>Intervention by tier</h3><p>Tiers follow the graduated approach (England) and MTSS/RTI (United States): start with quality teaching for all, then add intensity, monitoring progress at each step.</p>" +
      '<div class="tiers"><div class="tier t1"><h4>Tier 1 · Quality teaching for all</h4>' + list(n.tier1) + '</div><div class="tier t2"><h4>Tier 2 · Targeted support</h4>' + list(n.tier2) + '</div><div class="tier t3"><h4>Tier 3 · Intensive / specialist</h4>' + list(n.tier3) + "</div></div>" +
      '<div class="grid2"><div><h3>Classroom accommodations</h3>' + list(n.accommodations.classroom) + "</div><div><h3>Assessment accommodations</h3>" + list(n.accommodations.assessment) + "</div></div>" +
      '<h3>Barriers and how to remove them</h3><div class="tablewrap"><table><thead><tr><th>Barrier</th><th>Removal</th></tr></thead><tbody>' + n.barriers.map(function (b) { return "<tr><td>" + E(b.barrier) + "</td><td>" + E(b.removal) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      "<h3>Working with home</h3>" + list(n.home) +
      evidenceFor(n) +
      "<h3>Related goal areas</h3><p>" + n.goalDomains.map(function (d) { return '<span class="badge sun">' + E(T.GOAL_DOMAINS[d].name) + "</span>"; }).join(" ") + "</p>" +
      '<div class="btnrow noprint"><a class="btn" href="#/atlas">Back to the atlas</a><button class="btn ghost" data-action="print">Print this page</button></div></section>';
  };

  function evidenceFor(n) {
    var tp = T.NEED_TOPICS[n.id] || ["inclusion"];
    var hits = T.RESEARCH.filter(function (r) { return r.topics.some(function (t) { return tp.indexOf(t) >= 0; }); })
      .sort(function (a, b) { var ac = a.scope.indexOf("INT") < 0 ? 1 : 0, bc = b.scope.indexOf("INT") < 0 ? 1 : 0; return bc - ac || (b.year || 0) - (a.year || 0); }).slice(0, 5);
    if (!hits.length) return "";
    return '<h3>Research and evidence</h3><ul class="evid">' + hits.map(function (r) { return '<li><a href="' + E(r.url) + '" target="_blank" rel="noopener noreferrer">' + E(r.title) + "</a> <span class=\"hint\">" + E(r.who) + (r.year ? ", " + r.year : "") + " · " + E(scopeLabel(r.scope)) + "</span></li>"; }).join("") + '</ul><p><a href="#/research">More in the Research & evidence database →</a></p>';
  }

  V.standards = function () {
    var c = CC();
    var row = function (k) { var x = T.COUNTRIES[k]; return "<tr" + (k === S.country ? ' class="here"' : "") + "><td><strong>" + E(x.name) + "</strong></td><td>" + E(x.disability) + "</td><td>" + E(x.child) + "</td><td>" + E(x.data) + "</td></tr>"; };
    return '<section class="paper"><p class="kicker">Standards · ' + E(c.name) + '</p><h2>What the law and good practice expect</h2><p class="lede">Simplified summaries for teachers, checked December 2026. They are not legal advice; laws change, so check with your Ministry.</p>' +
      "<h3>" + E(c.name) + "</h3><ul><li><strong>Disability and equality:</strong> " + E(c.disability) + "</li><li><strong>Education:</strong> " + E(c.education) + "</li><li><strong>Child protection:</strong> " + E(c.child) + " Report to " + E(lineText(c)) + ". " + E(c.report.note) + "</li><li><strong>Data protection:</strong> " + E(c.data) + "</li><li><strong>Examinations:</strong> " + E(c.exams) + "</li><li><strong>Languages:</strong> " + E(c.languages) + "</li></ul>" +
      "<h3>Across the Caribbean</h3><ul>" + T.REGIONAL.map(function (i) { return "<li><strong>" + E(i.name) + ".</strong> " + E(i.note) + "</li>"; }).join("") + "</ul>" +
      T.FRAMEWORKS.map(function (g) { return "<h3>" + E(g.region) + "</h3><ul>" + g.items.map(function (i) { return "<li><strong>" + E(i.name) + ".</strong> " + E(i.note) + "</li>"; }).join("") + "</ul>"; }).join("") + "</section>" +
      '<section class="paper"><h2>Twelve countries compared</h2><p>Your country is highlighted. Where no comprehensive law was identified, CRPD obligations and Ministry policy still apply.</p><div class="tablewrap"><table><thead><tr><th>Country</th><th>Disability and equality law</th><th>Child protection law</th><th>Data protection</th></tr></thead><tbody>' + T.COUNTRY_ORDER.map(row).join("") + "</tbody></table></div></section>" +
      '<section class="paper"><h2>Crosswalk: what a quality plan contains</h2><div class="tablewrap"><table><thead><tr><th>Component</th><th>United States (IDEA)</th><th>England (SEND Code)</th><th>Caribbean</th><th>Where in Tallawah</th></tr></thead><tbody>' +
      T.CROSSWALK.map(function (r) { return "<tr><td><strong>" + E(r.c) + "</strong></td><td>" + E(r.us) + "</td><td>" + E(r.uk) + "</td><td>" + E(r.jm) + "</td><td>" + E(r.app) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section class="paper sun"><h2>Eight principles of a good plan</h2><ol>' + T.PLAN_PRINCIPLES.map(function (p) { return "<li>" + E(p) + "</li>"; }).join("") + "</ol></section>";
  };

  V.partnership = function () {
    var P = T.PARTNERSHIP;
    return '<section class="paper"><p class="kicker">Home–school partnership</p><h2>The family is half of the plan.</h2>' + list(P.why) +
      '<h3>Six ways families take part (Epstein)</h3><div class="grid3">' + P.epstein.map(function (e) { return '<div class="tier t1"><h4>' + E(e.t) + "</h4><p>" + E(e.d) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="paper blue"><h2>Partnership in Caribbean family life</h2><div class="grid2">' + P.caribbean.map(function (j) { return "<div><h3>" + E(j.t) + "</h3><p>" + E(j.d) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="paper"><h2>Meeting toolkit</h2><div class="tiers"><div class="tier t1"><h4>Before</h4>' + list(P.meeting.before) + '</div><div class="tier t2"><h4>During</h4>' + list(P.meeting.during) + '</div><div class="tier t3"><h4>After</h4>' + list(P.meeting.after) + "</div></div>" +
      "<h3>Parents' and carers' rights (summary)</h3>" + list(P.rights) + "</section>" +
      '<section class="paper"><h2>Templates</h2><p>Copy, adapt and print. Keep completed forms secure.</p>' +
      tpl("Invitation to a planning meeting", "invite") + tpl("All about me (child's voice)", "allabout") + tpl("Parent / carer views", "parentinput") + tpl("Home–school communication book", "commbook") + "</section>";
    function tpl(t, k) { return "<h3>" + E(t) + '</h3><pre class="tpl" id="tpl_' + k + '">' + E(P.templates[k]) + '</pre><div class="btnrow noprint"><button class="btn small" data-action="copy" data-target="tpl_' + k + '">Copy text</button></div>'; }
  };

  V.inclusion = function () {
    return '<section class="paper"><p class="kicker">Removing barriers</p><h2>Disability is created where a need meets a barrier.</h2><p class="lede">The social model asks what in the school stops this child taking part, and how to remove it. Barriers sit in attitudes, buildings, communication, curriculum, assessment, policy, money, technology and relationships.</p>' +
      '<div class="tablewrap"><table><thead><tr><th>Barrier type</th><th>Examples</th><th>Ways to remove it</th></tr></thead><tbody>' + T.BARRIERS.map(function (b) { return "<tr><td><strong>" + E(b.type) + "</strong></td><td>" + E(b.eg) + "</td><td>" + list(b.fix) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section class="paper blue"><h2>Universal Design for Learning</h2><p>Design lessons for the full range of learners from the start, so fewer children need separate work. (CAST UDL Guidelines 3.0, 2024.)</p><div class="grid3">' + T.UDL.map(function (u) { return "<div><h3>" + E(u.p) + "</h3>" + list(u.pts) + "</div>"; }).join("") + "</div></section>" +
      '<section class="paper"><h2>School inclusion self-review</h2><p>Based on the three dimensions of the Index for Inclusion (Booth and Ainscow). Tick what is true today; nothing is stored.</p><div id="audit">' +
      T.AUDIT.map(function (a, i) { return '<label class="check"><input type="checkbox" data-ui="audit" data-i="' + i + '"> <span><strong>' + E(a.dim) + ":</strong> " + E(a.q) + "</span></label>"; }).join("") +
      '</div><p><strong>Score: <span id="auditscore">0</span> / ' + T.AUDIT.length + '</strong></p><div class="meter" aria-hidden="true"><span id="auditbar"></span></div><p id="auditmsg"></p><div class="btnrow noprint"><button class="btn ghost" data-action="print">Print the self-review</button></div></section>';
  };

  V.directory = function () {
    var c = CC(), jm = S.country === "JM";
    return '<section class="paper callout red"><h2>Report a concern · ' + E(c.name) + '</h2><p>If you think a child is being harmed, follow your school\'s child-protection procedure and tell the designated person today. Report to <strong>' + E(lineText(c)) + "</strong>. " + E(c.report.note) + " In an emergency call the police on <strong>" + E(c.police) + "</strong>.</p></section>" +
      '<section class="paper"><p class="kicker">Directory · ' + E(c.name) + "</p><h2>Services and organisations</h2><p>Names and roles only. Contact details change: confirm them with the organisation or your Ministry before referring. Inclusion here is not an endorsement.</p>" +
      (jm ? '<div class="tablewrap"><table><thead><tr><th>Organisation</th><th>Type</th><th>What it offers</th></tr></thead><tbody>' + T.SERVICES_DIR_JM.map(function (x) { return "<tr><td><strong>" + E(x.name) + "</strong></td><td>" + E(x.type) + "</td><td>" + E(x.what) + "</td></tr>"; }).join("") + "</tbody></table></div>"
        : list(c.services) + '<div class="callout">This list is short because it includes only agencies we could verify. Add your local assessment centres, therapists, NGOs and parent groups to each learner\'s Services tracker, and suggest additions on the project\'s GitHub page.</div>') +
      "<h3>Regional</h3>" + list(["Caribbean Examinations Council (CXC): special arrangements for candidates with documented needs", "The University of the West Indies: Schools of Education and disability studies centres", "UNICEF Eastern Caribbean and country offices: child protection and inclusive education programmes", "National disability councils and associations of and for persons with disabilities"]) + "</section>";
  };

  V.about = function () {
    return '<section class="paper"><p class="kicker">About Tallawah</p><h2>"Wi likkle but wi tallawah."</h2><p class="lede">Small, but strong. Tallawah is a free planning guide for teachers who support children with special educational needs and disabilities across the Caribbean, with country guidance for 12 CARICOM states. It was created by Dr. Rohan Jowallah.</p>' +
      disclaimerHTML() +
      "<h3>How your data is protected</h3><ul><li>There is no server, database or account. The tool is a set of static files; GitHub (or any host) only delivers them.</li><li>Student records are encrypted in your browser with AES-GCM 256-bit encryption. The key is derived from your passphrase (PBKDF2-SHA-256, " + T.ITER.toLocaleString("en-GB") + " iterations) and is never stored.</li><li>The tool makes no network requests: a strict Content Security Policy blocks outside connections, scripts and fonts.</li><li>Records lock automatically after " + LOCK_MIN + " minutes without activity.</li><li>Backups you download are encrypted too. Printed plans and CSV exports are NOT encrypted: store them as you would any confidential paper record.</li><li>Use a device that only you (or authorised staff) can open, and clear records from shared computers.</li></ul>" +
      "<h3>Content status</h3><p>" + E(T.CONTENT_STATUS) + "</p><h3>Licence</h3><p>Code: MIT licence. Content: Creative Commons Attribution-NonCommercial-ShareAlike 4.0. Fonts: Gloock and Atkinson Hyperlegible, SIL Open Font Licence.</p></section>";
  };
  function disclaimerHTML() {
    return '<div class="disclaimer"><h3>Important: a guide, not an application or diagnostic tool</h3><ul>' +
      "<li><strong>Tallawah does not diagnose, determine eligibility or decide placement.</strong> Only qualified professionals (educational or clinical psychologists, paediatricians, speech-language pathologists, audiologists, occupational therapists and others) can assess and diagnose.</li>" +
      "<li><strong>Suggestions are rule-based prompts, not judgements.</strong> The notes analyser matches keywords and numbers; the goal composer assembles sentences from templates. Both can be wrong or incomplete. Professional judgement, the child and the family decide.</li>" +
      "<li><strong>It is not an official form</strong> of any Ministry of Education or government body, and it does not replace any school, Ministry or examination-board procedure.</li>" +
      "<li><strong>It is not legal, medical or psychological advice.</strong> Legal summaries are simplified and may change. Never make medical recommendations, including about medication.</li>" +
      "<li><strong>Safeguarding comes first.</strong> If you suspect a child is at risk, follow your child-protection procedure and report to " + E(lineText(CC())) + " (" + E(CC().name) + "). Do not wait for a plan.</li>" +
      "<li><strong>You are responsible for the data you enter.</strong> Collect only what is necessary, obtain consent, follow your school's policy and your country's data-protection law. Records stay on this device; if you forget your passphrase they cannot be recovered.</li>" +
      "<li>Provided free and 'as is', without warranty of any kind.</li></ul></div>";
  }

  /* ---------- latest updates (refreshed every 48 hours by GitHub Actions) ---------- */
  function loadNews(cb) {
    if (S.news) return cb(S.news);
    if (!window.fetch || location.protocol === "file:") { S.news = { items: [], offline: true }; return cb(S.news); }
    fetch("assets/data/news.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (d) { S.news = d && Array.isArray(d.items) ? d : { items: [] }; cb(S.news); }, function () { S.news = { items: [], failed: true }; cb(S.news); });
  }
  function ago(iso) { var d = Math.round((Date.now() - new Date(iso).getTime()) / 86400000); return d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago"; }
  function cname(code) { return code === "CAR" ? "Caribbean" : (T.COUNTRIES[code] || {}).name || code; }
  function newsItem(n) {
    return '<li class="nitem"><a href="' + E(n.url) + '" target="_blank" rel="noopener noreferrer nofollow">' + E(n.title) + ' ↗</a><span class="hint">' + E(n.source) + " · " + E(T.fmtDate(String(n.date).slice(0, 10))) + " (" + E(ago(n.date)) + ') · <span class="badge sun">' + E(cname(n.country)) + "</span>" + (n.topics || []).map(function (t) { return ' <span class="badge">' + E(t) + "</span>"; }).join("") + "</span></li>";
  }
  V.news = function () {
    var d = S.news;
    if (!d) { loadNews(function () { if (/^#\/news/.test(location.hash)) keepScroll(route); }); return '<section class="paper"><p>Loading the latest updates…</p></section>'; }
    var topics = {}; d.items.forEach(function (n) { (n.topics || []).forEach(function (t) { topics[t] = 1; }); });
    var items = d.items.filter(function (n) { return (!S.nfc || (S.nfc === "mine" ? (n.country === S.country || n.country === "CAR") : n.country === S.nfc)) && (!S.nft || (n.topics || []).indexOf(S.nft) >= 0); });
    var codes = {}; d.items.forEach(function (n) { codes[n.country] = 1; });
    var sel = function (id, label, cur, opts) { return '<div class="fld"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-ui="' + id + '"><option value="">All</option>' + opts.map(function (o) { return '<option value="' + E(o[0]) + '"' + (o[0] === cur ? " selected" : "") + ">" + E(o[1]) + "</option>"; }).join("") + "</select></div>"; };
    return '<section class="paper blue"><p class="kicker">Latest updates</p><h2>Special education news across the Caribbean.</h2><p>Recent headlines about special educational needs, disability and inclusion in Caribbean education, collected automatically <strong>every 48 hours</strong> from public news sources using keyword rules (no AI). Only headlines, sources and links are shown; each story belongs to its publisher.</p>' +
      "<p><strong>Last updated:</strong> " + (d.generated ? E(T.fmtDate(d.generated.slice(0, 10))) + " (" + E(ago(d.generated)) + ")" : "the first update is on its way") + (d.next ? " · <strong>Next update:</strong> about " + E(T.fmtDate(d.next.slice(0, 10))) : "") + "</p>" +
      '<div class="grid2">' + sel("nfc", "Country", S.nfc, [["mine", CC().name + " and Caribbean-wide"], ["CAR", "Caribbean-wide"]].concat(T.COUNTRY_ORDER.filter(function (k) { return codes[k]; }).map(function (k) { return [k, T.COUNTRIES[k].name]; }))) +
      sel("nft", "Topic", S.nft, Object.keys(topics).sort().map(function (t) { return [t, t]; })) + "</div></section>" +
      '<section class="paper">' + (d.failed ? "<p>Updates could not be loaded just now. Check your internet connection and try again.</p>" :
        items.length ? '<p class="hint">' + items.length + " headline" + (items.length === 1 ? "" : "s") + ' from the last 60 days</p><ul class="news">' + items.map(newsItem).join("") + "</ul>" :
        "<p>No headlines yet for this filter. The collector runs every 48 hours; quieter countries may have fewer stories.</p>") +
      '<div class="callout">Headlines are gathered automatically and may occasionally include an item that is only loosely related. Inclusion is not an endorsement. Check the original story before you share or act on it. For policy and law, rely on official Ministry sources.</div></section>';
  };

  /* ---------- world inclusive education map ---------- */
  function loadJSON(url, cb) {
    if (!window.fetch || location.protocol === "file:") return cb(null);
    fetch(url, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(cb, function () { cb(null); });
  }
  var BUCKETS = [[0, 25, "#cfe0ff", "0–24%"], [25, 50, "#86aaf5", "25–49%"], [50, 75, "#3d7bff", "50–74%"], [75, 101, "#0d3d8c", "75–100%"]];
  var NODATA = "#e8e0c4";
  function bucket(v) { for (var i = 0; i < BUCKETS.length; i++) if (v >= BUCKETS[i][0] && v < BUCKETS[i][1]) return BUCKETS[i]; return null; }
  var LAW = { act: ["#0d3d8c", "Comprehensive disability act"], equality: ["#3d7bff", "Equality / anti-discrimination law covering disability"], none: ["#ffc914", "No comprehensive disability act identified"] };
  function codeByM49(id) { for (var k in T.M49) if (T.M49[k] === id) return k; return null; }
  function newsCounts() { var c = {}; ((S.news || {}).items || []).forEach(function (n) { c[n.country] = (c[n.country] || 0) + 1; }); return c; }
  function mapFill(id) {
    var lv = S.mapd && S.mapd.data && S.mapd.data[S.mlevel] || {}, code = codeByM49(id);
    if (S.mview === "carib" && S.mlayer === "law") { if (!code) return NODATA; return LAW[T.LAW_STATUS[code] || "none"][0]; }
    if (S.mview === "carib" && S.mlayer === "news") { if (!code) return NODATA; var n = newsCounts()[code] || 0; return n === 0 ? "#fff7d6" : n < 3 ? "#ffe27a" : n < 8 ? "#ffc914" : "#c98a00"; }
    var rec = lv[id]; var b = rec && bucket(rec.v); return b ? b[2] : NODATA;
  }
  function mapLabel(id, name) {
    var lv = S.mapd && S.mapd.data && S.mapd.data[S.mlevel] || {}, rec = lv[id], code = codeByM49(id), nm = code ? T.COUNTRIES[code].name : name;
    if (S.mview === "carib" && S.mlayer === "law") return nm + (code ? ": " + LAW[T.LAW_STATUS[code] || "none"][1] : "");
    if (S.mview === "carib" && S.mlayer === "news") return nm + (code ? ": " + (newsCounts()[code] || 0) + " headline(s) in the last 60 days" : "");
    return nm + ": " + (rec ? rec.v + "% of schools (" + rec.y + ")" : "no data reported");
  }
  function mapSVG() {
    var g = S.geo[S.mview === "carib" ? "carib" : "world"], focusable = S.mview === "carib";
    return '<svg class="worldmap" viewBox="0 0 ' + g.w + " " + g.h + '" role="group" aria-label="' + (S.mview === "carib" ? "Map of the Caribbean" : "World map") + '"><rect width="' + g.w + '" height="' + g.h + '" fill="#bfe3ee"/>' +
      g.countries.map(function (c) {
        var code = codeByM49(c.id), lab = mapLabel(c.id, c.n), active = focusable && code;
        return '<path d="' + c.d + '" fill="' + mapFill(c.id) + '" stroke="' + (code ? "#0a1f44" : "#8a8f99") + '" stroke-width="' + (code ? (S.mview === "carib" ? 1.4 : .9) : .4) + '"' + (c.id ? ' data-mid="' + E(c.id) + '"' : "") + (active ? ' tabindex="0" role="button" class="hot" aria-label="' + E(lab) + '"' : "") + (S.msel && code === S.msel ? ' data-sel="1"' : "") + "><title>" + E(lab) + "</title></path>";
      }).join("") + "</svg>";
  }
  function mapLegend() {
    if (S.mview === "carib" && S.mlayer === "law") return Object.keys(LAW).map(function (k) { return '<span class="lg"><i data-c="' + LAW[k][0] + '"></i>' + E(LAW[k][1]) + "</span>"; }).join("");
    if (S.mview === "carib" && S.mlayer === "news") return [["#fff7d6", "None"], ["#ffe27a", "1–2"], ["#ffc914", "3–7"], ["#c98a00", "8 or more"]].map(function (x) { return '<span class="lg"><i data-c="' + x[0] + '"></i>' + x[1] + " headlines</span>"; }).join("");
    return BUCKETS.map(function (b) { return '<span class="lg"><i data-c="' + b[2] + '"></i>' + b[3] + "</span>"; }).join("") + '<span class="lg"><i data-c="' + NODATA + '"></i>No data reported (not the same as zero)</span>';
  }
  function countryPanel(code) {
    if (!code) return '<p class="hint">' + (S.mview === "carib" ? "Select a CARICOM country on the map (Tab and Enter work too) to see its profile." : "Hover over a country to see its figure. Switch to the Caribbean close-up to explore CARICOM countries.") + "</p>";
    var c = T.COUNTRIES[code], id = T.M49[code], lv = S.mapd && S.mapd.data || {}, nc = newsCounts()[code] || 0;
    var LVN = (S.mapd && S.mapd.levels) || { PRIMAR: "Primary", LOWSEC: "Lower secondary", UPPSEC: "Upper secondary" };
    var sdg = ["PRIMAR", "LOWSEC", "UPPSEC"].map(function (L) { var r = (lv[L] || {})[id]; return "<li>" + E(LVN[L]) + ": " + (r ? r.v + "% (" + r.y + ")" : "no data reported") + "</li>"; }).join("");
    return "<h3>" + E(c.name) + '</h3><p><strong>Disability law:</strong> ' + E(c.disability) + "</p><p><strong>Education:</strong> " + E(c.education) + "</p><p><strong>Schools with adapted infrastructure and materials (SDG 4.a.1):</strong></p><ul>" + sdg + "</ul><p><strong>Latest updates:</strong> " + nc + ' headline(s) in the last 60 days. <a href="#/news">Read them →</a></p><div class="btnrow"><button class="btn small sun" data-action="usecountry" data-k="' + code + '">Use ' + E(c.name) + ' guidance in Tallawah</button></div>';
  }
  V.map = function () {
    if (!S.geo || S.mapd === null) {
      var pending = 2, done = function () { if (--pending === 0 && /^#\/map/.test(location.hash)) keepScroll(route); };
      if (!S.geo) loadJSON("assets/data/geo.json", function (g) { S.geo = g || { failed: true }; done(); }); else pending--;
      if (S.mapd === null) loadJSON("assets/data/map.json", function (m) { S.mapd = m || { data: {}, levels: {}, failed: true }; done(); }); else pending--;
      if (!S.news) loadNews(function () { });
      return '<section class="paper"><p>Loading the map…</p></section>';
    }
    if (S.geo.failed) return '<section class="paper"><p>The map could not be loaded just now. Check your internet connection and try again.</p></section>';
    var lv = (S.mapd.data || {})[S.mlevel] || {}, ids = Object.keys(lv), vals = ids.map(function (k) { return lv[k].v; }).sort(function (a, b) { return a - b; });
    var median = vals.length ? vals[Math.floor(vals.length / 2)] : null;
    var carib = T.COUNTRY_ORDER.map(function (k) { return { k: k, r: lv[T.M49[k]] }; });
    var withData = carib.filter(function (x) { return x.r; }).length;
    var lvlOpts = Object.keys(S.mapd.levels || { PRIMAR: "Primary", LOWSEC: "Lower secondary", UPPSEC: "Upper secondary" }).map(function (k) { return '<option value="' + k + '"' + (k === S.mlevel ? " selected" : "") + ">" + E((S.mapd.levels || {})[k] || k) + "</option>"; }).join("");
    var rows = ids.map(function (k) { return { id: k, n: lv[k].n, v: lv[k].v, y: lv[k].y, c: codeByM49(k) }; }).sort(function (a, b) { return b.v - a.v; });
    var showSDG = !(S.mview === "carib" && S.mlayer !== "sdg");
    return '<section class="paper blue"><p class="kicker">Inclusive education map</p><h2>How ready are schools for learners with disabilities?</h2><p>The world view shows the latest share of schools with <strong>adapted infrastructure and materials for students with disabilities</strong> (SDG indicator 4.a.1), as reported by countries to the UNESCO Institute for Statistics. The Caribbean close-up adds each CARICOM country\'s disability-law status and recent news activity from Tallawah. The data refreshes automatically every 48 hours.</p>' +
      '<div class="grid3"><div class="fld"><label for="mview">View</label><select id="mview" data-ui="mview"><option value="world"' + (S.mview === "world" ? " selected" : "") + '>World</option><option value="carib"' + (S.mview === "carib" ? " selected" : "") + ">Caribbean close-up</option></select></div>" +
      (S.mview === "carib" ? '<div class="fld"><label for="mlayer">Show</label><select id="mlayer" data-ui="mlayer"><option value="law"' + (S.mlayer === "law" ? " selected" : "") + '>Disability law status</option><option value="sdg"' + (S.mlayer === "sdg" ? " selected" : "") + '>Schools with adapted infrastructure (SDG 4.a.1)</option><option value="news"' + (S.mlayer === "news" ? " selected" : "") + ">News activity (last 60 days)</option></select></div>" : "") +
      (showSDG ? '<div class="fld"><label for="mlevel">Education level</label><select id="mlevel" data-ui="mlevel">' + lvlOpts + "</select></div>" : "") + "</div></section>" +
      '<section class="paper mapwrap"><div class="mapgrid"><div>' + mapSVG() + '<div class="legend" aria-label="Legend">' + mapLegend() + '</div></div><div id="mpanel" aria-live="polite">' + countryPanel(S.msel) + "</div></div>" +
      '<p class="hint">' + (S.mapd.generated ? "Data checked " + E(T.fmtDate(S.mapd.generated.slice(0, 10))) + ". " : "The first data download is on its way; the map fills in after the next automatic update. ") + "Source: " + E(S.mapd.source || "UN SDG Global Database") + ". Country boundaries from Natural Earth (via world-atlas); boundaries do not imply any judgement on legal status. Small islands may be hard to see on the world view: use the Caribbean close-up or the table.</p></section>" +
      '<div class="grid3"><div class="stat"><b>' + ids.length + "</b>countries with data (" + E((S.mapd.levels || {})[S.mlevel] || "") + ')</div><div class="stat"><b>' + (median != null ? median + "%" : "—") + '</b>median share of schools</div><div class="stat"><b>' + withData + " / 12</b>CARICOM countries reporting</div></div>" +
      '<section class="paper"><h3>Data table</h3><p>The same data as the map, for screen-reader users and for copying. CARICOM countries are highlighted.</p>' + (rows.length ? '<div class="tablewrap"><table><thead><tr><th>Country</th><th>% of schools</th><th>Year</th></tr></thead><tbody>' + rows.map(function (r) { return "<tr" + (r.c ? ' class="here"' : "") + "><td>" + E(r.c ? T.COUNTRIES[r.c].name : r.n) + "</td><td>" + r.v + "</td><td>" + r.y + "</td></tr>"; }).join("") + "</tbody></table></div>" : "<p>No figures yet for this level. They appear after the next automatic update.</p>") +
      '<div class="callout"><strong>Reading the data well.</strong> Many countries, including several in the Caribbean, have not reported this indicator; grey means no data, not no schools. Definitions of "adapted" vary, and figures describe school facilities, not the quality of inclusion. Use alongside the Research & evidence database.</div></section>';
  };

  /* ---------- research hub ---------- */
  var REPO = "https://github.com/Rj952/tallawah-caribbean-sen";
  function scopeLabel(sc) { return sc.map(function (k) { return k === "CAR" ? "Caribbean" : k === "LAC" ? "Latin America & Caribbean" : k === "INT" ? "International" : (T.COUNTRIES[k] ? T.COUNTRIES[k].name : k); }).join(" · "); }
  function cite(r) { return r.who + (r.year ? " (" + r.year + ")" : " (n.d.)") + ". " + r.title + ". " + r.url; }
  function researchFilter() {
    var q = norm(S.rq);
    return T.RESEARCH.filter(function (r) {
      if (S.rtype && r.type !== S.rtype) return false;
      if (S.rtopic && r.topics.indexOf(S.rtopic) < 0) return false;
      if (S.rscope === "mine" && r.scope.indexOf(S.country) < 0 && r.scope.indexOf("CAR") < 0) return false;
      if (S.rscope && S.rscope !== "mine" && r.scope.indexOf(S.rscope) < 0) return false;
      return !q || norm(r.title + " " + r.who + " " + r.summary + " " + r.use).indexOf(q) >= 0;
    }).sort(function (a, b) { return (b.year || 0) - (a.year || 0); });
  }
  function researchCard(r) {
    return '<article class="rcard"><p class="rmeta"><span class="badge">' + E(r.type) + '</span> <span class="badge sun">' + E(scopeLabel(r.scope)) + "</span> " + (r.year ? E(String(r.year)) : "") + "</p><h3>" + E(r.title) + '</h3><p class="hint">' + E(r.who) + "</p><p>" + E(r.summary) + "</p><p><strong>Use it:</strong> " + E(r.use) + '</p><div class="btnrow"><a class="btn small" href="' + E(r.url) + '" target="_blank" rel="noopener noreferrer">Open source ↗</a><button class="btn small ghost" data-action="cite" data-id="' + r.id + '">Copy citation</button></div></article>';
  }
  V.research = function () {
    var items = researchFilter(), c = CC();
    var sel = function (id, label, cur, opts) { return '<div class="fld"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-ui="' + id + '"><option value="">All</option>' + opts.map(function (o) { return '<option value="' + E(o[0]) + '"' + (o[0] === cur ? " selected" : "") + ">" + E(o[1]) + "</option>"; }).join("") + "</select></div>"; };
    var counts = { CAR: 0, INT: 0, nat: 0 }; T.RESEARCH.forEach(function (r) { if (r.scope.indexOf("INT") >= 0) counts.INT++; else if (r.scope.indexOf("CAR") >= 0 || r.scope.indexOf("LAC") >= 0) counts.CAR++; else counts.nat++; });
    return '<section class="paper blue"><p class="kicker">Research & evidence</p><h2>The Caribbean evidence base, in one place.</h2><p>A searchable database of ' + T.RESEARCH.length + " studies, reports, data sources, policies and practice guides on special and inclusive education: " + counts.CAR + " regional, " + counts.nat + " country-specific and " + counts.INT + " international. Every entry links to its source. Summaries are short paraphrases; read the original before citing it.</p>" +
      '<div class="grid2"><div class="fld"><label for="rq">Search</label><input id="rq" type="text" data-ui="rq" value="' + E(S.rq) + '" placeholder="e.g. autism, teachers, Trinidad, data"></div>' +
      sel("rscope", "Where", S.rscope, [["mine", c.name + " and Caribbean-wide"], ["CAR", "Caribbean-wide"], ["LAC", "Latin America & Caribbean"], ["INT", "International"]].concat(T.COUNTRY_ORDER.map(function (k) { return [k, T.COUNTRIES[k].name]; }))) +
      sel("rtype", "Type", S.rtype, T.RESEARCH_TYPES.map(function (t) { return [t, t]; })) +
      sel("rtopic", "Topic", S.rtopic, Object.keys(T.RESEARCH_TOPICS).map(function (k) { return [k, T.RESEARCH_TOPICS[k]]; })) + "</div>" +
      '<div class="btnrow"><button class="btn sun small" data-action="rcsv">Download database (CSV)</button><button class="btn ghost small" data-action="rjson">Download database (JSON)</button><a class="btn ghost small" href="' + REPO + '/issues/new/choose" target="_blank" rel="noopener noreferrer">Suggest a source ↗</a></div></section>' +
      '<p class="kicker onsea" aria-live="polite">' + items.length + " of " + T.RESEARCH.length + " entries</p>" +
      '<div class="rgrid">' + (items.length ? items.map(researchCard).join("") : '<p class="paper">Nothing matches. Clear a filter or try another word.</p>') + "</div>" +
      '<section class="paper"><h3>Research gaps the region still needs</h3><ul><li>Prevalence data: several countries have no national figures for autism, dyslexia or other needs. Researchers have said, for example, that Jamaica has no autism prevalence data because such studies are costly.</li><li>Outcome studies that follow learners with SEN after school, into work and further study.</li><li>Evaluations of interventions delivered in Caribbean classrooms, including in Creole-speaking contexts.</li><li>Studies that include the voices of disabled learners and their families.</li></ul><p>Teachers and researchers using Tallawah can help close these gaps. Plan any study with ethics approval and strong privacy protection.</p></section>';
  };
  V.international = function () {
    var byId = {}; T.RESEARCH.forEach(function (r) { byId[r.id] = r; });
    return '<section class="paper"><p class="kicker">International practice</p><h2>Connected to the global inclusion community.</h2><p class="lede">Tallawah draws on Caribbean law and research, and on the work of UNESCO, UNICEF, the World Health Organization, the World Bank and leading evidence organisations. This page shows who they are, what they offer Caribbean schools, and where their guidance shapes this tool.</p></section>' +
      '<div class="rgrid">' + T.ORGS.map(function (o) { return '<article class="rcard"><p class="rmeta"><span class="badge">' + E(o.region) + "</span></p><h3>" + E(o.name) + "</h3><p>" + E(o.what) + '</p><p class="hint"><strong>In the Caribbean:</strong> ' + E(o.caribbean) + '</p><a class="btn small" href="' + E(o.url) + '" target="_blank" rel="noopener noreferrer">Visit ↗</a></article>'; }).join("") + "</div>" +
      '<section class="paper"><h2>How Tallawah aligns with international practice</h2><div class="tablewrap"><table><thead><tr><th>In Tallawah</th><th>International practice</th><th>Sources</th></tr></thead><tbody>' +
      T.ALIGN.map(function (a) { return "<tr><td><strong>" + E(a.feature) + "</strong></td><td>" + E(a.source) + "</td><td>" + a.refs.map(function (id) { var r = byId[id]; return r ? '<a href="' + E(r.url) + '" target="_blank" rel="noopener noreferrer">' + E(r.title) + "</a>" : ""; }).join("<br>") + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section class="paper blue"><h2>Global commitments every Caribbean school can point to</h2>' + list(T.REGIONAL.map(function (x) { return x.name + ": " + x.note; })) + '<p><a href="#/research">Search the full Research & evidence database →</a></p></section>';
  };

  /* ---------- vault views ---------- */
  V.records = function () {
    if (!cryptoOK()) return '<section class="paper callout red"><h2>Secure storage is not available here</h2><p>This browser cannot encrypt data in this context. Open Tallawah from its https web address, or in a current version of Chrome, Edge, Firefox or Safari. The guidance sections still work.</p></section>';
    if (!S.key) {
      var has = !!getEnv();
      return '<section class="paper"><p class="kicker">My records</p><h2>' + (has ? "Unlock your records" : "Create your secure record vault") + "</h2>" +
        (has ? "<p>Your records on this device are encrypted. Enter your passphrase.</p>" : "<p>Choose a passphrase of at least 12 characters, for example four unrelated words. It encrypts every record on this device. <strong>There is no reset: if you forget it, the records cannot be recovered.</strong> Download encrypted backups regularly.</p>") +
        '<form id="vaultform" autocomplete="off"><label for="pp">Passphrase</label><input id="pp" type="password" required minlength="' + (has ? 1 : 12) + '" autocomplete="' + (has ? "current-password" : "new-password") + '">' +
        (has ? "" : '<label for="pp2">Repeat passphrase</label><input id="pp2" type="password" required minlength="12" autocomplete="new-password">') +
        '<div class="btnrow"><button class="btn" type="submit">' + (has ? "Unlock" : "Create vault") + "</button></div></form>" +
        (has ? '<details><summary>Forgotten passphrase or new device?</summary><p>Records cannot be recovered without the passphrase. You can restore an encrypted backup (you will need that backup\'s passphrase), or erase this device\'s vault and start again.</p><div class="btnrow"><button class="btn ghost" data-action="import">Restore a backup</button><button class="btn danger" data-action="wipe">Erase vault on this device</button></div></details>' : '<div class="btnrow"><button class="btn ghost" data-action="import">Restore a backup instead</button></div>') +
        '<input type="file" id="importfile" accept=".json,application/json" hidden></section>';
    }
    var rs = S.data.records.slice().sort(function (a, b) { return a.updated < b.updated ? 1 : -1; });
    var dash = dashboard();
    return '<section class="paper"><p class="kicker">My records · unlocked</p><h2>Learners</h2><div class="btnrow"><button class="btn" data-action="newrec">New learner plan</button><button class="btn sun" data-action="backup">Download encrypted backup</button><button class="btn ghost" data-action="import">Restore / merge backup</button></div>' +
      (rs.length ? rs.map(function (r) {
        var a = T.auditPlan(r), c = T.coordSummary(r.coord);
        return '<div class="rec"><div><h3>' + E(displayName(r)) + '</h3><span class="hint">' + E((r.student || {}).grade || "") + " · " + E(r.student.planType || "") + " · updated " + E(T.fmtDate(r.updated)) + '</span><br><span class="badge ' + (a.score >= 85 ? "ok" : a.score >= 65 ? "sun" : "no") + '">Plan quality ' + a.score + "%</span>" +
          (c.waiting ? '<span class="badge sun">' + c.waiting + " waiting</span>" : "") + (c.overdue.length ? '<span class="badge no">' + c.overdue.length + " overdue</span>" : "") +
          '</div><div class="btnrow"><a class="btn small" href="#/plan/' + r.id + '/1">Plan</a><a class="btn small sun" href="#/coord/' + r.id + '">Services</a><a class="btn small ghost" href="#/doc/' + r.id + '">View / print</a><a class="btn small ghost" href="#/summary/' + r.id + '">Family summary</a><button class="btn small ghost" data-action="transfer" data-id="' + r.id + '">Transfer file</button><button class="btn small danger" data-action="delrec" data-id="' + r.id + '">Delete</button></div></div>';
      }).join("") : "<p>No learners yet. Start a new plan.</p>") + '<input type="file" id="importfile" accept=".json,application/json" hidden></section>' + dash +
      '<section class="paper"><h3>Erase everything on this device</h3><p>Removes the encrypted vault from this browser. Download a backup first if you need it.</p><button class="btn danger" data-action="wipe">Erase vault</button></section>';
  };
  function dashboard() {
    var over = [], waits = [], reviews = [];
    S.data.records.forEach(function (r) {
      var n = displayName(r);
      T.coordSummary(r.coord).overdue.forEach(function (c) { over.push({ n: n, id: r.id, t: (c.summary || c.decisions || c.type || "Follow-up"), d: c.followUp }); });
      (r.coord.services || []).forEach(function (s) { if (s.status === "Referred" || s.status === "Waitlisted") waits.push({ n: n, id: r.id, s: s.name, a: s.agency, days: T.daysBetween(s.referredOn) }); });
      ["termly", "annual"].forEach(function (k) { var d = r.review && r.review[k]; if (d) { var g = T.daysBetween(T.today(), d); if (g !== null && g <= 30) reviews.push({ n: n, id: r.id, k: k, d: d, g: g }); } });
    });
    waits.sort(function (a, b) { return (b.days || 0) - (a.days || 0); });
    return '<section class="paper blue"><p class="kicker">Coordination dashboard</p><h2>What needs attention</h2><div class="grid3"><div class="stat"><b>' + over.length + '</b>overdue follow-ups</div><div class="stat"><b>' + waits.length + '</b>services waiting</div><div class="stat"><b>' + reviews.length + "</b>reviews due within 30 days</div></div>" +
      (over.length ? "<h3>Overdue follow-ups</h3><ul>" + over.map(function (o) { return '<li><a href="#/coord/' + o.id + '">' + E(o.n) + "</a>: " + E(o.t) + " (due " + E(T.fmtDate(o.d)) + ")</li>"; }).join("") + "</ul>" : "") +
      (waits.length ? "<h3>Waiting for services</h3><ul>" + waits.map(function (w) { return '<li><a href="#/coord/' + w.id + '">' + E(w.n) + "</a>: " + E(w.s) + (w.a ? " (" + E(w.a) + ")" : "") + (w.days != null ? " · <strong>" + w.days + " days</strong> since referral" : "") + "</li>"; }).join("") + "</ul>" : "") +
      (reviews.length ? "<h3>Reviews due</h3><ul>" + reviews.map(function (v) { return '<li><a href="#/plan/' + v.id + '/8">' + E(v.n) + "</a>: " + v.k + " review " + (v.g < 0 ? "overdue since " : "on ") + E(T.fmtDate(v.d)) + "</li>"; }).join("") + "</ul>" : "") + "</section>";
  }

  /* ---------- IEP builder ---------- */
  var STEPS = ["Learner", "Team & consent", "Voice & strengths", "Present levels", "Needs & goals", "Provision", "Home–school", "Review & audit"];
  V.plan = function (id, step) {
    var r = rec(id); if (!r) return '<p class="paper">Record not found or locked. <a href="#/records">Go to records</a>.</p>';
    step = Math.min(Math.max(parseInt(step, 10) || 1, 1), 8);
    var path = '<ol class="path" aria-label="Plan steps">' + STEPS.map(function (s, i) { var n = i + 1; return '<li><button data-action="step" data-n="' + n + '"' + (n === step ? ' aria-current="step"' : "") + (n < step ? ' class="done"' : "") + '><span class="stone">' + n + "</span>" + E(s) + "</button></li>"; }).join("") + "</ol>";
    var body = STEP_VIEWS[step](r);
    var nav = '<div class="btnrow">' + (step > 1 ? '<button class="btn ghost" data-action="step" data-n="' + (step - 1) + '">← Back</button>' : "") + (step < 8 ? '<button class="btn" data-action="step" data-n="' + (step + 1) + '">Next: ' + E(STEPS[step]) + " →</button>" : "") + '<a class="btn sun" href="#/doc/' + r.id + '">View / print plan</a></div>';
    return '<p class="kicker onsea">Plan for ' + E(displayName(r)) + "</p>" + path + '<section class="paper" data-rec="' + r.id + '"><h2>' + step + ". " + E(STEPS[step - 1]) + "</h2>" + body + nav + "</section>";
  };
  var STEP_VIEWS = {};
  STEP_VIEWS[1] = function (r) {
    return '<div class="callout">Collect only what the plan needs (' + E(CC(r).dataShort) + '). Initials or a first name are enough on a shared device.</div><div class="grid2">' +
      field("Learner's name or initials", "student.name", r) + field("Preferred name", "student.preferred", r) + field("Date of birth", "student.dob", r, { type: "date", rerender: false }) +
      field("Grade / class", "student.grade", r, { hint: "e.g. Grade 4, Grade 9", list: "grades" }) + field("School", "student.school", r) + field("Class teacher", "student.teacher", r) +
      '<label for="f_student_country">Country</label><select id="f_student_country" data-bind="student.country" data-rerender="1">' + countryOptions(r.student.country || S.country) + "</select>" +
      field("Home language(s)", "student.language", r, { hint: "e.g. " + CC(r).languages }) +
      field("Type of plan", "student.planType", r, { type: "select", options: ["Individual Education Plan (IEP)", "Individual Learning Support Plan", "SEN Support plan", "Behaviour support plan", "Health care and learning plan", "Transition plan"] }) +
      field("Plan start date", "student.started", r, { type: "date" }) +
      field("Why is a plan being written now?", "student.reason", r, { type: "select", options: ["Concerns raised by teacher", "Concerns raised by parent / carer", "Following a psycho-educational or medical assessment", "Transfer from another school", "Transition (e.g. primary to secondary school)", "Scheduled review"] }) +
      "</div>" + field("Existing assessments and reports (titles, dates, who did them)", "student.assessments", r, { type: "textarea", hint: "e.g. psycho-educational report (who, when); national diagnostic test; audiology report" }) +
      '<datalist id="grades">' + ["Early childhood", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12", "Grade 13"].map(function (g) { return '<option value="' + g + '">'; }).join("") + "</datalist>";
  };
  STEP_VIEWS[2] = function (r) {
    var roles = ["Parent / carer", "Guardian (legal responsibility)", "Grandparent / family carer", "Class teacher", "Special education / resource teacher", "SEN coordinator", "Principal / vice principal", "Guidance counsellor", "Psychologist", "Speech-language pathologist", "Occupational therapist", "Physiotherapist", "Doctor / nurse", "Social worker / CPFSA officer", "Shadow / teaching assistant", "Learner (self)", "Other"];
    return "<p>Plans are written by a team. Parents and carers are equal partners; the learner should take part as far as possible.</p>" +
      r.team.map(function (t, i) { return '<fieldset><legend>Member ' + (i + 1) + '</legend><div class="grid2">' + field("Name", "team." + i + ".name", r) + field("Role", "team." + i + ".role", r, { type: "select", options: roles }) + field("Contact (optional)", "team." + i + ".contact", r) + "</div>" + '<button class="btn small danger" data-action="del" data-list="team" data-i="' + i + '">Remove</button></fieldset>'; }).join("") +
      '<button class="btn small" data-action="add" data-list="team">Add team member</button>' +
      "<h3>Participation and consent</h3>" + field("The parent / carer took part in writing this plan", "consent.participated", r, { type: "check" }) +
      field("The parent / carer agrees to this plan", "consent.plan", r, { type: "check" }) +
      field("The parent / carer agrees that information may be shared with the services named in this plan", "consent.share", r, { type: "check", hint: "Required before referrals. Safeguarding reports do not need consent." }) +
      '<div class="grid2">' + field("Date consent given", "consent.date", r, { type: "date" }) + field("Person with parental responsibility", "consent.who", r) + "</div>" +
      field("Notes on consent (e.g. read aloud to carer; consent by phone, confirmed in writing on…)", "consent.notes", r, { type: "textarea", rows: 3 });
  };
  STEP_VIEWS[3] = function (r) {
    return '<div class="callout">Start with the person, not the problem. Write the learner\'s words as they said them, in English or Creole.</div>' +
      field("The learner's views: what they like, what is hard, what helps, what they hope for", "voice.child", r, { type: "textarea", hint: "Use the 'All about me' template in Partnership." }) +
      field("Parent / carer views, priorities and hopes", "voice.parent", r, { type: "textarea" }) +
      field("Strengths (separate with commas)", "voice.strengths", r, { type: "textarea", rows: 3, hint: "Academic, creative, social, sporting, practical, character" }) +
      field("Interests", "voice.interests", r, { type: "textarea", rows: 2 }) +
      field("Aspirations (one year and long term)", "voice.aspirations", r, { type: "textarea", rows: 3 });
  };
  STEP_VIEWS[4] = function (r) {
    var L = [["reading", "Reading and literacy"], ["writing", "Writing and spelling"], ["maths", "Mathematics"], ["communication", "Speech, language and communication"], ["social", "Social, emotional and behaviour"], ["physical", "Physical, sensory and health"], ["functional", "Independence and daily living"]];
    return "<p>Write what you have observed and measured. Then press <strong>Analyse notes</strong>: Tallawah scans for indicators, numbers, grade gaps, strengths and safeguarding words. It is keyword matching, not AI, and you decide what to keep.</p>" +
      field("Teacher observations and evidence", "present.notes", r, { type: "textarea", rows: 8, hint: "e.g. 'Reads at grade 2 level, 34 words correct per minute. Guesses words from the first letter. Strong in art and enjoys cricket. Gets up from seat often.'" }) +
      '<div class="btnrow"><button class="btn sun" data-action="analyse">Analyse notes</button></div><div id="analysis" aria-live="polite">' + (S.lastAnalysis && S.lastAnalysis.id === r.id ? S.lastAnalysis.html : "") + "</div>" +
      "<h3>Functional profile</h3><p>Describe what the learner finds difficult in everyday terms, using the domains of the UNICEF / Washington Group Child Functioning Module. This describes function; it is not a screening test or a diagnosis.</p>" +
      '<div class="grid2">' + T.FUNCTION_DOMAINS.map(function (d) { return field(d[1], "present.function." + d[0], r, { type: "select", options: T.FUNCTION_LEVELS }); }).join("") + "</div>" +
      "<h3>Present levels by area</h3><p>Describe current performance with data where possible. Leave blank any area that is not a concern.</p>" +
      L.map(function (x) { return field(x[1], "present.levels." + x[0], r, { type: "textarea", rows: 3 }); }).join("");
  };
  function analysisHTML(r, a) {
    var h = "";
    if (a.safeguarding.length) h += '<div class="callout red"><strong>Safeguarding words found: ' + E(a.safeguarding.join(", ")) + ".</strong> This may mean nothing, or it may mean a child is at risk. Do not investigate yourself. Tell your designated safeguarding lead today and, if you suspect harm, report to <strong>" + E(lineText(CC(r))) + "</strong>.</div>";
    if (a.cautions.length) h += '<div class="callout"><strong>Check before you conclude</strong>' + list(a.cautions) + "</div>";
    if (a.needs.length) h += "<h3>Possible areas to explore</h3><p>Based on " + a.wordCount + " words. Tick to add the area to the plan.</p><div class=\"found\">" + a.needs.map(function (n) {
      var on = r.needs.indexOf(n.id) >= 0;
      return '<div class="item"><label class="check"><input type="checkbox" data-action="toggleneed" data-id="' + n.id + '"' + (on ? " checked" : "") + "> <span><strong>" + E(n.name) + '</strong><span class="badge ' + n.confidence + '">' + n.confidence + " match</span><br><span class=\"hint\">Matched: " + E(n.hits.join(", ")) + '</span></span></label><a href="#/need/' + n.id + '">Read guidance</a></div>';
    }).join("") + "</div>";
    else h += "<p>No indicators matched. Add more detail, or choose areas yourself in step 5.</p>";
    if (a.gaps.length) h += "<h3>Attainment gaps found</h3><ul>" + a.gaps.map(function (g) { return "<li>" + E(g.subject) + ": working at " + (g.unit ? "age " : "grade ") + g.working + (g.current != null ? " against " + (g.unit ? "age " : "grade ") + g.current + " — gap of <strong>" + g.gap + (g.unit ? " years" : " grade level(s)") + "</strong>" : " (add the learner's grade or date of birth to calculate the gap)") + "</li>"; }).join("") + "</ul>";
    if (a.numbers.length) h += "<h3>Possible baselines</h3><p>" + a.numbers.map(function (n) { return '<span class="badge sun">' + E(n.text) + "</span>"; }).join(" ") + "</p>";
    if (a.strengths.length) h += '<h3>Strengths mentioned</h3><p>' + a.strengths.map(function (s) { return E(s); }).join("; ") + '</p><button class="btn small" data-action="addstrengths">Add these to strengths</button>';
    return h;
  }
  STEP_VIEWS[5] = function (r) {
    var areas = Object.keys(T.AREAS);
    var needsHTML = areas.map(function (a) {
      return "<fieldset><legend>" + E(T.AREAS[a].name) + '</legend><div class="pillbox">' + T.NEEDS.filter(function (n) { return n.area === a; }).map(function (n) {
        return '<label><input type="checkbox" data-action="toggleneed" data-id="' + n.id + '"' + (r.needs.indexOf(n.id) >= 0 ? " checked" : "") + "> " + E(n.name) + "</label>";
      }).join("") + "</div></fieldset>";
    }).join("");
    var suggested = [];
    r.needs.forEach(function (id) { var n = needById(id); if (n) n.goalDomains.forEach(function (d) { if (suggested.indexOf(d) < 0) suggested.push(d); }); });
    var others = Object.keys(T.GOAL_DOMAINS).filter(function (d) { return suggested.indexOf(d) < 0; });
    var C = S.composer; if (C.rid !== r.id) { S.composer = C = { rid: r.id, domain: suggested[0] || "decoding", date: r.review.annual || T.addMonths(T.today(), 12) }; }
    var dom = T.GOAL_DOMAINS[C.domain] || T.GOAL_DOMAINS.decoding;
    var domOpts = (suggested.length ? '<optgroup label="Suggested from selected needs">' + suggested.map(function (d) { return '<option value="' + d + '"' + (d === C.domain ? " selected" : "") + ">" + E(T.GOAL_DOMAINS[d].name) + "</option>"; }).join("") + "</optgroup>" : "") +
      '<optgroup label="All goal areas">' + others.map(function (d) { return '<option value="' + d + '"' + (d === C.domain ? " selected" : "") + ">" + E(T.GOAL_DOMAINS[d].name) + "</option>"; }).join("") + "</optgroup>";
    var preview = T.composeGoal({ date: C.date, condition: C.condition, skill: C.skill, criterion: C.criterion, measure: C.measure }, (r.student.preferred || r.student.name || "").split(" ")[0]);
    return "<h3>Areas of need</h3><p>Select every area that applies. These drive the suggestions in this step and the next.</p>" + needsHTML +
      '<h3>Compose a SMART goal</h3><div class="goalcard"><div class="grid2"><div><label for="c_domain">Goal area</label><select id="c_domain" data-comp="domain">' + domOpts + '</select></div>' +
      '<div><label for="c_skillpick">Start from a skill</label><select id="c_skillpick" data-comp="skillpick"><option value="">Choose a skill or write your own…</option>' + dom.skills.map(function (s, i) { return '<option value="' + i + '">' + E(s.s) + "</option>"; }).join("") + "</select></div></div>" +
      '<label for="c_skill">Observable skill <span class="hint">Starts with a verb you can see or count. "' + E((r.student.preferred || "Kemar")) + ' will …"</span></label><input id="c_skill" type="text" data-comp="skill" value="' + E(C.skill || "") + '">' +
      '<div class="grid2"><div><label for="c_cond">Condition <span class="hint">When / given what support?</span></label><input id="c_cond" type="text" data-comp="condition" list="conds" value="' + E(C.condition || "") + '"></div>' +
      '<div><label for="c_crit">Criterion <span class="hint">How well or how often (needs a number)</span></label><input id="c_crit" type="text" data-comp="criterion" value="' + E(C.criterion || "") + '"></div>' +
      '<div><label for="c_meas">Measure</label><input id="c_meas" type="text" data-comp="measure" value="' + E(C.measure || "") + '"></div>' +
      '<div><label for="c_base">Baseline (where the learner is now)</label><input id="c_base" type="text" data-comp="baseline" value="' + E(C.baseline || "") + '"></div>' +
      '<div><label for="c_date">Target date</label><input id="c_date" type="date" data-comp="date" value="' + E(C.date || "") + '"></div></div>' +
      '<p class="statement" id="c_preview" aria-live="polite">' + E(preview) + '</p><div class="btnrow"><button class="btn" data-action="addgoal">Add goal to plan</button></div></div>' +
      '<datalist id="conds">' + ["given a passage at the current instructional level", "given a visual checklist", "with no more than one adult prompt", "during independent work time", "during break and lunch", "using concrete materials", "given access to text-to-speech", "in a small group of up to 5 learners", "across classroom, playground and home"].map(function (c) { return '<option value="' + E(c) + '">'; }).join("") + "</datalist>" +
      "<h3>Goals in this plan (" + r.goals.length + ")</h3>" + (r.goals.length ? r.goals.map(function (g, i) { return goalCard(r, g, i); }).join("") : "<p>No goals yet. Aim for two to five well-chosen goals.</p>");
  };
  function goalCard(r, g, i) {
    var issues = T.checkGoal(g);
    return '<div class="goalcard" id="goal_' + i + '"><strong>Goal ' + (i + 1) + " · " + E((T.GOAL_DOMAINS[g.domain] || {}).name || "") + '</strong> <span class="badge sun" data-pstatus="' + i + '">' + E(T.progress(g).status) + "</span>" + '<p class="statement" data-statement="' + i + '">' + E(T.composeGoal(g, (r.student.preferred || r.student.name || "").split(" ")[0])) + "</p>" +
      '<ul class="issues" data-issues="' + i + '">' + issues.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      "<details><summary>Edit this goal and add short-term objectives</summary>" +
      '<div class="grid2">' + field("Skill", "goals." + i + ".skill", r, { goal: i }) + field("Condition", "goals." + i + ".condition", r, { goal: i }) + field("Criterion", "goals." + i + ".criterion", r, { goal: i }) + field("Measure", "goals." + i + ".measure", r, { goal: i }) + field("Baseline", "goals." + i + ".baseline", r, { goal: i }) + field("Target date", "goals." + i + ".date", r, { type: "date", goal: i }) + "</div>" +
      field("Short-term objectives / benchmarks (one per line)", "goals." + i + ".objectives", r, { type: "textarea", rows: 3, hint: "Steps toward the goal, e.g. by end of Term 1 …" }) +
      field("Progress notes", "goals." + i + ".progress", r, { type: "textarea", rows: 3 }) +
      field("Status", "goals." + i + ".status", r, { type: "select", options: ["Not started", "Emerging", "Progressing", "Achieved", "Discontinued"] }) +
      progressHTML(r, g, i) + '</details><div class="btnrow"><button class="btn small danger" data-action="del" data-list="goals" data-i="' + i + '">Remove goal</button></div></div>';
  }
  function progressHTML(r, g, i) {
    var d = g.data || [];
    return '<fieldset><legend>Progress monitoring</legend><p class="hint">Record a number each time you check (for example words correct per minute, or a score out of 10). The dashed aim line runs from the baseline to the target by the target date; points below it mean the teaching needs reviewing.</p><div class="grid3">' +
      field("Baseline number", "goals." + i + ".baseNum", r, { type: "number", goal: i }) + field("Baseline date", "goals." + i + ".baseDate", r, { type: "date", goal: i }) + field("Target number", "goals." + i + ".targetNum", r, { type: "number", goal: i }) + "</div>" +
      d.map(function (x, j) { return '<div class="grid3">' + field("Check date", "goals." + i + ".data." + j + ".date", r, { type: "date", goal: i }) + field("Result", "goals." + i + ".data." + j + ".value", r, { type: "number", goal: i }) + '<div><button class="btn small danger dataremove" data-action="del" data-list="goals.' + i + '.data" data-i="' + j + '">Remove check</button></div></div>'; }).join("") +
      '<button class="btn small" data-action="add" data-list="goals.' + i + '.data">Add a progress check</button><div class="chart" data-chart="' + i + '" role="img" aria-label="Progress chart for goal ' + (i + 1) + '"></div></fieldset>';
  }
  function drawCharts() {
    var r = curRec(); if (!r) return;
    $$("[data-chart]").forEach(function (el) {
      var g = r.goals[+el.getAttribute("data-chart")]; if (!g) return;
      var pr = T.progress(g), pts = pr.points;
      if (!pts.length) { el.innerHTML = '<p class="hint">Add progress checks to see the chart.</p>'; return; }
      var W = 620, H = 200, L = 44, R = 16, TP = 14, B = 34;
      var dates = pts.map(function (p) { return p.date; }), vals = pts.map(function (p) { return p.value; });
      if (pr.aim) { dates.push(pr.aim.start, pr.aim.end); vals.push(pr.aim.from, pr.aim.to); }
      dates.sort(); var d0 = dates[0], span = Math.max(1, T.daysBetween(d0, dates[dates.length - 1]));
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals); if (lo === hi) { lo -= 1; hi += 1; } var pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
      var x = function (d) { return L + (W - L - R) * T.daysBetween(d0, d) / span; }, y = function (v) { return TP + (H - TP - B) * (1 - (v - lo) / (hi - lo)); };
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fffdf2"/>' +
        '<line x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '" stroke="#0a1f44"/><line x1="' + L + '" y1="' + TP + '" x2="' + L + '" y2="' + (H - B) + '" stroke="#0a1f44"/>' +
        '<text x="' + (L - 6) + '" y="' + (TP + 10) + '" text-anchor="end" font-size="12" fill="#0a1f44">' + E(hi.toFixed(0)) + '</text><text x="' + (L - 6) + '" y="' + (H - B) + '" text-anchor="end" font-size="12" fill="#0a1f44">' + E(lo.toFixed(0)) + "</text>" +
        '<text x="' + L + '" y="' + (H - 10) + '" font-size="12" fill="#0a1f44">' + E(T.fmtDate(d0)) + '</text><text x="' + (W - R) + '" y="' + (H - 10) + '" text-anchor="end" font-size="12" fill="#0a1f44">' + E(T.fmtDate(dates[dates.length - 1])) + "</text>";
      if (pr.aim) svg += '<line x1="' + x(pr.aim.start) + '" y1="' + y(pr.aim.from) + '" x2="' + x(pr.aim.end) + '" y2="' + y(pr.aim.to) + '" stroke="#c98a00" stroke-width="3" stroke-dasharray="8 6"/>';
      svg += '<polyline fill="none" stroke="#1f5eff" stroke-width="3" points="' + pts.map(function (p) { return x(p.date).toFixed(1) + "," + y(p.value).toFixed(1); }).join(" ") + '"/>' +
        pts.map(function (p) { return '<circle cx="' + x(p.date).toFixed(1) + '" cy="' + y(p.value).toFixed(1) + '" r="6" fill="#ffc914" stroke="#0a1f44" stroke-width="2"><title>' + E(T.fmtDate(p.date) + ": " + p.value) + "</title></circle>"; }).join("") + "</svg>";
      el.innerHTML = svg + '<p class="hint">' + E(pr.status) + (pr.aim ? " · expected about " + pr.aim.expected + " by the last check" : " · add baseline and target numbers to draw the aim line") + "</p>";
    });
  }

  STEP_VIEWS[6] = function (r) {
    var picked = r.needs.map(needById).filter(Boolean);
    var hasStr = function (t) { return r.strategies.some(function (s) { return s.text === t; }); };
    var strat = picked.length ? picked.map(function (n) {
      return "<fieldset><legend>" + E(n.name) + "</legend>" + [["Tier 1", n.tier1], ["Tier 2", n.tier2], ["Tier 3", n.tier3]].map(function (t) {
        return "<p><strong>" + t[0] + "</strong></p>" + t[1].map(function (s) { return '<label class="check"><input type="checkbox" data-action="strategy" data-tier="' + t[0] + '" data-text="' + E(s) + '"' + (hasStr(s) ? " checked" : "") + "> <span>" + E(s) + "</span></label>"; }).join("");
      }).join("") + "</fieldset>";
    }).join("") : '<p class="callout">Select areas of need in step 5 to see suggested strategies.</p>';
    var acc = function (kind) {
      var all = []; picked.forEach(function (n) { n.accommodations[kind].forEach(function (a) { if (all.indexOf(a) < 0) all.push(a); }); });
      r.accommodations[kind].forEach(function (a) { if (all.indexOf(a) < 0) all.push(a); });
      return '<div class="pillbox">' + all.map(function (a) { return '<label><input type="checkbox" data-action="acc" data-kind="' + kind + '" data-text="' + E(a) + '"' + (r.accommodations[kind].indexOf(a) >= 0 ? " checked" : "") + "> " + E(a) + "</label>"; }).join("") + "</div>" +
        '<label for="add_' + kind + '">Add your own</label><div class="btnrow"><input id="add_' + kind + '" type="text"><button class="btn small" data-action="accadd" data-kind="' + kind + '">Add</button></div>';
    };
    return "<h3>Strategies and interventions</h3><p>Tick what the team will actually do. Each choice is recorded with its tier.</p>" + strat +
      '<label for="customstrat">Add another strategy</label><div class="btnrow"><input id="customstrat" type="text"><button class="btn small" data-action="stratadd">Add</button></div>' +
      (r.strategies.length ? "<h4>Chosen (" + r.strategies.length + ")</h4>" + r.strategies.map(function (s, i) { return '<fieldset><legend>' + E(s.tier || "Strategy") + "</legend><p>" + E(s.text) + '</p><div class="grid2">' + field("Who delivers it", "strategies." + i + ".who", r) + field("How often / how long", "strategies." + i + ".freq", r) + '</div><button class="btn small danger" data-action="del" data-list="strategies" data-i="' + i + '">Remove</button></fieldset>'; }).join("") : "") +
      "<h3>Classroom accommodations</h3>" + acc("classroom") + "<h3>Assessment and examination accommodations</h3>" + acc("assessment") +
      '<div class="callout">' + E(CC(r).exams) + ' Note the deadline in the Services tracker.</div>' +
      "<h3>Related services (specified and quantified)</h3>" + r.services.map(function (s, i) {
        return '<fieldset><legend>Service ' + (i + 1) + '</legend><div class="grid2">' + field("Service", "services." + i + ".service", r, { list: "svclist" }) + field("Provider / agency", "services." + i + ".provider", r) + field("Frequency", "services." + i + ".freq", r, { hint: "e.g. 2 × 30 minutes a week" }) + field("Location", "services." + i + ".location", r) + field("Start date", "services." + i + ".start", r, { type: "date" }) + field("End / review date", "services." + i + ".end", r, { type: "date" }) + '</div><button class="btn small danger" data-action="del" data-list="services" data-i="' + i + '">Remove</button></fieldset>';
      }).join("") + '<button class="btn small" data-action="add" data-list="services">Add a service</button>' +
      '<datalist id="svclist">' + ["Speech-language therapy", "Occupational therapy", "Physiotherapy", "Psycho-educational assessment", "Counselling", "Resource room / special education teacher", "Shadow / teaching assistant", "Audiology", "Eye examination", "Orientation and mobility", "JSL interpreter", "Braille instruction", "Social work", "Paediatric review"].map(function (x) { return '<option value="' + x + '">'; }).join("") + "</datalist>" +
      "<h3>Inclusion and least restrictive environment</h3>" + '<div class="grid2">' + field("Main setting", "inclusion.setting", r, { type: "select", options: ["Regular class with in-class support", "Regular class with part-time withdrawal / resource room", "Special unit in a mainstream school", "Special school", "Home or hospital teaching"] }) + field("Approximate % of the school day with peers", "inclusion.percent", r, { type: "number" }) + "</div>" +
      field("Statement: how the learner will learn alongside peers, and why any time apart is necessary", "inclusion.statement", r, { type: "textarea", rows: 4 }) + '<button class="btn small sun" data-action="suggestlre">Suggest a statement</button>';
  };
  STEP_VIEWS[7] = function (r) {
    return '<p>Agree how home and school will work together. See <a href="#/partnership">Partnership</a> for templates and the meeting toolkit.</p><div class="grid2">' +
      field("Main contact at school", "home.schoolContact", r) + field("Main contact at home", "home.homeContact", r) +
      field("Preferred channel", "home.channel", r, { type: "select", options: ["Phone call", "WhatsApp message / voice note (no confidential details)", "Home–school communication book", "Email", "Face-to-face meeting", "Letter"] }) +
      field("How often", "home.frequency", r, { type: "select", options: ["Daily", "Weekly", "Fortnightly", "Monthly", "At each review and when needed"] }) + "</div>" +
      field("Family priorities for this plan", "home.priorities", r, { type: "textarea", rows: 3 }) +
      field("Home activities linked to the goals", "home.activities", r, { type: "textarea", rows: 5 }) + '<button class="btn small sun" data-action="suggesthome">Suggest home activities from the needs</button>' +
      field("What the school will share with home (and how)", "home.schoolShares", r, { type: "textarea", rows: 3 }) +
      field("Support the family has asked for (e.g. parenting group, transport help, referral)", "home.supportAsked", r, { type: "textarea", rows: 3 });
  };
  STEP_VIEWS[8] = function (r) {
    var age = T.ageFromDob(r.student.dob), a = T.auditPlan(r);
    var groups = {}; a.checks.forEach(function (c) { (groups[c.group] = groups[c.group] || []).push(c); });
    return '<div class="grid2">' + field("Termly review date", "review.termly", r, { type: "date", rerender: true }) + field("Annual review date", "review.annual", r, { type: "date", rerender: true }) + "</div>" +
      field("How progress will be reported to parents", "review.reporting", r, { type: "select", rerender: true, options: ["Written progress note each term and a meeting", "Termly report card with a goal-progress page", "Monthly phone or WhatsApp update plus termly meeting", "Weekly home–school book plus termly meeting"] }) +
      "<h3>Transition</h3><p>" + (age !== null && age >= 14 ? "<strong>This learner is " + age + ".</strong> Plan for life after school: further study, technical and vocational training (CVQ), work, independent living and travel." : "Note any upcoming change: new teacher, primary to secondary school, moving school or island, or leaving school.") + "</p>" +
      field("Transition plan", "transition", r, { type: "textarea", rows: 4, rerender: true }) +
      '<h3>Plan quality audit</h3><div class="grid2"><div><p class="score">' + a.score + '%</p><p><strong>' + a.band + '</strong> against Jamaican, UK and US expectations.</p><div class="meter" aria-hidden="true"><span data-w="' + a.score + '"></span></div></div><div><p>The audit checks structure, not quality of judgement. A full score does not mean the plan is right for the child; only the team can decide that.</p></div></div>' +
      Object.keys(groups).map(function (g) { return "<h4>" + E(g) + '</h4><ul class="audit">' + groups[g].map(function (c) { return '<li class="' + (c.ok ? "ok" : "no") + '">' + E(c.text) + ' <span class="hint">' + E(c.std) + "</span></li>"; }).join("") + "</ul>"; }).join("") +
      '<div class="btnrow"><a class="btn" href="#/coord/' + r.id + '">Go to services coordination</a></div>';
  };

  /* ---------- coordination ---------- */
  var STATUSES = ["Referred", "Waitlisted", "Active", "Paused", "Completed", "Declined"];
  V.coord = function (id) {
    var r = rec(id); if (!r) return '<p class="paper">Record not found or locked. <a href="#/records">Go to records</a>.</p>';
    var c = r.coord, s = T.coordSummary(c), tab = S.coordTab;
    var tabs = [["services", "Services & referrals"], ["contacts", "Contact log"], ["meetings", "Meetings"], ["docs", "Documents"], ["timeline", "Timeline"]];
    var body = "";
    if (tab === "services") body = "<p>Track every referral from request to completion. Waiting time is counted from the referral date.</p>" + c.services.map(function (x, i) {
      var wait = (x.status === "Referred" || x.status === "Waitlisted") ? T.daysBetween(x.referredOn) : null;
      return '<fieldset><legend>' + E(x.name || "Service " + (i + 1)) + ' <span class="status ' + E(x.status) + '">' + E(x.status || "") + "</span>" + (wait != null ? ' <span class="badge sun">' + wait + " days waiting</span>" : "") + '</legend><div class="grid2">' +
        field("Service", "coord.services." + i + ".name", r, { list: "svclist2" }) + field("Agency / provider", "coord.services." + i + ".agency", r, { list: "agencies" }) + field("Contact person", "coord.services." + i + ".contact", r) + field("Frequency", "coord.services." + i + ".freq", r) +
        field("Status", "coord.services." + i + ".status", r, { type: "select", options: STATUSES, rerender: true }) + field("Referred on", "coord.services." + i + ".referredOn", r, { type: "date", rerender: true }) + field("Started on", "coord.services." + i + ".startedOn", r, { type: "date" }) + field("Ended on", "coord.services." + i + ".endedOn", r, { type: "date" }) + "</div>" +
        field("Notes (outcome, reason for delay, next step)", "coord.services." + i + ".notes", r, { type: "textarea", rows: 2 }) + '<button class="btn small danger" data-action="del" data-list="coord.services" data-i="' + i + '">Remove</button></fieldset>';
    }).join("") + '<div class="btnrow"><button class="btn small" data-action="add" data-list="coord.services">Add a service or referral</button>' + (r.services.length ? '<button class="btn small sun" data-action="importsvc">Import services from the plan</button>' : "") + "</div>" +
      '<datalist id="agencies">' + (CC(r) === T.COUNTRIES.JM ? T.SERVICES_DIR_JM.map(function (d) { return d.name; }) : CC(r).services).map(function (d) { return '<option value="' + E(d) + '">'; }).join("") + '</datalist><datalist id="svclist2">' + ["Psycho-educational assessment", "Speech-language therapy", "Occupational therapy", "Physiotherapy", "Counselling", "Audiology", "Eye examination", "Paediatric review", "Social work", "Social protection application", "Disability registration", "Exam access arrangements"].map(function (x) { return '<option value="' + x + '">'; }).join("") + "</datalist>";
    if (tab === "contacts") body = "<p>Log every contact about this learner. Set a follow-up date and tick it off when done.</p>" + c.contacts.map(function (x, i) {
      return '<fieldset><legend>' + E(T.fmtDate(x.date) || "Contact " + (i + 1)) + '</legend><div class="grid2">' + field("Date", "coord.contacts." + i + ".date", r, { type: "date" }) + field("With whom", "coord.contacts." + i + ".with", r) + field("How", "coord.contacts." + i + ".mode", r, { type: "select", options: ["Phone", "WhatsApp", "Email", "In person", "Letter", "Home visit", "Video call"] }) + field("Follow-up by", "coord.contacts." + i + ".followUp", r, { type: "date" }) + "</div>" +
        field("Summary", "coord.contacts." + i + ".summary", r, { type: "textarea", rows: 2 }) + field("Follow-up done", "coord.contacts." + i + ".done", r, { type: "check" }) + '<button class="btn small danger" data-action="del" data-list="coord.contacts" data-i="' + i + '">Remove</button></fieldset>';
    }).join("") + '<button class="btn small" data-action="add" data-list="coord.contacts">Log a contact</button>';
    if (tab === "meetings") body = c.meetings.map(function (x, i) {
      return '<fieldset><legend>' + E((x.type || "Meeting") + " " + T.fmtDate(x.date)) + '</legend><div class="grid2">' + field("Date", "coord.meetings." + i + ".date", r, { type: "date" }) + field("Type", "coord.meetings." + i + ".type", r, { type: "select", options: ["Plan meeting", "Termly review", "Annual review", "Multi-agency / case conference", "Parent conference", "Transition meeting"] }) + "</div>" +
        field("Who attended", "coord.meetings." + i + ".attendees", r) + field("Decisions", "coord.meetings." + i + ".decisions", r, { type: "textarea", rows: 2 }) + field("Actions (who, what, by when)", "coord.meetings." + i + ".actions", r, { type: "textarea", rows: 2 }) +
        '<div class="grid2">' + field("Follow-up by", "coord.meetings." + i + ".followUp", r, { type: "date" }) + "</div>" + field("Actions completed", "coord.meetings." + i + ".done", r, { type: "check" }) + '<button class="btn small danger" data-action="del" data-list="coord.meetings" data-i="' + i + '">Remove</button></fieldset>';
    }).join("") + '<button class="btn small" data-action="add" data-list="coord.meetings">Record a meeting</button>';
    if (tab === "docs") body = "<p>Keep track of the paperwork. Store the documents themselves in your school's secure filing system, not here.</p>" + c.docs.map(function (d, i) {
      return '<div class="grid2">' + field(d.name, "coord.docs." + i + ".received", r, { type: "check" }) + field("Date", "coord.docs." + i + ".date", r, { type: "date" }) + "</div>";
    }).join("") + '<label for="newdoc">Add a document type</label><div class="btnrow"><input id="newdoc" type="text"><button class="btn small" data-action="adddoc">Add</button></div>';
    if (tab === "timeline") { var tl = T.timeline(c); body = tl.length ? '<ul class="timeline">' + tl.map(function (e) { return "<li><time>" + E(T.fmtDate(e.date)) + " · " + E(e.kind) + "</time>" + E(e.text) + "</li>"; }).join("") + "</ul>" : "<p>Nothing dated yet.</p>"; }
    return '<p class="kicker onsea">Services coordination</p><section class="paper blue"><h2>' + E(displayName(r)) + '</h2><div class="grid3"><div class="stat"><b>' + s.active + '</b>active services</div><div class="stat"><b>' + s.waiting + "</b>waiting" + (s.longestWait ? " (longest " + s.longestWait + " days)" : "") + '</div><div class="stat"><b>' + s.overdue.length + '</b>overdue follow-ups</div></div><div class="btnrow"><a class="btn sun" href="#/plan/' + r.id + '/1">Open plan</a><button class="btn ghost" data-action="csv">Export CSV (unencrypted)</button><button class="btn ghost" data-action="print">Print</button></div></section>' +
      '<section class="paper" data-rec="' + r.id + '"><div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" data-action="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + "</button>"; }).join("") + "</div>" + body + "</section>";
  };

  /* ---------- printable plan ---------- */
  V.doc = function (id) {
    var r = rec(id); if (!r) return '<p class="paper">Record not found or locked. <a href="#/records">Go to records</a>.</p>';
    var st = r.student, a = T.auditPlan(r), nm = (st.preferred || st.name || "").split(" ")[0];
    var lv = r.present.levels || {}, LV = { reading: "Reading", writing: "Writing", maths: "Mathematics", communication: "Communication", social: "Social, emotional, behaviour", physical: "Physical, sensory, health", functional: "Independence" };
    function sec(t, h) { return "<h2>" + E(t) + "</h2>" + h; }
    function p(t) { return t ? "<p>" + E(t).replace(/\n/g, "<br>") + "</p>" : "<p><em>Not recorded.</em></p>"; }
    return '<div class="btnrow noprint"><button class="btn sun" data-action="print">Print or save as PDF</button><a class="btn" href="#/plan/' + r.id + '/1">Edit plan</a><a class="btn ghost" href="#/summary/' + r.id + '">Family summary</a><a class="btn ghost" href="#/records">Records</a></div>' +
      '<section class="paper"><div class="doc"><p class="conf">CONFIDENTIAL</p><h1>' + E(st.planType || "Individual Education Plan") + "</h1><p><strong>" + E(st.name || "") + "</strong>" + (st.preferred ? " (" + E(st.preferred) + ")" : "") + " · " + E(st.grade || "") + " · " + E(st.school || "") + "<br>Date of birth: " + E(T.fmtDate(st.dob)) + " · Plan start: " + E(T.fmtDate(st.started)) + " · Home language(s): " + E(st.language || "") + "</p>" +
      sec("1. The learner's voice, strengths and aspirations", "<h3>In the learner's words</h3>" + p(r.voice.child) + "<h3>Parent / carer views</h3>" + p(r.voice.parent) + "<h3>Strengths</h3>" + p(r.voice.strengths) + "<h3>Interests</h3>" + p(r.voice.interests) + "<h3>Aspirations</h3>" + p(r.voice.aspirations)) +
      sec("2. Background and assessments", p(st.reason) + p(st.assessments)) +
      sec("3. Present levels of performance", p(r.present.notes) + Object.keys(LV).filter(function (k) { return lv[k]; }).map(function (k) { return "<h3>" + LV[k] + "</h3>" + p(lv[k]); }).join("")) +
      (function () { var f = (r.present.function || {}), rows = T.FUNCTION_DOMAINS.filter(function (d) { return f[d[0]] && f[d[0]] !== "No difficulty"; }); return rows.length ? sec("3a. Functional profile (Child Functioning Module domains)", "<table><thead><tr><th>Domain</th><th>Level</th></tr></thead><tbody>" + rows.map(function (d) { return "<tr><td>" + E(d[1]) + "</td><td>" + E(f[d[0]]) + "</td></tr>"; }).join("") + "</tbody></table>") : ""; })() +
      sec("4. Areas of need", "<ul>" + r.needs.map(needById).filter(Boolean).map(function (n) { return "<li>" + E(n.name) + " (" + E(T.AREAS[n.area].name) + ")</li>"; }).join("") + "</ul>") +
      sec("5. Measurable goals", r.goals.length ? r.goals.map(function (g, i) { return "<h3>Goal " + (i + 1) + ": " + E((T.GOAL_DOMAINS[g.domain] || {}).name || "") + "</h3><p><strong>" + E(T.composeGoal(g, nm)) + "</strong></p><p>Baseline: " + E(g.baseline || "—") + " · Status: " + E(g.status || "Not started") + "</p>" + (g.objectives ? "<p>Short-term objectives:<br>" + E(g.objectives).replace(/\n/g, "<br>") + "</p>" : "") + (g.progress ? "<p>Progress: " + E(g.progress) + "</p>" : ""); }).join("") : "<p><em>No goals.</em></p>") +
      sec("6. Provision", "<h3>Strategies and interventions</h3><table><thead><tr><th>Tier</th><th>Strategy</th><th>Who</th><th>How often</th></tr></thead><tbody>" + r.strategies.map(function (s) { return "<tr><td>" + E(s.tier) + "</td><td>" + E(s.text) + "</td><td>" + E(s.who || "") + "</td><td>" + E(s.freq || "") + "</td></tr>"; }).join("") + "</tbody></table>" +
        "<h3>Classroom accommodations</h3>" + list(r.accommodations.classroom) + "<h3>Assessment accommodations</h3>" + list(r.accommodations.assessment) +
        "<h3>Related services</h3><table><thead><tr><th>Service</th><th>Provider</th><th>Frequency</th><th>Location</th><th>Start</th><th>Review</th></tr></thead><tbody>" + r.services.map(function (s) { return "<tr><td>" + E(s.service) + "</td><td>" + E(s.provider) + "</td><td>" + E(s.freq) + "</td><td>" + E(s.location) + "</td><td>" + E(T.fmtDate(s.start)) + "</td><td>" + E(T.fmtDate(s.end)) + "</td></tr>"; }).join("") + "</tbody></table>") +
      sec("7. Inclusion and setting", "<p>" + E(r.inclusion.setting || "") + (r.inclusion.percent ? " · about " + E(r.inclusion.percent) + "% of the day with peers" : "") + "</p>" + p(r.inclusion.statement)) +
      sec("8. Home–school partnership", "<p>School contact: " + E(r.home.schoolContact || "") + " · Home contact: " + E(r.home.homeContact || "") + " · " + E(r.home.channel || "") + ", " + E(r.home.frequency || "") + "</p><h3>Family priorities</h3>" + p(r.home.priorities) + "<h3>Home activities</h3>" + p(r.home.activities) + "<h3>What school will share</h3>" + p(r.home.schoolShares)) +
      sec("9. Transition", p(r.transition)) +
      sec("10. Review", "<p>Termly review: " + E(T.fmtDate(r.review.termly)) + " · Annual review: " + E(T.fmtDate(r.review.annual)) + "<br>Progress reporting: " + E(r.review.reporting || "") + "</p>") +
      sec("11. Team and consent", "<table><thead><tr><th>Name</th><th>Role</th></tr></thead><tbody>" + r.team.map(function (t) { return "<tr><td>" + E(t.name) + "</td><td>" + E(t.role) + "</td></tr>"; }).join("") + "</tbody></table><p>Parent / carer took part: " + (r.consent.participated ? "Yes" : "No") + " · Agrees to plan: " + (r.consent.plan ? "Yes" : "No") + " · Consent to share with named services: " + (r.consent.share ? "Yes" : "No") + (r.consent.date ? " · Date: " + E(T.fmtDate(r.consent.date)) : "") + "</p>" +
        '<div class="sig"><div>Parent / carer signature and date</div><div>Learner (where appropriate)</div><div>Class teacher</div><div>Principal / SEN coordinator</div></div>') +
      '<p class="docfoot">Prepared with Tallawah, a free planning guide by Dr. Rohan Jowallah. Tallawah is a guide, not an official Ministry form or a diagnostic tool; decisions rest with the planning team and qualified professionals. Structural audit at printing: ' + a.score + "% (" + a.band + "). This document contains sensitive personal data (" + E(CC(r).dataShort) + "): store and share securely.</p></div></section>";
  };

  /* ---------- parent-friendly summary ---------- */
  V.summary = function (id) {
    var r = rec(id); if (!r) return '<p class="paper">Record not found or locked. <a href="#/records">Go to records</a>.</p>';
    var nm = (r.student.preferred || r.student.name || "your child").split(" ")[0], c = CC(r);
    var goals = r.goals.map(function (g) { return "<li><strong>" + E(g.skill) + "</strong>" + (g.date ? " — by " + E(T.fmtDate(g.date)) : "") + (T.progress(g).points.length ? ' <span class="badge sun">' + E(T.progress(g).status) + "</span>" : "") + "</li>"; }).join("");
    return '<div class="btnrow noprint"><button class="btn sun" data-action="print">Print or save as PDF</button><a class="btn" href="#/doc/' + r.id + '">Full plan</a><a class="btn ghost" href="#/records">Records</a></div>' +
      '<section class="paper"><div class="doc"><p class="conf">FOR THE FAMILY</p><h1>' + E(nm) + "'s learning plan, in brief</h1><p>This page explains the plan in everyday words. Please ask us about anything that is unclear. Your views matter.</p>" +
      "<h2>What " + E(nm) + " is good at</h2><p>" + E(r.voice.strengths || "We will add this together.") + "</p>" +
      (r.voice.child ? "<h2>In " + E(nm) + "'s own words</h2><p>" + E(r.voice.child) + "</p>" : "") +
      "<h2>What we are working on</h2>" + (goals ? "<ol>" + goals + "</ol>" : "<p>Goals will be agreed together.</p>") +
      "<h2>How school will help</h2>" + (r.strategies.length ? list(r.strategies.slice(0, 6).map(function (x) { return x.text + (x.freq ? " (" + x.freq + ")" : ""); })) : "<p>We will agree the support together at our next meeting.</p>") +
      (r.accommodations.classroom.length ? "<h2>Changes in class</h2>" + list(r.accommodations.classroom) : "") +
      "<h2>How you can help at home</h2><p>" + E(r.home.activities || "Read, talk and play together every day, and tell us what works at home.").replace(/\n/g, "<br>") + "</p>" +
      "<h2>Keeping in touch</h2><p>School contact: " + E(r.home.schoolContact || "the class teacher") + ". We will be in touch " + E((r.home.frequency || "regularly").toLowerCase()) + (r.home.channel ? " by " + E(r.home.channel.toLowerCase()) : "") + ".</p>" +
      "<h2>Next review</h2><p>" + E(T.fmtDate(r.review.termly) || "To be agreed") + ". You are welcome to ask for a meeting sooner.</p>" +
      '<p class="docfoot">If you are ever worried about a child\'s safety, you can report to ' + E(lineText(c)) + ". This summary does not replace the full plan. Prepared with Tallawah, a free planning guide by Dr. Rohan Jowallah.</p></div></section>";
  };

  /* ---------- router ---------- */
  var NAV = [["#/", "⌂", "Home"], ["#/atlas", "◈", "Needs Atlas"], ["#/records", "✎", "Plans & records"], ["#/partnership", "♥", "Home–school partnership"], ["#/inclusion", "◐", "Removing barriers"], ["#/standards", "§", "Standards"], ["#/news", "✺", "Latest updates"], ["#/map", "◍", "Inclusion map"], ["#/research", "◇", "Research & evidence"], ["#/international", "⊕", "International practice"], ["#/directory", "☎", "Services directory"], ["#/about", "ⓘ", "About & disclaimer"]];
  function route() {
    var h = location.hash || "#/", parts = h.slice(2).split("/"), html;
    var needsVault = ["plan", "coord", "doc", "summary"].indexOf(parts[0]) >= 0;
    if (needsVault && !S.key) { html = V.records(); }
    else if (parts[0] === "atlas") html = V.atlas();
    else if (parts[0] === "need") html = V.need(parts[1]);
    else if (parts[0] === "standards") html = V.standards();
    else if (parts[0] === "partnership") html = V.partnership();
    else if (parts[0] === "inclusion") html = V.inclusion();
    else if (parts[0] === "directory") html = V.directory();
    else if (parts[0] === "about") html = V.about();
    else if (parts[0] === "research") html = V.research();
    else if (parts[0] === "news") html = V.news();
    else if (parts[0] === "map") html = V.map();
    else if (parts[0] === "international") html = V.international();
    else if (parts[0] === "records") html = V.records();
    else if (parts[0] === "plan") html = V.plan(parts[1], parts[2]);
    else if (parts[0] === "coord") html = V.coord(parts[1]);
    else if (parts[0] === "doc") html = V.doc(parts[1]);
    else if (parts[0] === "summary") html = V.summary(parts[1]);
    else html = V.home();
    var m = $("#main"); m.innerHTML = html;
    $$(".meter span[data-w]").forEach(function (s) { s.style.width = s.getAttribute("data-w") + "%"; });
    drawCharts();
    $$(".legend i[data-c]").forEach(function (i) { i.style.background = i.getAttribute("data-c"); });
    if ($("#teaser")) loadNews(function (d) { var t = $("#teaser"); if (!t) return; var mine = d.items.filter(function (n) { return n.country === S.country || n.country === "CAR"; }); var top = (mine.length ? mine : d.items).slice(0, 4); t.innerHTML = top.length ? '<ul class="news">' + top.map(newsItem).join("") + "</ul>" : '<p class="hint">' + (d.failed ? "Updates could not be loaded just now." : "The first update is on its way.") + "</p>"; });
    var base = "#/" + (parts[0] === "need" ? "atlas" : ["plan", "coord", "doc", "summary"].indexOf(parts[0]) >= 0 ? "records" : parts[0]);
    $$("nav.rail a").forEach(function (a) { if (a.getAttribute("href") === base || (base === "#/" && a.getAttribute("href") === "#/")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var h2 = $("h2", m); document.title = (h2 ? h2.textContent + " · " : "") + "Tallawah";
    if (!route.first) { m.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    route.first = false;
  }
  route.first = true;

  /* ---------- events ---------- */
  function curRec() { var el = $("[data-rec]"); return el ? rec(el.getAttribute("data-rec")) : null; }
  function changed(r) { r.updated = T.today(); save(); }
  document.addEventListener("input", function (e) {
    var t = e.target; touch();
    if (t.matches("[data-ui=rq]")) { S.rq = t.value; var p0 = t.selectionStart; route(); var n0 = $("#rq"); n0.focus(); n0.setSelectionRange(p0, p0); return; }
    if (t.matches("[data-ui=atlasq]")) { S.atlasQ = t.value; var pos = t.selectionStart; route(); var n = $("#atlasq"); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.matches("[data-comp]")) {
      var k = t.getAttribute("data-comp");
      if (k !== "domain" && k !== "skillpick") { S.composer[k] = t.value; var r0 = curRec(); $("#c_preview").textContent = T.composeGoal(S.composer, ((r0.student.preferred || r0.student.name || "")).split(" ")[0]); }
      return;
    }
    if (t.matches("[data-bind]") && t.type !== "checkbox" && t.tagName !== "SELECT") {
      var r = curRec(); if (!r) return; setP(r, t.getAttribute("data-bind"), t.value); changed(r);
      var gi = t.getAttribute("data-goal"); if (gi != null) refreshGoal(r, +gi);
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target; touch();
    if (t.matches("[data-ui=audit]")) { var n = $$("[data-ui=audit]:checked").length, tot = T.AUDIT.length; $("#auditscore").textContent = n; $("#auditbar").style.width = Math.round(100 * n / tot) + "%"; $("#auditmsg").textContent = n >= 12 ? "A strong inclusive foundation. Keep reviewing with staff, students and families." : n >= 7 ? "Good foundations; choose two unticked items as next term's priorities." : "Start small: pick one item from each dimension and plan it with staff."; return; }
    if (t.matches("[data-ui=mview], [data-ui=mlayer], [data-ui=mlevel]")) { S[t.getAttribute("data-ui")] = t.value; if (t.id === "mview") S.msel = ""; var mid = t.id; keepScroll(route); if ($("#" + mid)) $("#" + mid).focus(); return; }
    if (t.matches("[data-ui=nfc], [data-ui=nft]")) { S[t.getAttribute("data-ui")] = t.value; var nid = t.id; route(); $("#" + nid).focus(); return; }
    if (t.matches("[data-ui=rscope], [data-ui=rtype], [data-ui=rtopic]")) { S[t.getAttribute("data-ui")] = t.value; var fid = t.id; route(); $("#" + fid).focus(); return; }
    if (t.matches("[data-comp=domain]")) { S.composer.domain = t.value; S.composer.skill = ""; S.composer.criterion = ""; S.composer.measure = ""; route(); return; }
    if (t.matches("[data-comp=skillpick]")) { var sk = T.GOAL_DOMAINS[S.composer.domain].skills[+t.value]; if (sk) { S.composer.skill = sk.s; S.composer.measure = sk.m; S.composer.criterion = sk.c; } route(); return; }
    if (t.matches("[data-action=toggleneed]")) { var r = curRec(), id = t.getAttribute("data-id"), i = r.needs.indexOf(id); if (t.checked && i < 0) r.needs.push(id); if (!t.checked && i >= 0) r.needs.splice(i, 1); $$('[data-action=toggleneed][data-id="' + id + '"]').forEach(function (x) { x.checked = t.checked; }); changed(r); return; }
    if (t.matches("[data-action=strategy]")) { var r2 = curRec(), tx = t.getAttribute("data-text"); if (t.checked) r2.strategies.push({ text: tx, tier: t.getAttribute("data-tier") }); else r2.strategies = r2.strategies.filter(function (s) { return s.text !== tx; }); changed(r2); keepScroll(route); return; }
    if (t.matches("[data-action=acc]")) { var r3 = curRec(), kd = t.getAttribute("data-kind"), at = t.getAttribute("data-text"), L = r3.accommodations[kd]; if (t.checked && L.indexOf(at) < 0) L.push(at); if (!t.checked) r3.accommodations[kd] = L.filter(function (x) { return x !== at; }); changed(r3); return; }
    if (t.matches("[data-bind]") && (t.type === "checkbox" || t.tagName === "SELECT" || t.type === "date")) {
      var r4 = curRec(); if (!r4) return; setP(r4, t.getAttribute("data-bind"), t.type === "checkbox" ? t.checked : t.value); changed(r4);
      var gi = t.getAttribute("data-goal"); if (gi != null) refreshGoal(r4, +gi);
      if (t.getAttribute("data-rerender")) keepScroll(route);
    }
    if (t.id === "importfile" && t.files[0]) importFile(t.files[0]);
  });
  function keepScroll(fn) { var y = window.scrollY, id = document.activeElement && document.activeElement.id, open = $$("details[open]").map(function (d) { var g = d.closest("[id]"); return g ? g.id : null; }); route.first = true; fn();
    open.forEach(function (gid) { var g = gid && document.getElementById(gid); var d = g && $("details", g); if (d) d.open = true; }); window.scrollTo(0, y); if (id && $("#" + CSS.escape(id))) $("#" + CSS.escape(id)).focus({ preventScroll: true }); }
  function refreshGoal(r, i) {
    var g = r.goals[i], st = $('[data-statement="' + i + '"]'), is = $('[data-issues="' + i + '"]'); if (!g || !st) return;
    st.textContent = T.composeGoal(g, (r.student.preferred || r.student.name || "").split(" ")[0]);
    is.innerHTML = T.checkGoal(g).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("");
    var ps = $('[data-pstatus="' + i + '"]'); if (ps) ps.textContent = T.progress(g).status;
    drawCharts();
  }
  document.addEventListener("keydown", function (e) {
    var hot = e.target.closest && e.target.closest("path.hot");
    if (hot && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); hot.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id !== "vaultform") return; e.preventDefault();
    var pp = $("#pp").value, has = !!getEnv();
    if (has) {
      var env = getEnv(), salt = T.saltFrom(env); status("Unlocking…");
      T.deriveKey(pp, salt, env.iter).then(function (k) { return T.open(env, k).then(function (d) { S.key = k; S.salt = salt; S.data = d; S.data.records = S.data.records || []; afterUnlock(); }); })
        .catch(function () { toast("That passphrase did not unlock the vault."); $("#pp").value = ""; $("#pp").focus(); });
    } else {
      if (pp.length < 12) return toast("Use at least 12 characters.");
      if (pp !== $("#pp2").value) return toast("The two passphrases do not match.");
      var s = T.newSalt();
      T.deriveKey(pp, s).then(function (k) { S.key = k; S.salt = s; S.data = { records: [] }; save(true); afterUnlock(); toast("Vault created. Download a backup after adding records."); });
    }
  });
  function afterUnlock() { $("#lockbtn").hidden = false; touch(); var h = location.hash; if (/^#\/(plan|coord|doc)/.test(h)) route(); else go("#/records"); }
  document.addEventListener("click", function (e) {
    var hot = e.target.closest && e.target.closest("path.hot");
    if (hot) { S.msel = codeByM49(hot.getAttribute("data-mid")); $$("path[data-sel]").forEach(function (p) { p.removeAttribute("data-sel"); }); hot.setAttribute("data-sel", "1"); $("#mpanel").innerHTML = countryPanel(S.msel); return; }
    var b = e.target.closest("[data-action]"); if (!b || b.tagName === "INPUT") return; touch();
    var a = b.getAttribute("data-action"), r = curRec();
    if (a === "area") { S.atlasArea = b.getAttribute("data-k"); route(); return; }
    if (a === "print") { window.print(); return; }
    if (a === "usecountry") { setCountry(b.getAttribute("data-k")); toast("Now showing guidance for " + T.COUNTRIES[b.getAttribute("data-k")].name + "."); return; }
    if (a === "cite") { var rr0 = T.RESEARCH.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0]; (navigator.clipboard ? navigator.clipboard.writeText(cite(rr0)) : Promise.reject()).then(function () { toast("Citation copied."); }, function () { toast(cite(rr0)); }); return; }
    if (a === "rcsv") { download("tallawah-caribbean-sen-research.csv", T.toCSV(T.RESEARCH.map(function (x) { return { id: x.id, type: x.type, year: x.year || "", scope: scopeLabel(x.scope), topics: x.topics.map(function (k) { return T.RESEARCH_TOPICS[k]; }).join("; "), title: x.title, who: x.who, summary: x.summary, use: x.use, url: x.url }; }), [{ key: "id", label: "ID" }, { key: "type", label: "Type" }, { key: "year", label: "Year" }, { key: "scope", label: "Scope" }, { key: "topics", label: "Topics" }, { key: "title", label: "Title" }, { key: "who", label: "Authors / organisation" }, { key: "summary", label: "Summary" }, { key: "use", label: "Use it" }, { key: "url", label: "Link" }]), "text/csv"); return; }
    if (a === "rjson") { download("tallawah-caribbean-sen-research.json", JSON.stringify({ name: "Tallawah Caribbean SEN research database", licence: "CC BY-NC-SA 4.0", generated: T.today(), records: T.RESEARCH }, null, 2)); return; }
    if (a === "copy") { var tx = $("#" + b.getAttribute("data-target")).textContent; (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(function () { toast("Copied."); }, function () { toast("Copy not available: select the text and copy it."); }); return; }
    if (a === "step") { var rr = r || rec(location.hash.split("/")[2]); go("#/plan/" + rr.id + "/" + b.getAttribute("data-n")); return; }
    if (a === "newrec") { var n = newRecord(); S.data.records.push(n); save(true); go("#/plan/" + n.id + "/1"); return; }
    if (a === "delrec") { confirmDlg("Delete this learner's plan and all coordination records? This cannot be undone.", "Delete", function () { S.data.records = S.data.records.filter(function (x) { return x.id !== b.getAttribute("data-id"); }); save(true); route(); }); return; }
    if (a === "add") { var path = b.getAttribute("data-list"), L = getP(r, path); L = L || setP(r, path, []) || getP(r, path); L.push(path === "coord.services" ? { status: "Referred", referredOn: T.today() } : (path === "coord.contacts" || path === "coord.meetings" || /\.data$/.test(path)) ? { date: T.today() } : {}); changed(r); keepScroll(route); return; }
    if (a === "del") { var p2 = b.getAttribute("data-list"); getP(r, p2).splice(+b.getAttribute("data-i"), 1); changed(r); keepScroll(route); return; }
    if (a === "analyse") { var res = T.parseNotes(r.present.notes, { grade: (String(r.student.grade || "").match(/\d+/) || [])[0], age: T.ageFromDob(r.student.dob) }); S.lastParse = res; S.lastAnalysis = { id: r.id, html: analysisHTML(r, res) }; $("#analysis").innerHTML = S.lastAnalysis.html; return; }
    if (a === "addstrengths" && S.lastParse) { var cur = (r.voice.strengths || "").trim(); r.voice.strengths = (cur ? cur + ", " : "") + S.lastParse.strengths.join(", "); changed(r); toast("Added to Voice & strengths (step 3)."); return; }
    if (a === "addgoal") {
      var C = S.composer; if (!C.skill) { toast("Write or choose an observable skill first."); $("#c_skill").focus(); return; }
      r.goals.push({ domain: C.domain, skill: C.skill, condition: C.condition || "", criterion: C.criterion || "", measure: C.measure || "", baseline: C.baseline || "", date: C.date || "", status: "Not started" });
      S.composer = { rid: r.id, domain: C.domain, date: C.date }; changed(r); keepScroll(route); toast("Goal added."); return;
    }
    if (a === "stratadd") { var v = $("#customstrat").value.trim(); if (v) { r.strategies.push({ text: v, tier: "Strategy" }); changed(r); keepScroll(route); } return; }
    if (a === "accadd") { var kd = b.getAttribute("data-kind"), v2 = $("#add_" + kd).value.trim(); if (v2 && r.accommodations[kd].indexOf(v2) < 0) { r.accommodations[kd].push(v2); changed(r); keepScroll(route); } return; }
    if (a === "suggestlre") {
      var nm = (r.student.preferred || r.student.name || "The learner").split(" ")[0], pc = r.inclusion.percent;
      r.inclusion.statement = nm + " will learn in the regular class alongside peers" + (pc ? " for about " + pc + "% of the school day" : " for most of the school day") + ", with the accommodations and support in this plan. " + (r.services.length ? "Time away from the class is limited to: " + r.services.map(function (s) { return s.service + (s.freq ? " (" + s.freq + ")" : ""); }).join("; ") + ", because these services need a quieter or specialist setting. " : "") + nm + " will take part fully in assemblies, break times, sports, trips and school events, with adjustments where needed.";
      changed(r); keepScroll(route); return;
    }
    if (a === "suggesthome") {
      var tips = []; r.needs.map(needById).filter(Boolean).forEach(function (n) { n.home.forEach(function (t) { if (tips.indexOf(t) < 0) tips.push(t); }); });
      if (!tips.length) { toast("Select areas of need in step 5 first."); return; }
      r.home.activities = ((r.home.activities || "").trim() ? r.home.activities.trim() + "\n" : "") + tips.slice(0, 8).map(function (t) { return "- " + t; }).join("\n"); changed(r); keepScroll(route); return;
    }
    if (a === "tab") { S.coordTab = b.getAttribute("data-tab"); route(); return; }
    if (a === "importsvc") { r.services.forEach(function (s) { if (!r.coord.services.some(function (x) { return x.name === s.service; })) r.coord.services.push({ name: s.service, agency: s.provider, freq: s.freq, status: "Referred", referredOn: T.today() }); }); changed(r); route(); toast("Planned services imported."); return; }
    if (a === "adddoc") { var dv = $("#newdoc").value.trim(); if (dv) { r.coord.docs.push({ name: dv, received: false, date: "" }); changed(r); route(); } return; }
    if (a === "csv") {
      var rows = r.coord.services.map(function (s) { return { type: "Service", date: s.referredOn, item: s.name, who: s.agency, status: s.status, note: s.notes, follow: "" }; })
        .concat(r.coord.contacts.map(function (c) { return { type: "Contact", date: c.date, item: c.mode, who: c.with, status: c.done ? "Done" : "Open", note: c.summary, follow: c.followUp }; }))
        .concat(r.coord.meetings.map(function (m) { return { type: "Meeting", date: m.date, item: m.type, who: m.attendees, status: m.done ? "Done" : "Open", note: m.decisions, follow: m.followUp }; }));
      confirmDlg("CSV files are NOT encrypted. Store the file securely and delete it when no longer needed.", "Export", function () {
        download("tallawah-coordination-" + T.today() + ".csv", T.toCSV(rows, [{ key: "type", label: "Type" }, { key: "date", label: "Date" }, { key: "item", label: "Item" }, { key: "who", label: "Agency / person" }, { key: "status", label: "Status" }, { key: "note", label: "Notes" }, { key: "follow", label: "Follow-up by" }]), "text/csv");
      }); return;
    }
    if (a === "backup") { T.seal(S.data, S.key, S.salt).then(function (env) { download("tallawah-backup-" + T.today() + ".json", JSON.stringify(env)); toast("Encrypted backup downloaded."); }); return; }
    if (a === "import") { $("#importfile").click(); return; }
    if (a === "transfer") {
      var tr = rec(b.getAttribute("data-id"));
      promptDlg("Choose a NEW passphrase (at least 12 characters) for this transfer file. Give it to the receiving school separately, by phone or in person, never with the file.", function (pp) {
        if (!pp || pp.length < 12) return toast("Use at least 12 characters.");
        var salt = T.newSalt();
        T.deriveKey(pp, salt).then(function (k) { return T.seal({ records: [tr] }, k, salt); }).then(function (env) {
          download("tallawah-transfer-" + T.today() + ".json", JSON.stringify(env)); toast("Encrypted transfer file downloaded. The receiving school uses 'Restore / merge backup'.");
        });
      }); return;
    }
    if (a === "wipe") { confirmDlg("Erase the encrypted vault from this browser? Type DELETE to confirm.", "Erase", function () { store().removeItem(VAULT_KEY); S.key = null; S.data = null; $("#lockbtn").hidden = true; route(); toast("Vault erased from this device."); }, "DELETE"); return; }
  });
  function importFile(f) {
    var fr = new FileReader();
    fr.onload = function () {
      var env; try { env = JSON.parse(fr.result); } catch (e) { return toast("That file is not a Tallawah backup."); }
      if (!env || env.app !== "tallawah" || !env.ct) return toast("That file is not a Tallawah backup.");
      promptDlg("Enter the passphrase that was used for this backup.", function (pp) {
        T.deriveKey(pp, T.saltFrom(env), env.iter).then(function (k) { return T.open(env, k).then(function (d) {
          if (!S.key) { S.key = k; S.salt = T.saltFrom(env); S.data = d; S.data.records = S.data.records || []; save(true); afterUnlock(); toast("Backup restored. Use the backup's passphrase to unlock from now on."); return; }
          var added = 0, updated = 0;
          (d.records || []).forEach(function (x) { var cur = rec(x.id); if (!cur) { S.data.records.push(x); added++; } else if (x.updated > cur.updated) { S.data.records[S.data.records.indexOf(cur)] = x; updated++; } });
          save(true); route(); toast("Merged: " + added + " added, " + updated + " updated.");
        }); }).catch(function () { toast("Wrong passphrase for that backup."); });
      });
    };
    fr.readAsText(f);
  }

  /* ---------- dialogs (no window.alert / confirm) ---------- */
  function confirmDlg(msg, okLabel, fn, typed) {
    var d = $("#dlg"); d.innerHTML = '<form method="dialog"><h2 id="dlgh">Please confirm</h2><p>' + E(msg) + "</p>" + (typed ? '<label for="dlgtype">Type ' + E(typed) + '</label><input id="dlgtype" type="text" autocomplete="off">' : "") + '<div class="btnrow"><button class="btn danger" value="ok">' + E(okLabel) + '</button><button class="btn ghost" value="cancel">Cancel</button></div></form>';
    d.oncancel = null;
    d.onclose = function () { if (d.returnValue === "ok" && (!typed || $("#dlgtype").value === typed)) fn(); else if (d.returnValue === "ok") toast("Not confirmed."); };
    d.showModal();
  }
  function promptDlg(msg, fn) {
    var d = $("#dlg"); d.innerHTML = '<form method="dialog"><h2 id="dlgh">Passphrase</h2><p>' + E(msg) + '</p><label for="dlgpp">Passphrase</label><input id="dlgpp" type="password" autocomplete="off"><div class="btnrow"><button class="btn" value="ok">Continue</button><button class="btn ghost" value="cancel">Cancel</button></div></form>';
    d.oncancel = null;
    d.onclose = function () { if (d.returnValue === "ok") fn($("#dlgpp").value); };
    d.showModal();
  }
  function disclaimerGate() {
    var s = store(); if (s && s.getItem(ACK_KEY)) return;
    var d = $("#dlg");
    d.innerHTML = '<form method="dialog"><h2 id="dlgh">Before you begin</h2><label for="gatecountry">Where do you teach?</label><select id="gatecountry">' + countryOptions(S.country) + "</select>" + disclaimerHTML() + '<label class="check"><input type="checkbox" id="ackbox"> <span>I understand that Tallawah is a guide, not a diagnostic or official tool, and I accept responsibility for how I use it and the data I enter.</span></label><div class="btnrow"><button class="btn" id="ackbtn" value="ok" disabled>Continue</button></div></form>';
    d.oncancel = function (e) { e.preventDefault(); };
    $("#ackbox").addEventListener("change", function () { $("#ackbtn").disabled = !this.checked; });
    $("#gatecountry").addEventListener("change", function () { setCountry(this.value); var dl = $(".disclaimer", d); if (dl) dl.outerHTML = disclaimerHTML(); });
    d.onclose = function () { setCountry($("#gatecountry").value); route(); try { s && s.setItem(ACK_KEY, new Date().toISOString()); } catch (e) { } };
    d.showModal();
  }

  /* ---------- boot ---------- */
  function boot() {
    $("#rail").innerHTML = '<ol>' + NAV.map(function (n) { return '<li><a href="' + n[0] + '"><span class="k" aria-hidden="true">' + n[1] + "</span>" + n[2] + "</a></li>"; }).join("") + '</ol><p class="railnote">A guide, not a diagnostic tool. Records stay encrypted on this device.</p>';
    $("#lockbtn").addEventListener("click", function () { lock("Records locked."); });
    var saved = null; try { saved = store().getItem(COUNTRY_KEY); } catch (e) { }
    $("#countrysel").innerHTML = countryOptions(saved || "JM"); setCountry(saved || "JM");
    $("#countrysel").addEventListener("change", function () { setCountry(this.value); route(); toast("Showing guidance for " + T.COUNTRIES[this.value].name + "."); });
    window.addEventListener("hashchange", route);
    ["keydown", "pointerdown"].forEach(function (ev) { document.addEventListener(ev, touch, { passive: true }); });
    route(); disclaimerGate();
    /* Tallawah is used online only: remove any offline copy saved by an earlier version. */
    if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () { });
    if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (/^tallawah-/.test(k)) caches.delete(k); }); }).catch(function () { });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(window.Tallawah);
