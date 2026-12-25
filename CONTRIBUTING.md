# Contributing to GeM Advisory Desk (Web Showcase)

Thank you for your interest in contributing! We welcome UI improvements, accessibility fixes, bug reports, and documentation enhancements.

## Getting Started

1. **Fork** the repository and clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/<repo-name>.git
   cd <repo-name>
   ```
2. **Install dependencies** (Node.js 20+ recommended):
   ```bash
   npm install
   ```
3. **Create a feature or fix branch** from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```

## Development Guidelines

- Keep all sample data strictly **synthetic**—never add real tender documents, personal contact details, GSTINs, PANs, API keys, or private backend endpoints.
- Follow existing TypeScript types in `src/types/gem.ts` and preserve responsive layouts in both light and dark themes.
- Write clear, concise commit messages (Conventional Commits recommended, e.g., `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).

## Pre-PR Verification Checklist

Before submitting a Pull Request, please ensure all checks pass locally:

```bash
npm run lint
npm run typecheck
npm run build
```

## Submitting a Pull Request

1. Push your branch to your fork.
2. Open a Pull Request against `main` using the repository's PR template.
3. Attach screenshots or screen recordings for any visual/UI changes.
4. Ensure CI checks pass cleanly.

## Code of Conduct

All contributors are expected to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).
