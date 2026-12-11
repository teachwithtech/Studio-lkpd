# Security notes — Studio LKPD Personal 3.2

- No login is implemented by design. Keep deployment private/closed; anyone with the app URL can invoke AI endpoints.
- API keys must remain server-side in Vercel Environment Variables.
- The in-memory per-IP limiter is best-effort only, not durable or shared across serverless instances.
- Before public use, add an access gate/authentication, durable rate limiting, CAPTCHA/anti-abuse, origin controls, and cost monitoring.
- Worksheet history and edited preview snapshots are stored in browser localStorage, are device/browser-specific, and are not encrypted or synced. Clearing browser data can erase them. Avoid shared/public devices for confidential student information.
