<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project context (read before every task)

- This is **Boutique**, a phone-first manager for one tailor (FADS Studio, kurung moden + kurung Pahang). See README.md for features, data model and rules.
- Measurements are in **inches**, quarters allowed, using her 23 Malay field names (see `src/lib/measurements.ts` once it exists).
- Each feature lives in its own folder under `src/app/`. Only edit files for the task you were given; say so if a shared file must change.
- Supabase: every table has `owner_id` and row-level security. Never bypass it, never use a secret key in browser code.
- Never commit or print `.env.local`. Never add real customer data; demo data is made up.
- Mobile first: design for a phone screen, then check wider.
- Don't commit or push unless asked. Run `npm run build` and `npm test` before saying a task is done.
