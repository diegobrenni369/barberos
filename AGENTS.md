<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repository notes

- The web app is under `src/app` (not the starter README's `app/page.tsx`). UI components are in `src/components`; shared server/domain logic is in `src/lib`. Prisma schema, migrations, and seed are in `prisma/`.
- `mobile/` is a separate Expo Router app with its own `package-lock.json`. Root ESLint and TypeScript checks intentionally exclude it; use `cd mobile && npm run typecheck` for its types. The mobile app calls the root Next.js API and reuses domain helpers; read `mobile/README.md` before changing mobile behavior.
- Root and mobile dependencies are managed independently with npm (`npm ci` in each project).

## Local development and checks

- Local PostgreSQL is defined in `docker-compose.yml`: `docker compose up -d`. Set `DATABASE_URL` in the root `.env`, then apply schema changes with `npx prisma migrate dev`; Prisma uses `prisma/schema.prisma`.
- Main app: `npm run dev`. Checks: `npm run lint`, `npx tsc --noEmit`, `npm test` (integration suites, run sequentially).
- Database-backed integration and focused mobile checks create temporary records. Use only a local development database; never point them at production or shared data. Focused checks: `npx tsx scripts/check-mobile-auth.ts`, `npx tsx scripts/check-mobile-booking.ts`, and `npx tsx scripts/check-mobile-checkout.ts`. `npx tsx scripts/check-mobile-status.ts` also requires the dev server on port `3000`.
- `npm run test:e2e` runs Playwright in Chromium and WebKit, starts its own dev server on port `3100`, and uses `.next-e2e`; it requires local PostgreSQL and installed Playwright browsers. Run one spec with `npx playwright test tests/e2e/<spec>.spec.ts --project=chromium`.
- Mobile setup and required `EXPO_PUBLIC_API_URL` configuration are documented in `mobile/README.md`. Run `npm ci` and `npm run typecheck` from `mobile/`; use the computer's LAN address, not `localhost`, for a physical device.
