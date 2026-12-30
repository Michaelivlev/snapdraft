# Working on SnapDraft

- Read `ARCHITECTURE.md` first. Edit only files in `src/`; open just the one file the change needs.
- Never read or grep `index.html` or `index-source.html` – they are built outputs (200–500 KB).
  To find a name, grep `src/` (e.g. `grep -n "function beamTpl" src/js/*.js`).
- After editing: `node tools/build.js` (and `--obf` for a release), then test the built file.
- Commit `src/` together with the rebuilt `index-source.html` and `index.html`.
- Project status, decisions, release steps and working rules: `CLAUDE CODE/PROJECT.md`. Open tasks: `CLAUDE CODE/TASKS.md`.
  Read them when starting a new session, and update them when a task is finished or a decision is made.
