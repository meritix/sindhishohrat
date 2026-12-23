# Project: Sindhishohrat (SS) — professional social network (LinkedIn-style)

Short name "SS" — use it for package names (`@ss/web`, `@ss/mobile`, `@ss/api`, `@ss/shared`).

A professional networking platform where users create profiles, connect with
others, post updates, comment/like, message in real time, and get notifications.
Available on web and mobile (iOS/Android).

## Tech stack
- **Web:** React 18 + TypeScript + Vite, React Router, TanStack Query, Tailwind CSS
- **Mobile:** React Native + Expo (SDK latest) + Expo Router, TanStack Query
- **Backend:** Node.js 20 LTS + NestJS (TypeScript), REST API under `/api/v1`
- **Database:** PostgreSQL 16 via Prisma ORM
- **Real-time:** Socket.IO (NestJS gateway) for chat, typing indicators, online status, live notifications
- **Cache / queues:** Redis — caching feeds and profiles, sessions/rate limits, Socket.IO adapter, BullMQ jobs
- **Auth:** JWT access token (short-lived) + refresh token; bcrypt password hashing
- **Validation:** class-validator DTOs on the API; Zod for shared types used by web/mobile
- **Testing:** Jest (API unit + e2e with Supertest), Vitest + React Testing Library (web)

## Monorepo structure (npm workspaces)
```
/apps
  /web        React + Vite web app
  /mobile     Expo React Native app
  /api        NestJS backend
/packages
  /shared     shared TypeScript types, Zod schemas, constants, API client
```

### API module layout (apps/api/src)
```
/auth           signup, login, refresh, logout
/users          profiles, experience, education, skills
/connections    connection requests, accept/reject, followers
/posts          posts, comments, likes, feed
/messages       conversations, messages (REST history + Socket.IO gateway)
/notifications  in-app notifications (stored + pushed via socket)
/search         people and post search
/common         guards, interceptors, filters, pipes
/prisma         PrismaService
/redis          RedisService
```
Each module: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`. Business
logic lives in services, never in controllers or gateways.

## Commands
- Install everything: `npm install` (repo root)
- API: `npm run dev -w apps/api` → http://localhost:4000
- Web: `npm run dev -w apps/web` → http://localhost:5173
- Mobile: `npm run start -w apps/mobile` (scan QR with Expo Go)
- DB migrate: `npx prisma migrate dev --name <change>` (in apps/api)
- Prisma Studio: `npx prisma studio` (in apps/api)
- Tests: `npm test -w <workspace>`; Lint: `npm run lint`

## Environment (apps/api/.env)
```
DATABASE_URL="postgresql://<mac-username>@localhost:5432/ss_db"
REDIS_URL="redis://localhost:6379"
JWT_ACCESS_SECRET="change-me"
JWT_REFRESH_SECRET="change-me-too"
PORT=4000
WEB_URL="http://localhost:5173"
```
Mobile talks to the API by the Mac's local IP (not localhost) — set
`EXPO_PUBLIC_API_URL="http://<mac-ip>:4000"` in apps/mobile/.env.

## Coding rules
- TypeScript strict mode everywhere; no `any` without a comment explaining why.
- Shared types/schemas go in `packages/shared` — never duplicate them in web and mobile.
- API responses: `{ data, meta? }` on success, `{ error: { code, message } }` on failure.
- Paginate every list (feed, comments, messages) with cursor-based pagination.
- Every endpoint that changes data needs an auth guard and DTO validation.
- Cache read-heavy data in Redis with clear TTLs; invalidate on writes.
- Socket events are named `domain:action` (e.g. `message:new`, `typing:start`).
- Never build SQL by string concatenation; use Prisma.
- Secrets only in `.env` files (git-ignored); keep `.env.example` files current.
- Images/uploads: store files outside the DB (local `uploads/` in dev, S3-compatible later); DB keeps only URLs.

## Workflow for Claude
- For anything touching more than 2 files, show a plan first and wait for approval.
- Build one feature at a time, in this order per feature:
  Prisma schema → migration → service → controller/gateway → shared types → web UI → mobile UI.
- Run tests and lint after changes; fix failures before saying "done".
- Ask before changing the database schema of an existing feature, adding packages, or changing auth.
- Commit after each working feature with a clear message.

## Build order (MVP first)
1. Monorepo skeleton, health check, DB + Redis connected
2. Auth (signup/login/refresh) on web and mobile
3. Profiles (headline, about, experience, education, skills, photo)
4. Connections (send/accept/reject, list)
5. Posts + feed (create, like, comment; feed from connections, cached in Redis)
6. Real-time messaging (Socket.IO, conversation list, unread counts)
7. Notifications (in-app, live via socket)
8. Search (people, posts)
9. Later: jobs, company pages, push notifications, admin/moderation
