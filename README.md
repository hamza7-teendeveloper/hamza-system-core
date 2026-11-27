# HAMZA System Core

The core application repository for the HAMZA-SYS project: a modular AI workspace focused on orchestration, interfaces, automation, and future agent infrastructure.

## Stack

- React 19 + TypeScript
- Vite
- TanStack Router / Start
- Tailwind CSS
- Supabase
- Zustand + React Query
- Zod

## Development

```bash
bun install --frozen-lockfile
bun run dev
```

Quality checks:

```bash
bun run lint
bun run format
bun run build
```

## Structure

```text
.
├── src/
│   ├── components/      # App UI (chat, sidebar, auth, billing modals) + shadcn/ui primitives
│   ├── hooks/           # Auth, billing, chat history, usage, voice
│   ├── integrations/    # Supabase clients, auth middleware, generated types
│   ├── lib/             # AI provider catalog, chat meta engine, billing providers
│   └── routes/          # TanStack Start routes, incl. server routes api/claude and api/usage
├── supabase/            # Config and SQL migrations
├── public/              # Static assets
└── wrangler.jsonc       # Cloudflare Workers deployment config
```

## Security

Environment files are local-only. Never commit API keys, service-role credentials, tokens, private certificates, or production data. Use `.env.example` for documented configuration names and keep real values in local environment variables or a secrets manager.

## Project status

Active development. Architecture and modules may change rapidly while the system is being built.
