# Inventory UI (`AI-Driven-OMS-FE`)

Frontend web app for AI-driven multi-warehouse inventory management, built with **React 19**, **Vite 8**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, **RTK Query**, **React Router DOM**, and **TanStack**.

## Prerequisites

- **Node.js `24`** (or compatible) and **npm**
- Running backend API (`AI-Driven-OMS-BE`) on **http://localhost:5180**

## Local Setup

```powershell
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm ci
npm run dev
```

Open **http://localhost:5173** in your browser. Keep secrets out of frontend environment files.

## Seeded Demo Accounts

The sign-in form uses **username**. All five demo accounts share the local password: **`TestPassword@1234`**

| Role             | Username         | Email                                   | Access                                                         |
| ---------------- | ---------------- | --------------------------------------- | -------------------------------------------------------------- |
| `Admin`          | `demo.admin`     | `demo.admin@inventory.example.test`     | Full access across warehouses, users, approvals, and settings  |
| `WarehouseAdmin` | `demo.warehouse` | `demo.warehouse@inventory.example.test` | Stock, transfers, counts, and receiving for assigned warehouse |
| `Buyer`          | `demo.buyer`     | `demo.buyer@inventory.example.test`     | Suppliers, supplier prices, and purchase orders                |
| `Seller`         | `demo.seller`    | `demo.seller@inventory.example.test`    | Customers and sales orders                                     |
| `User`           | `demo.user`      | `demo.user@inventory.example.test`      | Read-only access to permitted inventory and reports            |

Self-registration assigns the default **`User`** role.

## Key Features

- **Tables & exports:** Live search, sorting, Table/Cards view toggle, and unified **`Export ▾`** dropdown (CSV, Excel `.xls`, direct PDF via `jspdf`) exporting only currently filtered rows.
- **Unified Search & Ask AI:** Press **`Ctrl+K` / `Cmd+K` / `Alt+K`** to jump to pages or ask natural-language inventory questions with structured tables and exports.
- **Searchable dropdowns:** Every form loads options from the API inside searchable dropdowns with zero raw ID inputs.
- **Auth & localization:** Route-synced auth (`/login`, `/signup`, `/forgot-password`, `/reset-password`), light/dark theme tokens (`src/theme/theme.css`), and English/Hindi localization (`i18next`).

## Common Commands

| Task                                                     | Command                   |
| -------------------------------------------------------- | ------------------------- |
| Start dev server                                         | `npm run dev`             |
| Format code                                              | `npm run format`          |
| Full check (Prettier, ESLint, Vitest, TypeScript, Build) | `npm run check`           |
| Run unit tests                                           | `npm test`                |
| Typecheck only                                           | `npm run typecheck`       |
| Lint only                                                | `npm run lint`            |
| Production build                                         | `npm run build`           |
| Browser E2E check                                        | `node --run test:browser` |

> Scripts invoke `node` directly so they work on Windows paths containing `&` (e.g. `L&C`). The `.githooks/pre-commit` hook runs Prettier and `npm run check` on every commit.
