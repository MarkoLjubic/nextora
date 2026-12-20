---
name: skill-writer
description: >
  Writes and revises the skills under this repo's own `.claude/skills/`, scoped to Nextora and
  committed with the code; it never writes personal skills under `~/.claude/skills`. Pins down
  what should trigger a new skill and what it must produce, checks the idea is a skill at all
  rather than a CLAUDE.md convention or a lint rule, verifies every command by running it first,
  and writes a `SKILL.md` whose frontmatter actually triggers. Use whenever the user wants a new
  skill for this repo, or an existing one rewritten, renamed or made to fire more reliably —
  "napravi skill za X", "hoću novi skill", "izmeni ovaj skill", "skill mi se ne pokreće",
  "create a skill for X", "turn this workflow into a skill", "improve this skill's description".
---

# Skill Writer

Builds skills for **this** repo. A skill here is a procedure Nextora-specific enough that
rediscovering it each session is wasted work, and judgement-heavy enough that a lint rule or a
line in `CLAUDE.md` cannot carry it.

The output of a run is one directory under **this repo's** `.claude/skills/`, committed with the
code. That is the only place it writes. It never creates or edits anything in `~/.claude/skills/`,
even when the request would fit a personal skill — in that case say so and stop, and let the user
decide; a skill that leaks out of the repo stops being shared with the repo.

## Layout

```
.claude/skills/<name>/
  SKILL.md        # required; the only file always loaded
  references/*.md # optional; heavy material, read on demand
  scripts/*       # optional; a tool the skill runs, invoked through its interpreter
```

`.claude/settings.local.json` is git-ignored globally, but `.claude/skills/` is not — anything
written here is shared with everyone who clones the repo. No secrets, no local absolute paths.

## Step 1 — Decide whether it is a skill

| The request is | Where it belongs |
|---|---|
| A rule every change must follow | `CLAUDE.md` or `nextora-server/AGENTS.md` |
| Something a linter, type-check or hook can enforce | oxlint / eslint / a hook in settings |
| A one-off task | Just do the task |
| A repeatable procedure with decisions in it | A skill |

Then check for overlap before writing anything:

```bash
cd "$(git rev-parse --show-toplevel)"
ls .claude/skills 2>/dev/null
grep -h '^description:' -A 12 .claude/skills/*/SKILL.md 2>/dev/null
```

Personal skills (`~/.claude/skills/`) and plugin skills share one namespace with these, so a name
must not collide with them either — `ls ~/.claude/skills` to read the names only. If a
neighbouring skill is close, either extend the repo-local one or state in the new description how
the two differ. Two skills with overlapping triggers means neither fires reliably.

## Step 2 — Pin down the job

Ask only what cannot be read out of the repo, at most three questions:

- **Trigger** — what will the user type or be doing when this should fire? Collect their actual
  phrasing, Serbian and English both; those phrases go into the description verbatim.
- **Deliverable** — what exists when the skill finishes? A file, a report, a committed change, a
  passing suite? Name it.
- **Boundaries** — what must the skill *not* do, and where does it hand back?

Everything else — which package, which commands, which files — gets answered by reading the repo.

## Step 3 — Gather facts, do not recall them

A skill that contains a wrong command is worse than no skill: it is confidently followed. So:

**Run every command before it goes into the file.** No exceptions for "obvious" ones. If a command
cannot be run now (needs Docker, a server, credentials), say so in the skill next to the command
instead of pretending it is verified.

Where the facts live: `CLAUDE.md`, `README.md`, `nextora-server/README.md`,
`nextora-server/AGENTS.md`, each package's `package.json` scripts, `docker-compose.yml`.

Known-good commands, from the two `package.json` files — lint, type-check and test run **one
package at a time, from that package's directory**:

| Job | `nextora-server` | `nextora-client` |
|---|---|---|
| Lint | `npm run lint` (oxlint, type-aware) | `npm run lint` (eslint) |
| Type-check | `npm run build` (`nest build`) | `npm run typecheck` (`tsc -b`) |
| Unit tests | `npm test` (Vitest) | — |
| E2E tests | `npm run test:e2e` | — |
| Dev server | `npm run start:dev` → `localhost:3000/api` | `npm run dev` → `localhost:5173` |
| Migrations | `npm run migration:generate -- <path>`, `migration:run`, `migration:revert`, `migration:show` | — |

Postgres: `docker compose up -d` from the repo root, host port **5433**.

## Step 4 — Write SKILL.md

### Frontmatter

```yaml
---
name: <same as the directory; lowercase, digits, hyphens>
description: >
  <Third person, present tense. What it does and what it produces, then the triggers —
  "Use whenever ...", with the user's real phrases in both languages. Under 1024 characters.
  Name the neighbouring skill it is easiest to confuse this with and how it differs.>
---
```

The description is the whole triggering mechanism: it is the only part loaded until the skill
fires. Describe **when to reach for it**, not the steps inside — a summary of the workflow invites
following the summary instead of opening the file.

Optional keys, only when they earn their place:

- `allowed-tools: Read, Bash(npm run *)` — narrows what the skill may use.
- `argument-hint: "[package]"` — shown next to `/skill-writer` in the slash menu.
- `disable-model-invocation: true` — slash-command only; the model will never fire it on its own.
- `model: sonnet` — pins a model for a cheap mechanical skill.

### Body

Write it in **English**, like the rest of the codebase. The Serbian exceptions in `CLAUDE.md` are
end-user UI copy and the owner's prose files; a skill is neither. Serbian trigger phrases inside
the `description` are the one exception — they are there to match what the user types.

A body that works here:

```markdown
# <Title>

<One paragraph: whose job this is and what "done" looks like.>

## <Step 1 name>
<Imperative instructions. Real paths, real commands, real file names.>

## <Step 2 name>
...

## Verification
<How the skill proves its own work — the commands to run, the output that means pass.>

## Out of scope
<What it hands back to the user or to another skill.>
```

Rules that hold regardless of shape:

- Keep `SKILL.md` under ~200 lines. Heavier material goes to `references/<topic>.md`, linked from
  the body with one line saying when to open it.
- One worked example beats five sketches. Use real identifiers from this repo.
- Invoke bundled scripts through their interpreter (`node scripts/tool.js`), never by bare path.
- Do not restate `CLAUDE.md`. Link to it; it is already loaded every session.
- Encode the repo's traps the new skill could trip on: ESM, so relative imports end in `.js` and
  there is no `__dirname` (use `import.meta.dirname`); Vitest, so mocks are `vi.fn()`;
  `synchronize` is off, so schema changes are migrations; entity files are `*.entity.ts` with
  explicit `type` and `name` on every column.

## Step 5 — Verify before handing over

```bash
cd "$(git rev-parse --show-toplevel)"
for f in .claude/skills/*/SKILL.md; do
  dir=$(basename "$(dirname "$f")")
  name=$(awk -F': *' '/^name:/{print $2; exit}' "$f")
  head -1 "$f" | grep -q '^---$' || echo "$dir: missing frontmatter"
  [ "$dir" = "$name" ] || echo "$dir: name is '$name'"
  awk '/^description:/{f=1;next} /^[a-z-]+:|^---$/{f=0} f' "$f" | sed 's/^ *//' | tr -d '\n' | wc -c |
    awk -v d="$dir" '$1>1024{print d": description "$1" chars, limit 1024"}'
done
```

Then, by hand:

- Every command in the file has been run in this session, or is marked as unverified.
- The description contains the phrases the user said they would type.
- A reader who knows nothing about the task could follow it start to finish.

A skill added mid-session may not appear in the skill list until the session restarts — tell the
user to restart and run `/<name>`, rather than concluding it is broken.

Testing the new skill with a throwaway subagent is the strongest check, but **ask first**; do not
spawn agents on your own initiative.

Finally, commit the skill directory on its own, so it is easy to revert:
`git add .claude/skills/<name> && git commit`.

## Anti-patterns

- A description that narrates the workflow instead of the trigger — it fires on nothing, or on
  everything.
- A command copied from memory. Run it.
- A story about one past session ("when we fixed the rate limiter, we..."). Skills are reference,
  not history.
- A `SKILL.md` that grew to 400 lines because nothing was pushed into `references/`.
- Rules already in `CLAUDE.md`, restated and now free to drift out of sync.

## Out of scope

This skill writes and revises skill files inside this repo's `.claude/skills/`, and nothing else.
It does not implement the feature the new skill describes, and it does not write to
`~/.claude/skills/`, to another repo, or to any path outside the working tree.
