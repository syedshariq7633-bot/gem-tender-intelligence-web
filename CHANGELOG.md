# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-25

### Added
- Initial public release of the **GeM Advisory Desk** standalone Next.js 16 + React 19 PWA showcase.
- 7 interactive procurement workspace views:
  - Command Desk (`/`) with persona switcher (`NEW_STARTER`, `GROWING_SME`, `ESTABLISHED_OEM`).
  - Smart Bid Explorer (`/bids`) with BOQ/Bid search, verdict filters, and partial schedule filter.
  - Bid Intelligence Workspace (`/bids/[bidId]`) with Overview, BOQ Breakdown, citation-backed ATC Clause Risks, Q&A Copilot, and WhatsApp Decision Card preview.
  - BOQ Repair Studio (`/boq-studio`) with requirement grouping, auto-discovered category promotion, and Analyst Verified overrides.
  - Margin Lab & RA Simulator (`/margin-lab`) with 5 Indian GeM cost presets, sensitivity table, and `GREEN / AMBER / RED` walk-away floor guardrails.
  - Catalog & Quadrant Planner (`/catalog-planner`) with tailored Q1–Q4 roadmaps and HSN demand gaps.
  - Decision Cards, Statutory Expiry Vault & Storage Cleanup Receipts (`/alerts`), plus Business Profile & Controls (`/onboarding`).
- Complete synthetic demo dataset (`src/lib/demo-data.ts`) for zero-backend Demo Desk Mode.
- GitHub Actions CI workflow (ESLint, TypeScript typecheck, Next.js production build) and community governance templates.
