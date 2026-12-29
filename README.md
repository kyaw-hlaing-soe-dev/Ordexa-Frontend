# Ordexa Web App

**Ordexa** is a retail management platform for online shops in Myanmar. This frontend is part of Team 4's Let's Tech Match project and provides the bilingual web experience for shop owners and staff.

> This repository contains the frontend. The NestJS API is maintained in the companion backend repository. See the project documentation linked below for the current implementation status and known integration gaps.

## Features

- English and Myanmar language support
- Responsive shop workspace and settings
- Clerk-based sign-in and organization integration
- Shop dashboard and management views connected to the API where implemented
- Local demo workspace with illustrative data

Some screens and flows remain in development. The demo workspace uses fictional browser-side data and must not be used for real shop operations. See the [frontend audit](context/AUDIT.md) for verified behavior and limitations.

## Tech stack

- React 19, TypeScript and Vite
- React Router and TanStack Query
- Tailwind CSS and Radix UI
- Clerk authentication
- Vitest, React Testing Library and Playwright

## Getting started

### Requirements

- Node.js 22
- pnpm 10
- The backend API on port `3000` for API-backed flows

### Install and run

From this repository's root:

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env.development
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173). The local demo workspace is available at `/app/demo/dashboard`. Vite proxies `/api` requests to the backend on port `3000`.

Set `VITE_CLERK_PUBLISHABLE_KEY` in `.env.development` to enable the configured Clerk sign-in experience. Only public values belong in `VITE_*` variables; never put secret keys in frontend configuration.

## Development

```sh
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test:ci
pnpm build
```

Regenerate API types after updating the checked-in OpenAPI contract:

```sh
pnpm api:generate
```

## Project documentation

- [Product scope](context/project-overview.md)
- [Architecture](context/ARCHITECTURE.md)
- [Development guide](context/DEVELOPMENT.md)
- [API integration and compatibility](context/API_INTEGRATION.md)
- [Testing strategy](context/TESTING.md)
- [Deployment](context/DEPLOYMENT.md)
- [Audit and implementation status](context/AUDIT.md)
- [Repository contribution guidance](AGENTS.md)
