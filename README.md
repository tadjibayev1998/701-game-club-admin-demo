# 701 Game Club — Admin Panel Demo

Separate public demo repository for reviewing the 701 Game Club administrator experience. Changes here do not modify the private production repository or mobile app.

## Open the Admin demo

After the GitHub Pages deployment completes, open:

https://tadjibayev1998.github.io/701-game-club-admin-demo/apps/admin-demo/

## Temporary demo logins

These credentials are intentionally public and are only for reviewing the interface:

| Role | Login | Password |
|---|---|---|
| Admin | `yusuf` | `0701demo` |
| Super Admin | `caesar` | `12701demo` |

**Important:** The current demo uses browser-only temporary authentication. It is not secure authentication and does not call the backend. Anyone who can access this public demo can use these credentials. Do not enter real customer data, actual passwords, or sensitive financial information. Demo staff-account creation is kept only in the current page memory and is not persisted to the database.

## Components

- Admin UI: `apps/admin-demo/index.html`
- Browser API client: `apps/admin-demo/auth-api.js`
- API URL setting: `apps/admin-demo/config.js`
- Authentication API: `backend/`
- PostgreSQL + API local stack: `docker-compose.auth.yml`

## Authentication backend (not active in the public demo yet)

- Only two roles: Admin and Super Admin.
- PostgreSQL-backed staff accounts and server-side role checks.
- Argon2 password hashing; no production passwords are committed.
- 15-minute signed access tokens, held in browser memory.
- Five failed attempts trigger a 15-minute account lock.
- Super Admin can create Admin accounts and view authentication audit events.
- Bootstrap accounts and secrets are configured through environment variables, not committed files.

The API tests run in GitHub Actions. The public Pages demo is currently in temporary browser-only mode until a secured backend test environment is configured.

## Local backend

1. Copy `.env.auth.example` to `.env`.
2. Replace every placeholder with unique secrets. Use a URL-safe random `JWT_SECRET` of at least 32 characters and separate 12+ character Admin and Super Admin passwords.
3. Set `CORS_ORIGINS` to the exact origin serving the Admin UI.
4. Run:
   ```bash
   docker compose -f docker-compose.auth.yml up -d --build
   ```
5. Check `http://127.0.0.1:8000/health`.
6. Configure `apps/admin-demo/config.js` to the API URL and serve the demo UI over HTTPS when using a remote API.

The API compose file binds port 8000 to localhost only and does not publish the PostgreSQL port. For remote browser access, put the API behind an HTTPS reverse proxy or deploy it to a secured backend host. Never expose the database or API over public plain HTTP.

## Scope boundary

The backend currently covers authentication, account roles, Admin account creation and auth audit logs. Other dashboard data/actions are still browser-demo state and are not yet backed by this database. No real PC control, payments, or cashier transactions are connected. Nothing here has been copied to the private production repository.
