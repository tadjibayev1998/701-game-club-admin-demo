# 701 Admin Authentication API

This service provides real server-side authentication for the separate Admin demo.

## Security model
- PostgreSQL stores staff accounts and audit records.
- Passwords are Argon2id hashes (never plaintext).
- Two roles only: `admin` and `superadmin`.
- Super Admin-only API authorization is enforced on the server, not only hidden in the browser.
- Access JWTs expire after 15 minutes and are held in browser memory only. Refreshing the page requires signing in again.
- Failed login attempts lock an account for 15 minutes after five consecutive failures.
- Bootstrap credentials are read from environment variables only and are never committed.
- The database port is not published by Docker Compose.

## Local run
1. Copy `.env.example` to repository-root `.env`.
2. Set unique secrets: `JWT_SECRET` (32+ random characters), `POSTGRES_PASSWORD`, and separate 12+ character bootstrap passwords for Admin and Super Admin.
3. Set `CORS_ORIGINS` to the exact origin serving the admin page.
4. Run `docker compose -f docker-compose.auth.yml up -d --build`.
5. Check `http://127.0.0.1:8000/health` and `http://127.0.0.1:8000/docs`.
6. Set `apps/admin-demo/config.js` to the API HTTPS URL, then redeploy the static admin demo.

The bootstrap accounts are created only when their usernames do not already exist. Changing bootstrap environment variables does not rotate existing account passwords.

## API
- `POST /api/auth/login` — JSON username/password, returns short-lived access token and user role.
- `GET /api/auth/me` — current authenticated user.
- `POST /api/auth/logout` — client discards the short-lived token.
- `GET /api/auth/users` — Super Admin only.
- `POST /api/auth/users/admin` — Super Admin only; creates an Admin account.
- `GET /api/auth/audit` — Super Admin only.
- `GET /health` — liveness check.

## Deployment boundary
The backend is not publicly deployed by GitHub Pages. GitHub Pages serves static files only. A separate HTTPS backend host or the club's secured LAN server is required. Do not expose the API over plain public HTTP, and do not put secrets in `config.js`, GitHub files, or the browser.
