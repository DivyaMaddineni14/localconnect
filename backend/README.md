# LocalConnect API

Production-shaped-but-small REST API for LocalConnect authentication, built with
Express, TypeScript and PostgreSQL.

## Endpoints

| Method | Path                 | Auth | Body                                   | Response              |
| ------ | -------------------- | ---- | -------------------------------------- | --------------------- |
| GET    | `/health`            | -    | -                                      | `{ status, database }`|
| POST   | `/api/auth/register` | -    | `{ name, email, password, role? }`     | `{ user, token }`     |
| POST   | `/api/auth/login`    | -    | `{ email, password }`                  | `{ user, token }`     |
| POST   | `/api/auth/forgot-password` | - | `{ email }` | Generic confirmation message |
| POST   | `/api/auth/verify-reset-code` | - | `{ email, code }` | `{ resetToken }` |
| POST   | `/api/auth/reset-password` | - | `{ resetToken, password }` | Password reset confirmation |
| GET    | `/api/auth/me`       | JWT  | -                                      | `{ user }`            |
| POST   | `/api/auth/logout`   | -    | -                                      | `{ success: true }`   |
| GET    | `/api/provider/services` | Provider JWT | - | `{ services }` |
| POST   | `/api/provider/services` | Provider JWT | Provider service fields | `{ service }` |
| PATCH  | `/api/provider/services/:id` | Provider JWT | Updated provider service fields | `{ service }` |
| PATCH  | `/api/provider/services/:id/status` | Provider JWT | `{ status: "published" \| "paused" }` | `{ service }` |
| DELETE | `/api/provider/services/:id` | Provider JWT | - | `204 No Content` |

`role` is `CUSTOMER` (default) or `PROVIDER`. Errors are returned as
`{ message, errors?: [{ field, message }] }` with a matching HTTP status
(`400` validation, `401` bad credentials, `409` duplicate email, `500` unexpected).

Password reset codes are sent over SMTP and expire after 10 minutes. Codes are
single-use, limited to five verification attempts, and can be resent once per
minute. After OTP verification, the API issues a short-lived reset token used by
the reset-password endpoint. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`,
`SMTP_PASSWORD`, and `SMTP_FROM` in the backend `.env`; `SMTP_SECURE=true`
enables implicit TLS. The API stores only code/token hashes and returns the same
confirmation for known and unknown email addresses.

## Project structure

A layered, scalable layout where each folder has one responsibility:

- **controllers/** — routing and request/response handling (no business logic)
- **services/** — core business logic (no HTTP concerns)
- **repositories/** — data access and SQL (no business rules)
- **middleware/** — reusable Express middleware (auth guard)
- **routes.ts** — the single place where every route is registered

```
backend/
├─ scripts/
│  └─ db.sh               # local PostgreSQL cluster lifecycle (port 5433)
└─ src/
   ├─ main.ts             # process entry: creates tables, boots the server
   ├─ app.ts              # Express app factory (middleware + routes)
   ├─ routes.ts           # central route registry
   ├─ env.ts              # typed environment access (.env loading)
   ├─ db.ts               # pg connection pool
   ├─ http.ts             # HttpError, asyncHandler, error/not-found handlers
   ├─ types.ts            # shared domain types
   ├─ controllers/        # routing only
   │  ├─ auth.controller.ts     # /api/auth routes + validation
   │  ├─ provider-services.controller.ts
   │  └─ health.controller.ts   # /health route
   ├─ services/           # core logic
   │  ├─ auth.service.ts        # signup, login, current user
   │  ├─ health.service.ts      # health check
   │  ├─ provider-services.service.ts
   │  └─ catlogdb.ts            # catalog of all tables (created at startup)
   ├─ repositories/       # data access (SQL)
   │  ├─ user.repository.ts
   │  ├─ provider-service.repository.ts
   │  └─ password-reset.repository.ts
   └─ middleware/
      └─ auth.ts                # bearer-token guard
```

**Dependency direction**: `controller → service → repository → database pool`.
Controllers only route and translate requests/responses; services hold the
business rules; repositories own the SQL. To add a feature, create a controller,
a service and (if it needs data) a repository, then mount the controller once in
`routes.ts`.

## Setup

```bash
cd backend
cp .env.example .env          # set JWT_SECRET and SMTP settings for password reset
npm install
npm run db:init               # creates ./.pgdata and the localconnect database
npm run dev                   # starts API and creates all tables on boot
```

`npm run db:init` starts a self-contained PostgreSQL cluster on port **5433** with
`trust` auth for the `localconnect` user, so it never touches an existing
PostgreSQL install. Manage it with `npm run db:start`, `npm run db:stop`,
`npm run db:status` and `npm run db:reset`.

### Using an existing PostgreSQL server instead

Point `DATABASE_URL` at your own server and start the app — `services/catlogdb.ts`
creates every table automatically on boot.

## Schema

`src/services/catlogdb.ts` creates the `users`, `password_reset_tokens`, and
`provider_services` tables at startup. The provider-services table stores each
listing's category, service name, description, inclusions, optional photo data
URL, price and pricing type, duration, extra charges, service-area label and map
coordinates/radius, available days, working hours, publication status, and
timestamps. Listings belong to their provider's user row and are deleted when
that account is deleted. The DDL is idempotent (`IF NOT EXISTS`).

The authentication endpoints use `users` and `password_reset_tokens`; provider
listing endpoints use `provider_services`.

## Quick check

```bash
curl -s http://127.0.0.1:9004/health
curl -s -X POST http://127.0.0.1:9004/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"secret123","role":"PROVIDER"}'
```

## Notes for production
- Replace `JWT_SECRET`, restrict `CORS_ORIGIN`, and serve behind HTTPS.
- Add refresh tokens / revocation if you need logout to invalidate tokens.
- Add rate limiting on login, registration, and password reset endpoints.
