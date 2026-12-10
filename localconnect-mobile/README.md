# LocalConnect Mobile

Single React Native + Expo application for both Customers and Service Providers.
The signed-in user's role determines the available navigation experience.

## Requirements
- Node.js LTS
- Expo Go on Android/iOS, or an emulator
- LocalConnect API running and reachable from the device (see `../backend`)

## Setup
```bash
npm install
cp .env.example .env
npx expo start
```

Set `EXPO_PUBLIC_API_URL` in `.env` to your API URL. For a physical phone, use your computer's LAN IP, not `localhost`.

## Backend
Authentication is served by the PostgreSQL + Express API in `../backend`:
```bash
cd ../backend
cp .env.example .env   # set JWT_SECRET
npm install
npm run db:init        # local PostgreSQL cluster on port 5433
npm run migrate
npm run dev            # http://0.0.0.0:9004
```
Endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
Provider listings use `GET` and `POST /api/provider/services` and
`PATCH /api/provider/services/:id`, `PATCH /api/provider/services/:id/status`,
and `DELETE /api/provider/services/:id`. Providers can edit or delete listings
from My Services; service drafts and published listings are stored in PostgreSQL.
See `../backend/README.md` for details.

## Included
- Expo Router route groups for auth, customer and provider
- Signup and login screens backed by the real API (`app/(auth)/login.tsx`, `app/(auth)/register.tsx`)
- Session token stored in SecureStore and restored on launch via `GET /auth/me`
- Role-based route redirect
- Axios API client with bearer token and user-friendly error messages
- Zustand auth store
- TanStack Query provider
- Shared UI components and feature-oriented source folders

## Important
Hiding a screen in the app is not security. The API validates the bearer token on
protected routes; keep authorization checks on the backend and replace the local
JWT secret before deploying anywhere shared.
