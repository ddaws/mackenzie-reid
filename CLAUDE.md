# CLAUDE.md

Guidance for Claude Code (or any agent) working in this repository.

## Keep command output quiet

Tests, builds, and dependency installs can produce a lot of output. Always
prefer the quiet/silent form to save context and usage:

- `npm ci --silent` / `npm install --silent` (or append `--silent` to any
  `npm run <script>` invocation, e.g. `npm run build --silent`)
- `npx vitest run --silent` for one-off test runs (the `test`, `test:unit`,
  and `test:build` npm scripts can also be run with `--silent` appended)
- Redirect or trim output when a tool doesn't support a quiet flag (e.g.
  `| tail -n 20`) rather than reading a full verbose log.

Only drop `--silent` when actively debugging a failure and you need the
full output to diagnose it.
