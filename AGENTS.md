# Repository Guidelines

## Project Structure & Module Organization
This is a Next.js App Router project. Routes and API handlers live in `src/app/`, including dashboard pages in `src/app/(dashboard)/` and server routes in `src/app/api/`. Shared UI is in `src/components/`, with the 3D office scene under `src/components/Office3D/`. Utilities live in `src/lib/`, config in `src/config/`, translations in `src/i18n/`, static assets in `public/`, docs in `docs/`, and helper scripts in `scripts/`.

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start the local dev server on `http://localhost:3000`.
- `npm run dev:turbo`: run Next.js dev with Turbopack.
- `npm run build`: create a production build.
- `npm run start` or `npm run start:local`: serve the production build.
- `npm run lint`: run ESLint with the Next.js TypeScript ruleset.
- `node --test scripts/dev-server.test.cjs`: run the existing Node test file for the custom dev server.

## Coding Style & Naming Conventions
Use TypeScript and functional React components. Follow the existing style: 2-space indentation, double quotes, and semicolons. Keep App Router filenames standard: `page.tsx`, `layout.tsx`, `route.ts`. Use `PascalCase` for components, `camelCase` for utilities and hooks, and `UPPER_SNAKE_CASE` for exported constants. Keep 3D coordinates and presets in config files such as `opcOfficeConfig.ts`.

## Testing Guidelines
This repo has light automated coverage today. Use `node --test scripts/dev-server.test.cjs` for the custom dev server and `npm run lint` before opening a PR. For UI-heavy changes, especially in `src/components/Office3D/`, verify behavior in the browser and include screenshots. Add focused tests when extending script or server logic.

## Commit & Pull Request Guidelines
Recent history uses short conventional-style subjects such as `feat: ...`, `refactor: ...`, and `docs: ...`. Follow that pattern and keep the subject imperative and specific, for example `feat: refine reception desk layout`. PRs should include:
- a short summary of user-visible changes
- linked issue or task context when available
- screenshots or screen recordings for dashboard or 3D scene changes
- notes about config or environment variable changes such as `.env.example`

## Security & Configuration Tips
Do not commit real secrets. Start from `.env.example` and keep local values in `.env` or `.env.local`. Treat `ADMIN_PASSWORD`, `AUTH_SECRET`, and `NEXT_PUBLIC_*` values carefully: anything prefixed with `NEXT_PUBLIC_` is exposed to the browser. When changing filesystem-backed features, verify paths and OpenClaw-related environment variables locally before merging.
