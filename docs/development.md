# Development Guide

Monorepo for the **Tap-to-Earn** Telegram game. See [SPEC.md](SPEC.md) for the design.

## Prerequisites

- Node ≥ 20, **pnpm** ≥ 11
- **MongoDB** (local or [Atlas](https://www.mongodb.com/atlas)) — the app connects to `mongodb://127.0.0.1:27017/tap` by default
- **Redis** (optional locally) — the leaderboard falls back to MongoDB without it

## Setup

```bash
pnpm install
pnpm build:shared                        # build @tap/shared (apps import it)
cp apps/api/.env.example apps/api/.env    # fill in as needed (works with defaults locally)
pnpm --filter @tap/api seed               # GameConfig + admin (admin@tap.local / admin12345) + sample tasks
```

## Run

```bash
pnpm dev          # api :4000 · miniapp :5173 · admin :5174 (parallel)
# or individually:
pnpm dev:api
pnpm dev:miniapp
pnpm dev:admin
```

- **Game** → open the miniapp at `http://localhost:5173`. Outside Telegram it uses a stable *dev* identity (localStorage), so you can play in a normal browser.
- **Admin** → `http://localhost:5174`, log in with the seeded admin.
- Inside Telegram, the miniapp verifies real `initData`; set `BOT_TOKEN` for that path.

## Layout

```text
apps/
  miniapp/   game (React 19 + Vite + Tailwind v4 + shadcn + zustand + TanStack Query)
  admin/     admin panel (React 19 + Vite + Tailwind v4 + React Router + TanStack Query)
  api/       Express 5 + Mongoose + ioredis + grammY (bot in-process)
    src/
      models/     User, GameConfig, AdminUser, Task
      services/   config, user, game, social, task, leaderboard, admin, broadcast
      routes/     auth, game, tasks, referrals, leaderboard, admin, health
      middleware/ auth (JWT), rateLimit, error
      lib/        auth (initData verify + JWT + scrypt), db, redis
      bot/        grammY bot (/start → Play WebApp button)
packages/
  shared/    @tap/shared — Zod schemas + TS types + the pure game engine
```

## The game engine

All economy math lives once in [`packages/shared/src/index.ts`](../packages/shared/src/index.ts)
(`effectiveStats`, `computeEnergyNow`, `computeOfflineEarnings`, `dailyPreview`) and is used by
**both** the server (authoritative) and the client (local prediction). The server never trusts
client-sent balances — see [SPEC §3](SPEC.md#3-server-authoritative-engine--anti-cheat-critical).

## Verify (curl)

```bash
# dev login → token
TOKEN=$(curl -s -X POST localhost:4000/auth/telegram -H 'Content-Type: application/json' \
  -d '{"devUser":{"id":42,"first_name":"Dev"}}' | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>process.stdout.write(JSON.parse(d).token))")
curl -s localhost:4000/game/state -H "Authorization: Bearer $TOKEN"
curl -s -X POST localhost:4000/game/tap -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"taps":50}'
```
