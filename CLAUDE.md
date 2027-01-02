# CLAUDE.md

Nextora: `nextora-client` (React + Vite) and `nextora-server` (NestJS + PostgreSQL via TypeORM).
See `README.md` for how to run things locally.

## Language

**Everything is written in English** — the codebase and the product alike. Code identifiers,
comments, doc comments, test names and test data, commit messages, migration names, API error
messages, and every word the end user reads: labels, buttons, validation messages, email bodies.

The design export is in Serbian because it predates this decision. Take its layout, its components
and its intent; write the words in English.

The one exception is **prose the owner reads**: the `README.md` files, and the comments in
`docker-compose.yml` and `.env.example`. Keep a file in the language it is already in rather than
mixing the two.

Conversations with the user happen in Serbian; that never changes what goes into a file.

## Conventions

- Both packages are ESM, and both run tests on Vitest, so mocks are `vi.fn()`. In
  `nextora-server` relative imports end in `.js` (`./user.entity.js`) and there is no `__dirname`
  (use `import.meta.dirname`); `nextora-client` resolves through the bundler, so its relative
  imports carry no suffix.
- Formatting comes from each package's `.prettierrc` — single quotes, trailing commas. New files
  should be prettier-clean; don't reformat files a change doesn't otherwise touch.
- Lint, type-check and test **one package at a time**, from that package's directory.
- `nextora-server/AGENTS.md` lists the first-party NestJS packages to check before adding a
  dependency or hand-rolling something. Read it before reaching for a third-party library.

## Database

- `synchronize` is off: the schema changes through migrations only. The TypeORM CLI runs against
  `dist/`, so the migration scripts build first — details in `nextora-server/README.md`.
- Entity files must be named `*.entity.ts`: `src/database/data-source-options.ts` finds entities
  with the glob `dist/**/*.entity.js`, and the CLI loads them without decorator metadata, so every
  column states its `type` and its `name` explicitly.
- Postgres runs in Docker on host port **5433** (`docker compose up -d` from the repo root).
