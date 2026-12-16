# Bechedaw — Client (Next.js)

Frontend workspace for Bechedaw.com. Stack: Next.js App Router, TypeScript, Tailwind CSS v4, HeroUI v3.

**Status:** workspace setup only. No product or business logic has been implemented yet.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in values only for local development
npm run dev                  # http://localhost:3000
```

## Scripts

| Script                                    | Purpose                                                 |
| ----------------------------------------- | ------------------------------------------------------- |
| `npm run dev`                             | Start the Next.js development server.                   |
| `npm run build`                           | Production build.                                       |
| `npm start`                               | Serve a production build.                               |
| `npm run lint`                            | ESLint (flat config, Next.js + Prettier compatibility). |
| `npm run typecheck`                       | TypeScript check without emitting.                      |
| `npm run format` / `npm run format:check` | Prettier formatting.                                    |

## Structure (planned per `../docs/ARCHITECTURE.md`)

- `app/` — App Router routes; future groups: `(public)`, `(auth)`, `(account)`, `(admin)`.
- `app/api/auth/[...all]/` — reserved for Better Auth route handler (Phase 1).
- `app/globals.css` — Tailwind entry with `@heroui/styles` imported after Tailwind.
- HeroUI v3 requires no provider component.

## Environment

See `.env.example`. All values are placeholders. Never commit `.env`, `.env.local`, or real keys. Server-side variables must not use the `NEXT_PUBLIC_` prefix unless they are safe to expose to browsers.
