# Mehr Matrimonial

A Next.js App Router application with seven server-rendered public pages, an admin login, business settings, page editing and edit history. Use the directory containing this package.json as the project root.

## Run locally

Use Node 24.x. Run `npm ci` and `npm run dev`. Open http://localhost:3000/admin. On first development startup the app writes a random password to .env.local. The default username is admin. Development uses data/mehr.sqlite. Keep your existing .env.local and data directory private when replacing the application code.

## Configure deployment

| Setting                                 | Value                                                                                                                                                                        |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SITE_URL                                | Exact canonical HTTPS origin, such as https://your-domain.example. Set for production.                                                                                       |
| ADMIN_PASSWORD                          | A unique password of 16 or more characters.                                                                                                                                  |
| SESSION_SECRET                          | An independent random secret of at least 32 characters. Generate with `openssl rand -hex 32`. Share the same value across instances in one environment.                      |
| TURSO_DATABASE_URL and TURSO_AUTH_TOKEN | URL and read/write token for a dedicated Turso database. Required on Vercel. All application instances in one environment must use the same database.                        |
| DEPLOY_ENV                              | On non-Vercel hosts set production or staging. Staging suppresses indexing. Vercel uses VERCEL_ENV.                                                                          |
| ADMIN_ORIGINS                           | Comma-separated additional exact HTTPS origins used for admin access. Prefer signing in on one canonical hostname. Vercel's generated deployment URL is also permitted.      |
| ADMIN_USERNAME                          | Optional login name.                                                                                                                                                         |
| TRUST_PROXY_IP_HEADER                   | For self-hosted deployments set the IP header your reverse proxy **overwrites** on every request. Restrict direct backend access. Without it login attempts share one quota. |
| ADMIN_TOTP_SECRET                       | Optional Base32 authenticator secret for a six-digit, 30-second TOTP. Enroll the admin in the same secret using a private channel before enabling.                           |
| AUTH_ALERT_URL                          | Optional private HTTPS webhook for successful sign-ins.                                                                                                                      |
| DATA_DIR                                | Alternative storage for one self-hosted Node instance on a mounted durable volume. Example /var/lib/mehr.                                                                    |

### Vercel

1. Create separate Turso databases for production and preview. Set each database URL, token and independent admin credentials in the matching Vercel environment. Use trusted branches for previews that receive credentials.
2. Import the GitHub repo, select **Next.js**, the folder containing package.json, Node **24.x**, install command **npm ci** and build command **npm run build**. Use the framework's default output. The build command runs the configuration and database preflight on Vercel.
3. Add the custom domain and the DNS records shown by Vercel. Configure the preferred hostname and redirect its aliases. Set SITE_URL, deploy, then run the release checks below. Environment changes require a new deployment.

### Hostinger or another Node host

Use a plan that runs full-stack Next.js on Node 24, or a VPS/container with HTTPS termination. Configure the variables above, then run:

```sh
npm ci
npm run build
npm start
```

Use the platform-assigned PORT. Keep the process supervised and restart it after host reboots. On a VPS, forward the external host and scheme, overwrite the trusted client IP header, redirect HTTP to HTTPS, and keep the backend port private. The Dockerfile builds with `docker build -t mehr .`; supply runtime environment variables when starting the container. When using DATA_DIR, mount a durable directory writable by the container's node user. Never use ephemeral filesystem storage for production data. Check the specific plan for SSR support, node version, outbound HTTPS, quotas and restart behavior.

## Existing site migration and rollback

1. Back up the current database before changing storage. For older disk installs stop writes briefly and use SQLite backup tooling or take a consistent offline copy of the database and its journal files.
2. Using the **new** code with only DATA_DIR pointing to that working copy and with Turso variables unset, run `npm run db -- export content.json`. With the destination environment configured, run `npm run db -- import content.json` to validate, then `npm run db -- import content.json --apply` to merge. Shell environment takes precedence over .env.local. Use separate working directories or env files to avoid selecting the wrong database. Export includes brand settings, logo and page content. Admins sign in again after switching.
3. Run `npm run preflight` and test reads and saves on staging. Stop edits while switching traffic and retain the original database. Missing records use bundled defaults. Existing records keep their values.
4. For a failed release, route traffic back to the last compatible deployment and matching database. If reverting to an older filesystem-only version, use its matching disk backup. Reconcile edits made after cutover before reopening the old editor.

## Content and enquiries

/admin controls the logo, brand name, phone, email, address, hours, site theme and WhatsApp colors. /admin/seo controls each page's title, description, heading, introduction, body, related topics and sharing image. The home editor accepts approved reviews, one per line. Blank reviews hide the section. Built-in editorial sections are in src/views, with service text in shared/pages.js. Add photographs in public/assets and update the shared image allowlist for new social images.

/admin/history restores a previous saved version. Stale saves are rejected. Download an unsaved draft before reloading to compare changes. If your session expires, sign in again in a second tab. Sessions last eight hours. Rotating the password or session secret across all replicas invalidates active sessions.

The contact form prepares a WhatsApp or email draft. The visitor finishes sending in the chosen app. The website has no enquiry inbox and stores no enquiry messages. Configure a real business destination and send a test message to it before promotion. The bureau owns the privacy notice, retention and deletion arrangements for messages received there.

## Release checks

```sh
npm ci
npm run lint
npm test
npm run build
npm run test:production
npx playwright install --with-deps chromium firefox webkit
npm run test:browser
npm audit --omit=dev
npm run check:live -- https://your-domain.example --launch
```

Local acceptance tests use disposable storage. The browser suite uses two production processes behind a local HTTPS proxy and checks reflow at ten widths plus automated accessibility rules. CI runs these commands on pushes and pull requests. Require the verify check in GitHub branch protection and promote a staging build only after tests pass. The live check is read-only. On staging, sign in, edit a page, verify in a fresh browser, redeploy, verify again and restore the prior text. On the real domain check HTTPS redirects, login/save/logout, WhatsApp/email receipt, accessibility with keyboard and assistive tech, workability on actual mobile devices, and correct canonical/sitemap before submitting to Search Console.

## Monitoring, backups and recovery

Monitor /api/health and a public page externally. Readiness returns 503 if storage fails. Public pages can use the last content held by the process or bundled defaults on a cold start. Admin writes and session checks require storage. Logs include a reference ID for dependency errors. Configure provider email alerts for uptime, errors, function duration, database growth, billing, backup failures and domain renewal. Measure traffic and page performance on your chosen host.

Use database-provider backups and test a complete restore to a separate database. In addition, the included maintenance workflow exports business content, encrypts it with AES-256-GCM, tests recovery on a temporary database and retains the encrypted GitHub artifact for 30 days. Enable it by setting repository variable ENABLE_MEHR_BACKUPS=true and setting TURSO_DATABASE_URL, TURSO_AUTH_TOKEN and BACKUP_KEY (generate with openssl rand -hex 32) in the **maintenance** GitHub environment. Keep an independent protected copy of the recovery key. Trigger the workflow manually once and confirm the artifact can be recovered. This content backup excludes sessions and audit logs. Disk-only hosts must schedule their own backup and `npm run db -- cleanup` timer. Cleanup removes expired sessions/rate counters, authentication events older than 30 days and content history older than 90 days.

To decrypt an artifact run `node scripts/backup-crypto.js open content.aes restored.json` with its BACKUP_KEY, then validate and import on a clean staging database. Protect and remove decrypted snapshots after use. Restrict production dashboard access, enable account MFA and record the operations owner. For an admin recovery rotate the password, session and optional TOTP secrets in the host dashboard and redeploy. For suspected database-token exposure rotate it at the provider, update the host and backup workflow, and check readiness. Confirm hosting, privacy, licensing, business claims and contact details with the client before enabling public traffic.

## Checklist handover

| Checklist areas | Covered in this release | Evidence still needed on the chosen host |
| --- | --- | --- |
| 1–4. Runtime, persistence, login, hosting | Shared database adapter, deployment preflight, HTTPS multi-instance login/save/logout tests, cold database outage test, Docker and Node setup | Production runtime logs for the original 500, managed database token and latency, clean deployment, reboot/redeploy persistence and working domain aliases |
| 5–6. Security and editor | Protected pages and APIs, session revocation, CSP, input and image validation, conflict rejection, saved history and draft recovery | Configure real credentials, trusted proxy, optional MFA/alerts and least-privilege access. Exercise recovery with the actual administrator |
| 7–9. Enquiries, layout, accessibility | Explicit external delivery draft, responsive route checks, automated accessibility tests | Test delivery to the client’s real account, physical phone keyboards, screen readers, touch navigation and approved theme contrast |
| 10–11. Performance and media | Request-scoped public data reads, bounded remote requests, bundled WebP photos, decoded logo validation | Measure real visitor performance, concurrent load, database and host quotas. Approve image rights and check the client’s logo on their devices |
| 12–13. SEO and recovery | Seven public routes, page metadata, sitemap, preview indexing controls, approved-reviews editor, error boundaries and readiness probes | Approve business copy, verify live canonicals, indexing and Search Console ownership, configure external monitoring |
| 14–16. CI, operations and release | Repeatable tests, encrypted content backup and restore workflow, deployment and rollback instructions | Enable CI release checks, backups and uptime alerts, perform a staging rollback, record a technical owner and production acceptance |
