# Deploy Appora

## Deployment checklist
- Push the project to a private GitHub repository.
- Deploy as a Node.js web service (or Docker service).
- Build/install command: `npm install`
- Start command: `npm start`
- Set environment variable `APPORA_ADMIN_KEY` to a long random secret.
- Use `/healthz` as health check if the host supports it.
- Configure persistent storage for the `uploads/` directory and `apps.json`, or migrate these to object storage/database before relying on the service.

## No-card hosting notes
Hosting provider free tiers and requirements change frequently. The app can be deployed on a Node-compatible host such as Render's free web service if the account allows it, but free services may sleep and ephemeral disk may erase uploads on redeploy. Verify the provider's current terms before launch.

## Important security work before public launch
This starter has a basic admin-key header check and is not hardened for production. Add admin login, rate limiting, file type/content validation, APK malware scanning, persistent storage, database, privacy policy and terms. Avoid uploading apps unless you have distribution rights.
