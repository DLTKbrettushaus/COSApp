# CoS App — Working Agreements

- Explain what you changed and why in plain, non-developer language at the end of every session.
- Commit after every working change with a plain-English message. Never leave the repo in a broken state at session end.
- Never run destructive database commands (DROP, DELETE, TRUNCATE) or touch production data without asking first.
- One app, one repo. Do not introduce new services, databases, or frameworks without asking.
- The feeder JSON contracts are owned by the Cowork skills. The app adapts to them; never change a contract from the app side.
- Secrets live in .env files which are gitignored; never hardcode or commit them.

## Feed notes

- `vertical-performance` is the live daily feeder output — the payload the Vertical Performance tab renders. New rows arrive daily.
- `vertical-performance-snapshot` is the raw weekly flash history (from `fixtures/vertical-performance-history.json`, loaded by `npm run backfill-history`). It is history-only: no cadence expectation, excluded from Feed Health staleness checks (see `HISTORY_ONLY_FEEDS` in `src/lib/feeds.ts`). It is not rendered by the tab today; it exists so future trend charts have history.
