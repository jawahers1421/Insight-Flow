# InsightFlow — Bilingual Smart Analytics Dashboard

## Overview

InsightFlow is a bilingual (Arabic + English) data analytics and dashboard builder. Built as a pnpm monorepo with a React+Vite frontend and an Express+Drizzle+PostgreSQL API backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19 + Vite 7 + Tailwind CSS v4 + shadcn/ui
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- **Build**: esbuild (CJS bundle)
- **i18n**: react-i18next (en/ar, full RTL support)
- **CSV parsing**: PapaParse
- **Charts**: Recharts

## Project Structure

```
artifacts/
  insightflow/         → React+Vite frontend (previewPath /)
  api-server/          → Express API server (previewPath /api)
lib/
  api-spec/            → OpenAPI spec + Orval codegen config
  api-client-react/    → Generated React Query hooks
  api-zod/             → Generated Zod validation schemas
  db/                  → Drizzle schema + migrations + seed
```

## Frontend Pages

- `/` — Landing page with hero, features, language/theme toggle
- `/dashboard` — Overview with KPI cards and activity feed
- `/datasets` — CSV upload (drag-and-drop) + dataset list with status badges
- `/datasets/:id` — Dataset detail: columns, types, AI insights, Generate button
- `/dashboards` — Dashboard grid with Create Dashboard dialog
- `/dashboards/:id` — Dashboard detail with Recharts charts (bar/line/pie/area/KPI)
- `/settings` — Language (EN/AR) and theme (light/dark) switcher

## API Routes

- `GET/PUT /api/preferences` — User preferences (language, theme)
- `GET/POST/DELETE /api/datasets` — Dataset management
- `GET /api/datasets/:id` — Dataset detail
- `POST /api/datasets/:id/analyze` — Real AI analysis via OpenAI (SSE streaming, stores insights in DB)
- `GET/POST/DELETE /api/dashboards` — Dashboard management
- `GET/PUT/DELETE /api/dashboards/:id` — Dashboard detail
- `GET/POST/DELETE /api/dashboards/:id/charts` — Chart management
- `GET /api/insights` — AI insights list (per dataset)
- `GET /api/stats` — Summary statistics
- `GET /api/activity` — Recent activity feed

## AI Integration

- Uses Replit AI Integrations proxy for OpenAI (`@workspace/integrations-openai-ai-server`)
- Env vars auto-provisioned: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`
- Route: `POST /api/datasets/:id/analyze` streams SSE events (reading → analyzing → saving → done)
- Generates 6 bilingual insights (textEn + textAr) per dataset, stored in `insightsTable`
- Frontend auto-triggers analysis after CSV upload with real-time progress panel
- Dataset detail page has "Run AI Analysis" button that re-analyzes at any time

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/db run seed` — seed sample data

## Important Notes

- **Zod null issue**: DB nullable columns return `null`, but Orval-generated schemas use `.optional()` (not `.nullable()`). Solution: skip `Schema.parse()` on DB output in route handlers — use `res.json(dbResult)` directly. Only parse _inputs_ with Zod.
- **RTL support**: CSS variable `--app-font-sans` switches to Cairo font when `html[dir="rtl"]`. The `i18n.language === "ar"` check controls layout direction.
- **Route-level validation**: Input Zod validation remains in place (params, body). Output validation removed to avoid null/undefined mismatch.
