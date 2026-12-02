# LocalConnect API

Production-shaped-but-small REST API for LocalConnect authentication, built with
Express, TypeScript and PostgreSQL.

## Endpoints

| Method | Path                 | Auth | Body                                   | Response              |
| ------ | -------------------- | ---- | -------------------------------------- | --------------------- |
| GET    | `/health`            | -    | -                                      | `{ status, database }`|
| POST   | `/api/auth/register` | -    | `{ name, email, password, role? }`     | `{ user, token }`     |
| POST   | `/api/auth/login`    | -    | `{ email, password }`                  | `{ user, token }`     |
| GET    | `/api/auth/me`       | JWT  | -                                      | `{ user }`            |
| POST   | `/api/auth/logout`   | -    | -                                      | `{ success: true }`   |

`role` is `CUSTOMER` (default) or `PROVIDER`. Errors are returned as
`{ message, errors?: [{ field, message }] }` with a matching HTTP status
(`400` validation, `401` bad credentials, `409` duplicate email, `500` unexpected).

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
   │  └─ health.controller.ts   # /health route
   ├─ services/           # core logic
   │  ├─ auth.service.ts        # signup, login, current user
   │  ├─ health.service.ts      # health check
   │  └─ catlogdb.ts            # catalog of all tables (created at startup)
   ├─ repositories/       # data access (SQL)
   │  └─ user.repository.ts     # users table queries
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
cp .env.example .env          # then set JWT_SECRET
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

`src/services/catlogdb.ts` is the catalog of every table and creates them all at
startup: `users`, `providers`, `services`, `bookings`, `payments`, `saved_providers`
and `notifications`, with foreign keys, check constraints and indexes. The DDL is
idempotent (`IF NOT EXISTS`), so booting the app is always safe.

Only `users` is wired to endpoints today; the rest of the schema is ready for the
bookings, provider, services, payments and notifications features.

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
- Add rate limiting on `/auth/login` and `/auth/register`.
