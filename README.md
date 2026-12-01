# Appora Store — starter

Arabic RTL Android app store starter with frontend, upload form and lightweight Express server.

## Run
1. Install Node.js 18+
2. In this folder run: `npm install`
3. Run: `npm start`
4. Open `http://localhost:3000`

## Admin
Open the "لوحة الإدارة" button. Default key: `change-this-admin-key`.
**Change the key before deployment** by setting environment variable `APPORA_ADMIN_KEY`.

## Important before public launch
This is a starter project, not a production-grade app marketplace. Before publishing publicly, add secure administrator authentication, moderation and malware scanning of APK uploads, backups, privacy policy, terms, rate limits, HTTPS, and storage/CDN. Upload limit is 300 MB. APK files should only be distributed when you have the rights to publish them.
