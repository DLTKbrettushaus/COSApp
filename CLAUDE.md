# CoS App — Working Agreements

- Explain what you changed and why in plain, non-developer language at the end of every session.
- Commit after every working change with a plain-English message. Never leave the repo in a broken state at session end.
- Never run destructive database commands (DROP, DELETE, TRUNCATE) or touch production data without asking first.
- One app, one repo. Do not introduce new services, databases, or frameworks without asking.
- The feeder JSON contracts are owned by the Cowork skills. The app adapts to them; never change a contract from the app side.
- Secrets live in .env files which are gitignored; never hardcode or commit them.
