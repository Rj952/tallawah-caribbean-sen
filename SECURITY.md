# Security and privacy

## Architecture
Tallawah is a static client-side application. It has no server, database, user accounts, API keys, third-party scripts, analytics or AI service. The host (e.g. GitHub Pages) serves files only and never receives student data.

## Data at rest
- Records are stored in the browser's `localStorage` as a single encrypted envelope: `{ app, v, kdf, iter, salt, iv, ct }`.
- Encryption: AES-GCM, 256-bit key, random 96-bit IV per save (Web Crypto API).
- Key derivation: PBKDF2-SHA-256, 310 000 iterations, random 128-bit salt. Minimum passphrase length 12.
- The passphrase and key are held only in memory while unlocked. Locking (manual, or after 20 minutes idle) discards them.
- There is no passphrase recovery by design. Users should keep encrypted backups.

## Data in transit
Student data: none. `Content-Security-Policy: connect-src 'self'` lets the page request files only from its own site (it reads `assets/data/news.json` for Latest updates) and blocks every other connection. Fonts, scripts and styles load only from the same origin.

## Latest updates collector
A GitHub Actions job (`.github/workflows/news.yml`) runs every 48 hours on GitHub's servers. It reads public news headlines, applies keyword rules (`scripts/fetch_news.py`, no AI), and commits headlines, sources, dates and links only. It never touches student data.

## Other protections
- All user text is HTML-escaped before rendering; no `eval`, no inline scripts or event handlers.
- CSV exports prefix cells beginning with `= + - @` to prevent spreadsheet formula injection.
- Nothing is cached for offline use; the tool is used online at its web address.

## Limits (read these)
- Anyone with access to an **unlocked** session can read the records. Lock before leaving the device.
- Malware or a malicious browser extension on the device can defeat any browser-based protection.
- Printed plans and CSV exports are unencrypted.
- A meta-tag CSP cannot set `frame-ancestors`; if self-hosting, also send CSP and `X-Frame-Options: DENY` as HTTP headers.

## Data protection
Schools are responsible for student data under their country's data-protection law (for example Jamaica's Data Protection Act 2020 or Barbados's Data Protection Act 2019). Use Tallawah within your school's data-protection policy: collect the minimum, obtain consent, and restrict access.

## Reporting a vulnerability
Please open a private security advisory on the repository (Security → Report a vulnerability) rather than a public issue.
