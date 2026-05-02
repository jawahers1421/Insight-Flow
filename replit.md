# InsightFlow + DataLens Hub + DataPath AI — Bilingual AI Analytics Platform

## Overview

Three products in one monorepo:

1. **InsightFlow** — Bilingual (Arabic/English) analytics dashboard builder with CSV upload, AI insights, and Recharts charts.
2. **DataLens Hub** — AI-powered data analytics SaaS with 5 AI agents (Clean, Analyze, Visualize, Insight, Report), NL query, auto-dashboards, and PDF reports.
3. **DataPath AI** — Gamified bilingual (AR/EN) data science learning platform with XP system, Python Lab (Pyodide), AI mentor, 10 challenges, and learning paths.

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
- **AI**: Replit AI Integrations proxy (OpenAI) via `@workspace/integrations-openai-ai-server`

## Project Structure

```
artifacts/
  insightflow/         → React+Vite frontend (previewPath /)
  datalens-hub/        → React+Vite frontend (previewPath /datalens, port 18444)
  api-server/          → Express API server (previewPath /api, port 8080)
lib/
  api-spec/            → OpenAPI spec + Orval codegen config
  api-client-react/    → Generated React Query hooks (InsightFlow + DataLens)
  api-zod/             → Generated Zod validation schemas
  db/                  → Drizzle schema + migrations
```

## InsightFlow Pages

- `/` — Landing page with hero, features, language/theme toggle
- `/dashboard` — Overview with KPI cards and activity feed
- `/datasets` — CSV upload (drag-and-drop) + dataset list
- `/datasets/:id` — Dataset detail with AI insights
- `/dashboards` — Dashboard grid
- `/dashboards/:id` — Recharts charts (bar/line/pie/area/KPI)
- `/settings` — Language (EN/AR) and theme switcher

## DataLens Hub Pages

- `/datalens/` — Home with stats, upload CTA, recent datasets
- `/datalens/upload` — Drag-and-drop CSV upload with papaparse preview
- `/datalens/datasets` — Datasets list with status badges
- `/datalens/datasets/:dlId` — Tabbed hub: Analysis / Dashboard / Insights / Report / Ask AI
  - **Analysis tab** — KPI cards, correlations, anomalies, 5-agent progress UI
  - **Dashboard tab** — Auto-generated Recharts charts from DlChartSpec config
  - **Insights tab** — AI insights with category/severity badges, bilingual
  - **Report tab** — Full AI-written executive report with print/PDF support
  - **Ask AI tab** — NL chat interface with chart suggestions

## DataLens Hub API Routes

All routes prefixed with `/api/datalens/`:

- `GET/POST /datalens/datasets` — List/create datasets
- `GET/DELETE /datalens/datasets/:dlId` — Get/delete dataset
- `POST /datalens/datasets/:dlId/rows` — Save parsed CSV rows
- `GET /datalens/datasets/:dlId/rows` — Get stored rows
- `GET/POST /datalens/datasets/:dlId/analysis` — Get/trigger AI analysis pipeline
- `GET /datalens/datasets/:dlId/insights` — Get AI insights
- `GET /datalens/datasets/:dlId/dashboard` — Get auto-generated dashboard config
- `GET/POST /datalens/datasets/:dlId/report` — Get/generate AI report
- `POST /datalens/datasets/:dlId/query` — Natural language query
- `GET /datalens/stats` — Platform statistics

## DataLens Hub DB Tables

All tables use `dl_` prefix:
- `dl_datasets` — Dataset metadata with status + analysisStatus
- `dl_dataset_rows` — JSONB row storage
- `dl_analyses` — AI analysis results (KPIs, correlations, anomalies)
- `dl_insights` — AI-generated business insights (bilingual)
- `dl_reports` — Full executive reports (bilingual sections + recommendations)
- `dl_dashboard_configs` — Auto-generated chart specs

## AI Analysis Pipeline (5 Agents)

Triggered via `POST /api/datalens/datasets/:dlId/analysis`:
1. **Clean** — Detects nulls, duplicates, computes quality score
2. **Analyze** — EDA: column types, numeric stats, correlations
3. **Visualize** — Generates DlChartSpec configs stored in dl_dashboard_configs
4. **Insight** — Calls OpenAI GPT to generate 6 bilingual business insights
5. **Report** — Generates dashboard KPIs and anomaly detection

Report generation (`POST /api/datalens/datasets/:dlId/report`) calls OpenAI separately to produce full executive reports.

## InsightFlow API Routes

- `GET/PUT /api/preferences` — User preferences (language, theme)
- `GET/POST/DELETE /api/datasets` — Dataset management
- `POST /api/datasets/:id/analyze` — OpenAI analysis (SSE streaming)
- `GET/POST/DELETE /api/dashboards` — Dashboard management
- `GET/PUT/DELETE /api/dashboards/:id` — Dashboard detail
- `GET/POST/DELETE /api/dashboards/:id/charts` — Chart management
- `GET /api/insights` — AI insights list
- `GET /api/stats/summary` — Summary statistics
- `GET /api/stats/recent-activity` — Activity feed

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Important Notes

- **Hook param names**: DL mutation hooks use `dlId` (not `id`) to avoid collision with InsightFlow hooks. Always pass `{ dlId, data }` to DL mutations.
- **Zod null issue**: DB nullable columns return `null`, but Orval schemas use `.optional()`. Solution: only Zod-parse _inputs_ in route handlers, never DB outputs.
- **RTL support**: CSS `html[dir="rtl"]` switches layout and font. `i18n.language === "ar"` drives direction. Both apps support full RTL/LTR.
- **Row storage**: DL rows stored as JSONB in `dl_dataset_rows.rows` (one row per dataset). AI analysis samples first 50 rows; NL query uses first 20 rows for context.
- **OpenAI model**: Uses `gpt-5.2` for analysis (cheaper), context trimmed to 3000 chars for reliability.
