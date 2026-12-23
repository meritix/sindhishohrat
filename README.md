# Sindhishohrat

A professional social network for Sindhis worldwide — built like LinkedIn, tailored for community.

## Features

- **Auth** — JWT-based signup, login, refresh, and logout
- **Profiles** — headline, about, experience, education, skills, and photo upload
- **Connections** — send, accept, reject, and withdraw connection requests; people suggestions
- **Feed** — create posts, like, comment; paginated feed from your network (Redis-cached)
- **Real-time messaging** — Socket.IO chat, conversation list, unread counts, typing indicators
- **Notifications** — in-app notifications stored in DB, pushed live via Socket.IO
- **Search** — find people by name/headline and posts by content

## Tech Stack

| Layer | Technology |
|---|---|
| Web | React 18 + TypeScript + Vite + Tailwind CSS + React Router + TanStack Query |
| Mobile | React Native + Expo (SDK 51) + Expo Router + TanStack Query |
| Backend | Node.js 20 + NestJS + TypeScript, REST API under `/api/v1` |
| Database | PostgreSQL 16 via Prisma ORM |
| Real-time | Socket.IO (NestJS WebSocket gateway) |
| Cache / Queues | Redis — feed cache, sessions, Socket.IO adapter |
| Auth | JWT access token (15 min) + refresh token (7 days), bcrypt |

## Monorepo Structure

```
/apps
  /web        React + Vite web app
  /mobile     Expo React Native app
  /api        NestJS backend
/packages
  /shared     Shared TypeScript types, Zod schemas, constants, API client
```

## Getting Started

### Prerequisites

- Node.js 20 LTS
- PostgreSQL 16
- Redis

### Setup

```bash
# Install dependencies
npm install

# Copy env file and fill in values
cp apps/api/.env.example apps/api/.env

# Run database migrations
cd apps/api && npx prisma migrate deploy

# Start all services
npm run dev -w apps/api     # API → http://localhost:4000
npm run dev -w apps/web     # Web → http://localhost:5173
npm run start -w apps/mobile  # Mobile (scan QR with Expo Go)
```

### Environment Variables (`apps/api/.env`)

```
DATABASE_URL="postgresql://<user>@localhost:5432/ss_db"
REDIS_URL="redis://localhost:6379"
JWT_ACCESS_SECRET="change-me"
JWT_REFRESH_SECRET="change-me-too"
PORT=4000
WEB_URL="http://localhost:5173"
```

For mobile, set `EXPO_PUBLIC_API_URL="http://<your-local-ip>:4000"` in `apps/mobile/.env`.

## API Overview

All endpoints are under `/api/v1`. Every mutating endpoint requires a JWT Bearer token.

| Module | Endpoints |
|---|---|
| Auth | `POST /auth/signup`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` |
| Users | `GET /users/me`, `PATCH /users/me`, `GET /users/:id`, experience, education, skills, photo |
| Connections | send, accept, reject, withdraw, list, pending, suggestions, status |
| Posts | create, delete, like/unlike, comment, delete comment, paginated feed |
| Messages | conversations, messages (cursor-paginated), mark read; Socket.IO on `/chat` |
| Notifications | list, unread count, mark read, mark all read |
| Search | `GET /search/people?q=`, `GET /search/posts?q=` |

## Socket.IO Events

Namespace: `/chat`. Authenticate via `auth: { token }` in the handshake.

| Event | Direction | Description |
|---|---|---|
| `message:send` | Client → Server | Send a message |
| `message:new` | Server → Client | Incoming message |
| `typing:start` / `typing:stop` | Client → Server | Typing indicators |
| `notification:new` | Server → Client | Live notification push |

## Scripts

```bash
npm test -w apps/api        # API tests
npm test -w apps/web        # Web tests
npm run lint                # Lint all packages
npx prisma studio           # Prisma Studio (run from apps/api)
```

## License

MIT
