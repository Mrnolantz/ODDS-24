# ODDS 24 — Football never stops.
Vanilla HTML/CSS/JS football info + community app (v1 demo). No build step, no dependencies.

## Run (Termux)
    pkg install python
    cd odds24 && python -m http.server 8080
Open http://localhost:8080 in Chrome (use localhost or HTTPS — demo login needs it). Add to Home screen to install.

## Demo logins (password: demo1234)
amina@odds24.demo · juma@odds24.demo · admin@odds24.demo (admin → admin.html)
Footer link "Reset demo data" restores the seed.

## Files
index.html (public site, hash routes) · admin.html · css/styles.css · js/data.js (seed) · js/store.js (models, validation, permissions + Api seam) · js/ui.js · js/app.js (pages) · js/admin.js · sw.js · manifest.json

## Going to production
- Replace `Api.matches()` in store.js with a licensed football scores API call.
- Replace each `Store` method with an authenticated backend endpoint; enforce permissions (including admin) on the server.
- Demo auth (salted SHA-256 in localStorage) and the admin check are browser-side only and NOT secure.
- All scores here are simulated. Predictions are entertainment only — no betting or wallets.
