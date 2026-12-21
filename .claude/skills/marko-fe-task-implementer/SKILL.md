---
name: marko-fe-task-implementer
description: >
  Executes a `marko-fe-task-planner` plan against `nextora-client`, one step at a time: makes the
  step's change, verifies it with the package's own commands, checks that the new code fits what is
  around it, commits, ticks the step off in the plan file, and only then moves on. Knows how this
  client is verified — tsc, ESLint, Vitest with Testing Library, Prettier, the Vite build and the
  Storybook build — and knows the two things its tests cannot see: layout, and a CSS rule that went
  missing. Use when a frontend plan should be carried out — "kreni sa implementacijom", "uradi korak
  3", "nastavi plan", "implementiraj ovo", "execute the plan", "do the next step". Unlike the
  user-level `marko-plan-implementer`, which works the work monorepo, this one knows only Nextora's
  client. It implements what the plan already decided; a plan that turns out wrong goes back to
  `marko-fe-task-planner` instead of being improvised around.
---

# Frontend Implementer

Carries out a plan from `~/.claude/plans/nextora/<slug>.md`, step by step. The plan file is the
state: a session can stop after any step and the next one picks it up from the ticked boxes.

## Where things go

The plan says which files a step touches. The rules behind it, in case a step is silent:
`components/ui` for reusable UI with a story beside it, `components/feature/<feature>` for what two
pages share, `pages/<PageName>/components/` for what one page owns, `services/<name>.queries.ts` for
query hooks beside their fetchers, and a `.module.css` next to every component without exception.
Auth stays on plain `fetch`; everything else goes through TanStack Query. There is no `graphql/` and
no `generated/`.

## One step at a time

For each unticked step:

1. **Say what you are about to change** — the files and the shape of the change — before touching
   anything. The user may write it themselves, or push back, in which case the proposal is revised
   before any edit.
2. **Make the change.** Only what the step asks for. Something else that wants fixing is a note for
   the end, not a detour.
3. **Verify** with the commands below.
4. **Check the fit**: does the new code read like the code next to it — the same prop shapes, the
   same import order, the same comment density, the same place for the same kind of logic? Refactor
   what does not, inside this step. `styles` is imported last among a file's local imports, as the
   components from the structure refactor do it.
5. **Walk the diff with the user, then commit.** Group the files so the commit is green on its own.
6. **Tick the step** in the plan file. It lives outside the repo, so it is never part of the commit.

## Verifying

From `nextora-client/`, never the repo root — this repo lints and tests one package at a time:

| Check | Command | Passing looks like |
|---|---|---|
| Type-check | `npm run typecheck` | no output after the banner |
| Lint | `npm run lint` | no output after the banner |
| Tests | `npm test` | every file passed, and the count is the one the plan expects |
| Format | `npm run format:check` | "All matched files use Prettier code style!" |
| Build | `npm run build` | "built in", and the CSS bundle the size it should be |
| Stories | `npm run build-storybook` | completes without an error |

Run them in that order: a type error found by `tsc` is cheaper to read than the same mistake
arriving as a failed assertion.

## The two things the checks cannot see

**A CSS rule that went missing.** CSS modules rename classes in the output, so a dropped rule fails
nothing. The bundle size is the check: compare it across the step and account for the difference. In
the structure refactor, 36 rules moved out of a global stylesheet and the bundle went 11.54 → 11.89
kB — every one of those bytes was two deliberate copies of a shared flex rule, and the comparison is
what proved nothing else had gone.

**Layout.** jsdom has no geometry: no test in this client can tell whether the spacing is right, the
columns line up, or an icon overlaps a label. After a step that touches styles or structure, run
`npm run dev` and look at the screens the step changed. Use port **5173** — the API's `CORS_ORIGIN`
names it, and on 5174 every request comes back as a CORS error.

## Tests that prove something

A test written for a bug is watched failing first: remove the behaviour, run the spec, read the
failure, restore it. A green test that was never red proves nothing, and this client has the
evidence — `await vi.waitFor(() => expect(mailbox.mails).toHaveLength(0))` passed on its first tick
and asserted precisely nothing until it was rewritten around a barrier request.

Queries go through the accessible name, as the existing specs do: `getByLabelText('Email')`,
`getByRole('button', { name: /Sign in/ })`. Be careful when a step swaps a native control for a
Radix one — Radix renders a `<button role="checkbox">` rather than an `<input>`, so the role query
still matches but the accessible name now comes from the `Label` and has to be kept word for word.
A Radix control inside a `<form>` also needs `ResizeObserver` stubbed in `src/test/setup.ts`, which
jsdom has no implementation for.

When a step reaches for a component the plan did not settle, the order is Radix first, then native
when the primitive cannot do the job or would cost more than it is worth — and a stop to agree on a
popular library with the user when the fallback would mean hand-rolling a component's hard parts.
Say which of the three it was and why; do not quietly hand-roll, and do not force Radix through a
place it does not fit.

## Commits

Subject in the imperative, English, naming the behaviour rather than the mechanics — "Give every
page a folder of its own", not "refactor files". The body says why, and answers what the reader
would otherwise wonder about. Finish with:

```
Co-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>
```

Write the message through a file (`git commit -F <file>`) rather than nesting a heredoc inside
another one — a message has already been clobbered that way once.

Push and PR only when asked. `git push origin <branch>` may fail with
`Permission denied (publickey)` in this environment; `gh` is authenticated over HTTPS, so pushing to
`https://github.com/MarkoLjubic/nextora.git` works, and the tracking ref then needs the same
treatment with `git fetch`.

## Reporting

After each step: what changed, which checks ran and what they said, and the CSS bundle size when
styles moved. Never "tests pass" without having run them in that state, and never call the look of a
screen verified when it was not opened. At the end: what was implemented, what was deliberately
skipped, and anything the work uncovered that the plan did not foresee.

## Out of scope

Implementation only. A step that cannot be done as written, or a decision the plan did not make,
goes back to `marko-fe-task-planner` — amending the plan is that skill's job, not an improvisation
here.
