# Appora deployment package
## Quick start
1. Install Node.js 18 or newer.
2. Unzip this folder.
3. Run `npm install`.
4. Set `APPORA_ADMIN_KEY` to a strong random value.
5. Run `npm start`.
6. Visit http://localhost:3000

## Host configuration
Node web service, install command `npm install`, start command `npm start`, health check `/healthz`.
Set `APPORA_ADMIN_KEY` in host environment variables.
Ensure persistent storage for `apps.json` and `uploads/`. Without persistent disk, uploaded APKs/icons and catalogue can be lost after redeploy or restart.

## Production caveats
This is a functional prototype, not a fully hardened public marketplace. Before public launch add a database, authentication beyond shared key, upload scanning, rate limits, file-content validation, moderation, HTTPS, backups, privacy policy, terms, and reporting mechanisms. Never distribute APKs without permission.
