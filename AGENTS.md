# Agent notes

See [CLAUDE.md](./CLAUDE.md) for the full playbook. Short version:

- **Stack:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4.
- **Design tokens:** `app/globals.css` under `@theme inline`. Use `bg-paper`, `text-ink`, `text-accent`, `.display`, `.mono`, `.label`, `.hr-t`/`.hr-b`.
- **No third-party UI libraries.** Add to `components/ui.tsx` instead.
- **Every module page is static.** `npm run build` must stay green.
- **No analytics. No server.** All tests run client-side via Web APIs.
- **Never commit a fix without running `npm run build`.**
