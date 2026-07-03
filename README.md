# b2-tap-to-earn

**Tap-to-Earn Game** — a Telegram Mini App clicker (Notcoin / Hamster-style) with off-chain `$TAP` coins, built as a pnpm monorepo. Project **B2** of the [Telegram Mastery roadmap](../telegram-mastery/telegram-mastery.md#project-b2--tap-to-earn-game).

📄 **Spec:** [`docs/SPEC.md`](docs/SPEC.md) · 🛠️ [Development](docs/development.md) · 🚀 [Deploy](docs/deploy.md)

## Structure (planned)

```text
apps/
  miniapp/   Game Mini App   (React 19 + Vite + Tailwind v4 + shadcn/ui + @telegram-apps/sdk-react)
  admin/     Admin panel     (React 19 + Vite + Tailwind v4 + shadcn/ui + TanStack Query)
  api/       Backend + game engine (Node + Express + TS + MongoDB + Redis)
             ↳ the Telegram bot (grammY) runs IN-PROCESS here
packages/
  shared/    @b2/shared — Zod schemas + TS types (single source of truth)
```

## What makes it a game (not a form)

The **server owns the truth**: the client only reports taps, the API validates energy and computes coins. See [server-authoritative engine & anti-cheat](docs/SPEC.md#3-server-authoritative-engine--anti-cheat-critical).

## Quick start

```bash
pnpm install
pnpm build:shared                 # build @tap/shared once (apps import it)
cp apps/api/.env.example apps/api/.env   # fill in as needed

pnpm dev                          # api :4000 + miniapp :5173 + admin :5174 in parallel
# or: pnpm dev:api | pnpm dev:miniapp | pnpm dev:admin
```

## Features (all built ✅)

| Area | What's in |
| --- | --- |
| **Auth** | Telegram `initData` → JWT (+ dev identity for browser play); admin email/password → JWT |
| **Tap loop** | Server-authoritative taps, energy with regen, optimistic client + batched sync, anti-cheat cap + rate limit |
| **Upgrades** | Multitap · Energy Limit · Recharge · Auto-Farm (leveled cost tables) + offline earnings |
| **Social** | Referrals (deep-link + bonus), daily streak rewards, tasks (link/invite/balance) |
| **Leaderboard** | Global + weekly — Redis sorted sets, MongoDB fallback |
| **Game UI** | 5-tab Mini App (Tap · Boost · Earn · Friends · Rank), Telegram theme + haptics |
| **Admin** | Dashboard, users (ban/adjust), live economy config editor, task CRUD, broadcast |
| **Bot** | grammY `/start` → **Play** WebApp button; broadcast delivery |

## Status

✅ **All 7 build phases complete** — every app builds/typechecks clean and the API is verified end-to-end (auth, tap+anti-cheat, upgrades, daily/tasks/referrals, leaderboard, admin). Coins are off-chain in B2; the on-chain `$TAP` Jetton + claim come in **B3**.

▶️ **Next:** add a real `BOT_TOKEN`, then deploy (see [docs/deploy.md](docs/deploy.md)). Production hardening: bot webhook, Redis in prod.
