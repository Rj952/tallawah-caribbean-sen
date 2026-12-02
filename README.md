# Tallawah · SEN & IEP Planning Guide for Caribbean Schools

*"Wi likkle but wi tallawah."* Small, but strong.

Tallawah is a free, private, web-based planning guide for teachers, SEN coordinators and guidance counsellors who support children with special educational needs and disabilities across the Caribbean. It carries country guidance for the 12 English-speaking CARICOM member states: Antigua and Barbuda, The Bahamas, Barbados, Belize, Dominica, Grenada, Guyana, Jamaica, Saint Kitts and Nevis, Saint Lucia, Saint Vincent and the Grenadines, and Trinidad and Tobago. Created by **Dr. Rohan Jowallah**.

**Use it now:** https://rj952.github.io/tallawah-caribbean-sen/

> **A guide, not an application, assessment or diagnostic tool.** Tallawah does not diagnose, determine eligibility or decide placement, and it is not an official form of any Ministry of Education. See [DISCLAIMER.md](DISCLAIMER.md).

## What it does

| Area | What teachers get |
|---|---|
| **12 country profiles** | Pick your country: child-protection reporting line, disability, child-protection and data-protection law, exam arrangements, languages and services, plus a 12-country comparison table. Safeguarding prompts everywhere follow the chosen country. |
| **Needs Atlas** | 19 areas of need (dyslexia, dyscalculia, dysgraphia, DCD, ADHD, autism, SLCN, intellectual disability, Down syndrome, Deaf/HoH, blind/low vision, physical, health incl. sickle cell, SEMH, trauma, gifted/2e, multiple/profound, acquired brain injury, and learning gaps that are *not* SEN). Each has signs to notice, Caribbean context (plus Jamaica-specific notes), evidence gathering, Tier 1–3 interventions, classroom and exam accommodations, barriers with removal actions, and home tips. |
| **IEP builder** | Eight steps: learner, team & consent, voice & strengths, present levels, needs & goals, provision, home–school, review & audit. Printable plan with signature lines, and a plain-language **family summary**. |
| **Notes analyser** | Rule-based (keyword and pattern) scan of teacher notes: possible areas of need, grade/reading-age gaps, numerical baselines, strengths, Creole and context cautions, and safeguarding prompts that point to 211. |
| **SMART goal composer and progress monitoring** | 22 goal areas, ~70 observable skills with measures and criteria; flags vague verbs, missing numbers, dates and baselines. Record progress checks and see a chart against an aim line (on track / below the aim line / target reached). |
| **Plan-quality audit** | Scores structure against IDEA (34 CFR §300.320–324), the SEND Code of Practice (England) and Caribbean policy and law. |
| **Services coordination** | Per-learner ledger of referrals (with days waiting), contacts, meetings, documents and a merged timeline; cross-learner dashboard of overdue follow-ups, waiting lists and reviews due; CSV export; an **encrypted transfer file** when a child moves school or island. |
| **Latest updates (every 48 hours)** | Caribbean special education news headlines, collected automatically every 48 hours by a free GitHub Actions job using keyword rules (no AI, no cost), filtered by country and topic. Headlines, sources and links only. Runs at 10:17 UTC every other day; can also be run by hand from the Actions tab. |
| **Inclusion map** | A dynamic world map of SDG indicator 4.a.1(d), the share of schools with adapted infrastructure and materials for students with disabilities (UN SDG Global Database, reported via the UNESCO Institute for Statistics), by education level. A Caribbean close-up adds each CARICOM country's disability-law status and Tallawah news activity, with clickable country panels and a full data table. The data refreshes in the same 48-hour job. Grey means no data reported, not zero. |
| **Research & evidence database** | 45 verified entries: Caribbean studies (Jamaica, Trinidad and Tobago, The Bahamas, Barbados, OECS), regional reports and data (UNESCO GEM, UNICEF, ECLAC, CDB, UWI Centre for Disability Studies, CARICOM, OECS), national policies, and international guidance. Search and filter by country, type and topic; copy citations; download the whole database as CSV or JSON. Each Needs Atlas page shows related evidence. |
| **International practice** | How Tallawah connects to UNESCO, UNICEF, WHO, the World Bank, ECLAC, CDB, CARICOM, the OECS, UWI, the European Agency, CAST, EEF and the What Works Clearinghouse, with a table showing which international guidance shapes each feature. |
| **Functional profile** | Plans can describe a learner's everyday functioning using the 13 domains of the UNICEF / Washington Group Child Functioning Module (descriptive, not a screening test). |
| **Partnership, barriers, standards** | Home–school partnership in Caribbean family life, meeting toolkit, parents' rights, templates; nine barrier types, UDL 3.0, school inclusion self-review; standards crosswalk; services directory. |

## Security and privacy model

- **There is no back end.** Tallawah is static HTML, CSS and JavaScript. GitHub Pages (or any host) only delivers the files. There is no server, database, account, API key, AI model or paid service, so there is nothing to break into and nothing that costs credits.
- **Student records never leave the device.** They are encrypted in the browser with AES-GCM 256; the key is derived from the user's passphrase with PBKDF2-SHA-256 (310 000 iterations) and is never stored. Each teacher's records exist only in their own browser.
- **No outside connections.** A strict Content-Security-Policy (`connect-src 'self'`, `script-src 'self'`) blocks every connection except reading the site's own news file. Fonts are bundled locally. No analytics, cookies or trackers.
- Auto-lock after 20 minutes; encrypted backups; output escaping against HTML injection; CSV formula-injection guard.
- Printed plans and CSV exports are **not** encrypted: treat them as confidential paper records under your country's data-protection law.

See [SECURITY.md](SECURITY.md) for details and how to report a vulnerability.

### "Can I hide the code?"

Because there is no back end, the code holds no secrets: publishing it does not weaken security. If you still prefer the source to be private, keep the GitHub repository **private** and publish the site with a free host that deploys from private repositories (for example Cloudflare Pages or Netlify). GitHub Pages from a private repository needs a paid GitHub plan. The delivered site is still readable in any browser; hiding code is not a security measure.

## Use it

- **Online only:** https://rj952.github.io/tallawah-caribbean-sen/ in any current browser (Chrome, Edge, Firefox or Safari, desktop or mobile). There is nothing to install or download.

## Develop

```bash
node tests/engine.test.mjs      # engine, parser, audit, vault tests (no dependencies)
python3 -m http.server 8000     # preview at http://localhost:8000
```

Content lives in `assets/js/data/` (`needs.js`, `goals.js`, `guide.js`, `countries.js`, `research.js`); the rule engine is `assets/js/engine.js`; the interface is `assets/js/app.js`.

## Standards drawn on

Caribbean: each country's disability, child-protection and data-protection laws (see `countries.js`); CXC special arrangements; CARICOM/OECS education strategies. Jamaica in depth: Disabilities Act 2014 (in force 14 Feb 2022); Ministry of Education Policy on Special Education (revised draft 2017); Child Care and Protection Act 2004; Data Protection Act 2020. England: Children and Families Act 2014 Part 3; SEND Code of Practice 0–25 (2015, updated 2024); 2026 White Paper proposals noted. United States: IDEA (34 CFR Part 300); Section 504; MTSS/RTI. International: UNCRPD Art. 24; UNCRC; Salamanca Statement 1994; SDG 4.5; CAST UDL Guidelines 3.0; Index for Inclusion.

## Help improve it

Country information changes. Educators can correct it through the issue forms on GitHub; see [CONTRIBUTING.md](CONTRIBUTING.md).

## Content status

Content written with AI assistance.

## Licence

Code: MIT ([LICENSE](LICENSE)). Content in `assets/js/data/`: CC BY-NC-SA 4.0. Fonts: Gloock and Atkinson Hyperlegible, SIL Open Font Licence 1.1.
