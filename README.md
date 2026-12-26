# Inventory UI (`AI-Driven-OMS-FE`)

Frontend web app for AI-driven multi-warehouse inventory management, built with **React 19**, **Vite 8**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, **RTK Query**, **React Router DOM**, and **TanStack** (`Table v9`, `Charts`, `Form`, `AI`).

---

## 1. Prerequisites

- **Node.js `24.24.0`** (or compatible) and **npm `11.21.3`**
- Running backend API (`AI-Driven-OMS-BE`) on **http://localhost:5180**

Verify your versions:

```powershell
node -v
npm -v
```

---

## 2. Quick Local Setup

Open PowerShell in the `AI-Driven-OMS-FE` folder and run:

```powershell
# 1. Create your local environment file (points Vite proxy to port 5180)
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }

# 2. Install dependencies and activate Git pre-commit hooks
npm ci

# 3. Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

> Keep secrets out of frontend environment files. Production expects the API on the same origin under `/api`.

---

## 3. Signing In

1. Open http://localhost:5173.
2. **Existing account:** Enter your `username` and `password`.
3. **New user:** Click **Need an account? Sign up** to create an account (default read-only **`Auditor`** role). An **Administrator** can upgrade your role from **Administration → Role management**.
4. **Forgot password:** Click **Forgot your password?**, enter your email, and in `Local` mode use the prefilled reset token to choose a new password.

---

## 4. What Is Included

- **Overview Dashboard** with live KPIs, supply chain health bars, **TanStack Charts** grouped bar chart, and searchable **Recent purchase orders** table.
- **Data Tables (`@tanstack/react-table` v9)** across every view with live resolved-name search, column sorting, and pagination.
- **Floating AI Assistant** bubble in the bottom-right corner powered by **TanStack Form** and the backend's free local rule engine.
- **Theme Switch (Light / Dark):** All colors are driven from a single `--palette-*` / `--palette-brand-hue` block in `src/theme/theme.css`.
- **Shared UI Components & Constants:** Common `StatusBadge`, `EmptyState`, `FieldError`, `BrandLogo`, `RefreshButton`, and feature-scoped constants under `src/constants/`.

---

## 5. Common Developer Commands

| Task | Command |
| --- | --- |
| Start dev server | `npm run dev` |
| Format with Prettier | `npm run format` |
| Full validation (Prettier + ESLint + Vitest + TypeScript + Build) | `npm run check` |
| Run tests only | `npm test` |
| Typecheck only | `npm run typecheck` |
| Lint only (zero warnings allowed) | `npm run lint` |
| Production build | `npm run build` |
| Re-enable Git pre-commit hooks | `npm run prepare` |

> **Why scripts call `node` directly:** This ensures commands work cleanly on Windows paths containing `&` (like `L&C`). Use `npm run typecheck` instead of `npx tsc`.

---

## 6. Before Committing

The `.githooks/pre-commit` hook runs automatically on every commit:
1. Formats staged files with **Prettier**
2. Runs **`npm run check`** (Prettier check, ESLint `--max-warnings 0`, Vitest, TypeScript, and Vite production build)

If any check fails, the commit is blocked until fixed. To run the hook manually:

```powershell
git hook run pre-commit
```

---

## 7. Quick Troubleshooting

| Problem | Fix |
| --- | --- |
| API / SQL shows disconnected | Make sure `AI-Driven-OMS-BE` is running on port `5180` and verify `API_TARGET` in `.env.local`, then restart `npm run dev` |
| `git commit` hook fails with Node not found | Ensure Node.js is on your Git client's `PATH` and run `npm run prepare` |
| Want to change the entire app's theme color | Edit `--palette-brand-hue` once in `src/theme/theme.css` (updates both light and dark modes) |
| Need a clean install | Delete `node_modules` and run `npm ci` |

## Verification and project status

Read [the audit](AUDIT.md) for test boundaries, known issues and verification commands. The [implementation table](PLAN.md) separates working features from pending acceptance work.

## Browser verification

Run npm run check for static analysis, Vitest and the production build. For npm run test:browser, install Chrome and sqlcmd, restore the backend EF tool, and build the sibling Inventory.slnx in Release. The check starts a temporary API on 5287 and Vite on 5288 and uses dedicated LocalDB stores. It verifies a real login, both themes and mobile width using Playwright and axe. It owns and cleans up only its generated stores.

Open the valuation report for CSV, XLSX or Print / Save PDF. Choose Save as PDF in the browser dialog. The spreadsheet uses the loaded report snapshot. The CSV button requests a fresh export.

### Reports and forecast verification

Use the warehouse selector before asking the assistant. Forecasts use shipped units and show the last 28-day absolute error when enough history exists. Pins last for the current workspace session. For PDF use Print / Save PDF.

Run `node --run check` for formatting, lint, tests and build. With Chrome installed run `node print-check.mjs` for multi-page report verification. Run `node --run test:browser` with the sibling backend built in Release, its EF tools restored and SQL Server LocalDB running. The browser check creates one isolated database for inventory and accounts.
