# Community Platform

A full-stack starter for a community forum with real-time chat and AI-assisted moderation suggestions.

## Stack

- `apps/web`: Next.js App Router, React, and Socket.IO client
- `apps/api`: NestJS, Prisma, PostgreSQL, Socket.IO, and Redis pub/sub
- Moderation suggestions use an optional OpenAI-compatible chat-completions endpoint

The public feed is server-rendered, and its API uses cursor pagination with database indexes. Chat messages are persisted before they are broadcast.

## Requirements

- Node.js 20+
- npm 10+
- Docker Desktop (or local PostgreSQL and Redis)

## Local setup

1. Copy `apps/api/.env.example` to `apps/api/.env` and set a random `JWT_SECRET` of at least 32 characters. Copy `apps/web/.env.example` to `apps/web/.env.local`.
2. Start the backing services: `docker compose up -d`.
3. Install packages: `npm install`.
4. Generate the Prisma client and apply the initial migration:

   ```sh
   npm run db:generate
   npm run db:migrate
   ```

5. Start the API and web app: `npm run dev`.
6. Open `http://localhost:3000`.

The API listens on port 3002 by default to avoid colliding with other local projects. Register from `/login`, create posts from the home feed, and join the `general` room at `/chat`. If your PostgreSQL server uses a non-default port, update `DATABASE_URL` in `apps/api/.env`.

For example, if PostgreSQL listens on port `1374`, use `postgresql://<user>:<password>@localhost:1374/<database>?schema=public` for `DATABASE_URL`. Do not commit the real `.env` file or share its password.

## AI moderation

Set `MODERATION_API_URL`, `MODERATION_API_KEY`, and `MODERATION_MODEL` in `apps/api/.env` to an OpenAI-compatible chat-completions service to enable `/api/moderation/suggest`. When configured, submitted content is sent to that endpoint for a suggestion. The endpoint does not publish or remove content. If no provider is configured, the API reports that moderation is unavailable rather than returning a fabricated result.

## API outline

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/posts?take=20&cursor=<post-id>`, `POST /api/posts`
- `POST /api/moderation/suggest` (Bearer token required)
- Socket.IO events: `room:join`, `message:send`, `message:new`

## Before production

Configure HTTPS and a restricted CORS origin, use managed secrets and database backups, add email verification/password recovery, establish chat room membership rules, and review privacy/retention for content sent to a moderation provider. The starter currently exposes a single public `general` chat room.
