Auth feature module.

- `types.ts` — DTOs shared with the API (`AuthUser`, `AuthSession`, `LoginInput`, `RegisterInput`)
- `api.ts` — calls to `POST /auth/login`, `POST /auth/register` and `GET /auth/me`

Screens live in `app/(auth)`, session state lives in `src/store/auth-store.ts`, and
the axios client (base URL, bearer token header, error messages) lives in
`src/services/api.ts`.