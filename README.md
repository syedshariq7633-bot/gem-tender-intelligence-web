# GeM Advisory Desk — Tender, BOQ Repair & Bid Intelligence (Web Showcase)

[![CI](https://github.com/syedshariq7633-bot/gem-tender-intelligence-web/actions/workflows/ci.yml/badge.svg)](https://github.com/syedshariq7633-bot/gem-tender-intelligence-web/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E.svg)](./LICENSE)

An interactive, installable **Next.js Progressive Web App (PWA)** showcase for **Government e-Marketplace (GeM)** tender discovery, messy-BOQ repair, deterministic eligibility evaluation, Reverse Auction (RA) margin protection, and citation-backed bid advisory.

Designed for Indian GeM procurement teams supporting **New Starters (MSEs / DPIIT Startups)**, **Growing SMEs**, and **Established OEMs / Enterprises**.

---

> ### Public Showcase Scope & Privacy Notice
> This public repository contains **only the non-sensitive frontend web application and synthetic demo dataset** (`src/lib/demo-data.ts`).
>
> All proprietary backend services—including GeM ingestion pipelines, AI agent prompts, dynamic BOQ recategorization engines, deterministic compliance rules, pricing backend services, database schemas, and internal architecture blueprints—are intentionally kept in a **private repository**.
>
> Out of the box, the app runs seamlessly in **Demo Desk Mode** with zero backend dependencies, secrets, or real buyer/seller data. Optionally, it can connect to a compatible API server via `NEXT_PUBLIC_API_BASE_URL`.

---

## Key Features & Interactive Modules

| Route | Module | Highlights |
| :--- | :--- | :--- |
| `/` | **Command Desk** | Persona-aware executive overview, actionable GeM match KPIs, statutory expiry vault alerts, and storage cleanup receipts. |
| `/bids` | **Smart Bid Explorer** | Filter opportunities by canonical BOQ Number, GeM Bid Number, eligibility verdict (`ELIGIBLE_VIA_EXEMPTION`, `CONDITIONALLY_ELIGIBLE`, `INELIGIBLE`), and partial `ITEM_WISE` schedules. |
| `/bids/[bidId]` | **Bid Intelligence Workspace** | Multi-tab bid dossier featuring Overview, BOQ Breakdown, citation-backed ATC Clause Risks, Bid Q&A Copilot (with prompt-injection guardrail demo), and WhatsApp 2-Minute Decision Card preview. |
| `/boq-studio` | **BOQ Repair Studio** | Review repaired Buyer BOQ lines grouped by procurement requirement type, inspect confidence scores, approve auto-discovered categories, and mark rows **Analyst Verified**. |
| `/margin-lab` | **Margin Lab & RA Simulator** | Client-side interactive cost build-up across Indian GeM presets (IT Hardware, Furniture, Medical, Manpower, AMC), multi-consignee freight, CRAC working-capital financing, sensitivity table, and live Reverse Auction `GREEN / AMBER / RED` walk-away floor guardrails. |
| `/catalog-planner` | **Catalog & Quadrant Planner** | Persona-tailored GeM Q1–Q4 catalog roadmap and HSN/SAC demand-gap prioritization. |
| `/alerts` | **Decision Cards & Expiry Vault** | WhatsApp alert rule builder, 30/15/7-day statutory document expiry tracker (Udyam, ISO, OEM MAF, CA Turnover), and verifiable 24h storage purge receipts. |
| `/onboarding` | **Business Profile & Controls** | Switch between `NEW_STARTER`, `GROWING_SME`, and `ESTABLISHED_OEM` personas and configure seller turnover, MSE/Startup, and MII Class-I attributes. |

Additional workspace capabilities:
- **Fast BOQ Number Lookup** in the top bar for instant navigation by BOQ/Bid number.
- **Manual Drop-In Simulation** modal for testing ad-hoc tender uploads.
- **Light & Dark Theme** toggle and responsive mobile drawer navigation.
- **Installable PWA** manifest (`public/manifest.json`) with clean Vanilla CSS styling and zero heavy UI framework bloat.

---

## High-Level Architecture

```mermaid
flowchart LR
    U[Procurement Analyst / Seller] --> PWA[Next.js 16 + React 19 PWA]
    PWA --> CTX[WorkspaceContext State]
    CTX -->|Default Standalone Mode| DEMO[Synthetic Demo Dataset]
    CTX -->|Optional Live Mode| API[NEXT_PUBLIC_API_BASE_URL]
    API -.->|Private Backend| CORE[(Private GeM Intelligence API)]
```

---

## Quick Start

### Prerequisites
- **Node.js** `20.x` or later
- **npm** `10.x` or later

### Run Locally (Demo Desk Mode)

```bash
# 1. Clone the repository
git clone https://github.com/syedshariq7633-bot/gem-tender-intelligence-web.git
cd gem-tender-intelligence-web

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app boots directly into **Demo Desk Mode** with synthetic sample tenders and requires no API keys or database setup.

### Optional: Connect to a Live Backend

Copy `.env.example` to `.env.local` and set your API endpoint:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

When `/health` responds, the sidebar status automatically switches from `DEMO DESK` to live mode.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server on `http://localhost:3000` |
| `npm run lint` | Runs ESLint with `eslint-config-next` |
| `npm run typecheck` | Runs TypeScript static type checking (`tsc --noEmit`) |
| `npm run build` | Creates an optimized production build (`output: "standalone"`) |
| `npm run start` | Serves the production build |

---

## Project Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/        # Structured Bug Report & Feature Request forms
│   ├── workflows/ci.yml       # Automated lint, typecheck & build CI pipeline
│   ├── CODEOWNERS
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml
├── public/                    # Static SVG assets & PWA manifest.json
├── src/
│   ├── app/                   # Next.js App Router pages (7 workspace views)
│   ├── components/shared/     # AppShell navigation & WorkspaceContext provider
│   ├── lib/                   # Typed API client & synthetic demo dataset
│   └── types/                 # TypeScript domain models (gem.ts)
├── .editorconfig
├── .env.example
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Zero-Credential Safety & Disclaimer

- This application **never** requests, collects, or stores Government e-Marketplace (GeM) seller passwords, OTPs, or portal session cookies.
- All tenders, BOQ rows, certificates, and pricing figures bundled in this repository are **100% synthetic placeholder data** created for UI demonstration purposes.
- Any analytical insights displayed in the workspace are decision-support aids only; final bid eligibility, pricing, and statutory compliance must always be verified directly on the official [gem.gov.in](https://gem.gov.in) portal prior to submission.

---

## Contributing & Security

- Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.
- All participants are expected to follow our [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
- To report a security vulnerability privately, see [SECURITY.md](./SECURITY.md).

---

## License

Distributed under the **MIT License**. See [LICENSE](./LICENSE) for details.
