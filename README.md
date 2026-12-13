# 701 Game Club — Admin Panel Demo

Separate demo repository for reviewing the 701 Game Club administrator experience. Changes here do not modify the private production repository or mobile app.

## Components
- Admin UI: `apps/admin-demo/index.html`
- Browser API client: `apps/admin-demo/auth-api.js`
- API URL setting: `apps/admin-demo/config.js`
- Authentication API: `backend/`
- PostgreSQL + API local stack: `docker-compose.auth.yml`

## Authentication implementation
- Only two roles: Admin and Super Admin.
- PostgreSQL-backed staff accounts and server-side role checks.
- Argon2 password hashing; no passwords embedded in browser code.
- 15-minute signed access tokens, held in browser memory.
- Five failed attempts trigger a 15-minute account lock.
- Super Admin can create Admin accounts and view authentication audit events.
- Bootstrap accounts and secrets are configured through environment variables, not committed files.

## Test before deployment
GitHub Actions runs API tests, Python compilation and Admin UI/auth-client validation. Do not deploy until all checks pass.

## Local backend
1. Copy `.env.auth.example` to `.env`.
2. Replace every placeholder with unique secrets. Use a URL-safe random `JWT_SECRET` of at least 32 characters and separate 12+ character Admin and Super Admin passwords.
3. Set `CORS_ORIGINS` to the exact origin serving the Admin UI.
4. Run:
   ```bash
   docker compose -f docker-compose.auth.yml up -d --build
   ```
5. Check `http://127.0.0.1:8000/health`.
6. Set `apps/admin-demo/config.js` to the API URL and serve the demo UI over HTTPS when using a remote API.

The API compose file binds port 8000 to localhost only and does not publish the PostgreSQL port. For remote browser access, put the API behind an HTTPS reverse proxy or deploy it to a secured backend host. Never expose the database or API over public plain HTTP.

## Important scope boundary
The backend currently covers authentication, account roles, Admin account creation and auth audit logs. Other dashboard data/actions are still browser-demo state and are not yet backed by this database. No real PC control, payments, or cashier transactions are connected. This authentication branch is not deployed to GitHub Pages or the private production repository.
