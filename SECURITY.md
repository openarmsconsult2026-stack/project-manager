# Security

## Reporting a vulnerability

Please email **openarmsconsult2026@gmail.com** with the subject
`security: project-manager` rather than opening a public issue.
Include reproduction steps and affected version (commit SHA).

## Threat model

ProjectFlow is a **single-operator local tool**. The trust boundary is the
machine running `npm run dev`. There is no authentication, no
multi-tenancy, no remote persistence, and no outbound network calls. All
state lives in a local `data.json` file that never leaves the host.

This is deliberate. Adding auth / per-user isolation / rate-limiting to a
tool that runs on `localhost:3000` for a single operator adds complexity
without reducing real risk — if an attacker has local filesystem access,
they already have the data.

What this means for you:
- **Do not expose the dev server to the public internet.** `next dev`
  binds to `0.0.0.0` by default; bind it to `localhost` or put it behind
  an SSH tunnel if you need remote access.
- **Do not run this on a shared workstation** without filesystem ACLs
  protecting `data.json`.
- **Do not deploy this to production** as-is. The API routes write to the
  local filesystem without authorization checks — that is safe on a
  laptop and unsafe on a VPS.

If you need a multi-user version of this, fork it and add real auth. The
current code is honestly pitched at "one person tracking their own
projects from the terminal-and-browser combo."

## Secret handling

- **No secrets in source or git history.** This tool has no external API
  integrations. There are no API keys, tokens, or credentials anywhere in
  the source tree.
- No `.env` file is required to run the app.
- Pre-commit `gitleaks` scan runs on every commit (see `.gitleaks.toml`).
- GitHub secret scanning is enabled for this public repo.

## Known limitations

- **File-based persistence has no locking.** If you open two browser tabs
  and save changes in both at once, the last write wins. For a
  single-operator tool this is fine; for anything else it isn't.
- **No input validation on free-text fields.** Task titles, descriptions,
  and tags accept arbitrary strings. Since they only ever render in
  React (which escapes by default) and never touch a database, SQL
  injection isn't a vector and XSS is blocked by React's default
  escaping. But if you extend this app to render raw HTML, revisit this.
- **No CSRF protection on API routes.** They're scoped to `localhost` and
  the app doesn't use cookies, so cross-site forgery has no foothold. If
  you deploy this publicly, add CSRF tokens or switch to a framework
  that handles it for you.
