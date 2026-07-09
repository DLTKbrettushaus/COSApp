# CoS App - Phase 1 Build Brief

Owner: Bret Tushaus
Goal: Replicate the current Chief of Staff HTML dashboard as a real web application on Deltek Canvas, backed by Postgres, single user (Bret only). The Cowork skills and schedules stay exactly as they are; the only Cowork change is adding a POST step to each feeder at the end of this phase.

Guiding rule: agents keep the judgment, code takes the rendering, Postgres takes the state.

---

## 1. What we are building

A single Next.js application, deployed as one container to Canvas, with:

- A Postgres database holding every feeder payload as history
- An ingest API the Cowork feeders POST to
- Authenticated web pages replicating the current dashboard tabs

Explicitly OUT of scope for Phase 1: multi-user/team access, write-back to Notion or Smartsheet, embedded Q&A agent, any change to skill logic or schedules.

## 2. Stack (deliberately boring)

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Postgres 16 (Docker locally, Canvas-provisioned in production)
- Drizzle ORM for schema and queries
- Auth.js with Microsoft Entra ID provider, allowlisted to brettushaus@deltek.com (stopgap until app registration: shared-secret login page)
- One repo, one app, one container. No microservices, no separate front end.

## 3. Data model

One table carries the whole system:

```sql
CREATE TABLE feeds (
  id          bigserial PRIMARY KEY,
  feed_name   text NOT NULL,
  as_of       timestamptz NOT NULL,
  payload     jsonb NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX feeds_latest ON feeds (feed_name, as_of DESC);
```

Each feeder run inserts one row; `payload` is the feeder's JSON exactly as produced today. Every tab renders from the newest row per feed. History is automatic (every run is a row). Do not normalize into per-feed tables in Phase 1; promote fields to real columns only when a future feature needs cross-feed queries.

Feed registry (feed_name values, matching today's dashboard-data files):

| feed_name | Cadence today | Dashboard section |
|---|---|---|
| cos-signals | daily 8:06 | Top signals this week |
| dinakar-orbit | daily 8:49 | Dinakar's Orbit |
| direct-reports | daily 8:51 | Direct Reports |
| vertical-performance | daily 8:30 | Vertical Performance tab |
| vertical-budget | monthly, manual | Vertical Budget tab |
| release-readiness | weekly Wed | Release readiness |
| ai-sdlc | weekdays 7:28 | AI-SDLC Initiative tab |
| ai-pm-trends | weekly Mon | AI & PM Pulse |

Backfill: load `vertical-performance-history.json` as one row per weekly snapshot so the trend charts have history from day one.

## 4. API

```
POST /api/ingest/{feed_name}
  Header: X-Ingest-Key: <long random secret, env var>
  Body: the feeder JSON, verbatim
  Behavior: validate it parses as JSON and feed_name is in the registry,
            insert row, return 200 with {id, as_of}
  Reject: unknown feed, bad key, non-JSON body (this replaces the
          dashboard-json-guardrail task: a bad payload is refused,
          never rendered, and the previous good row keeps serving)

GET /api/feeds/{feed_name}/latest   (session-authenticated, used by pages)
GET /api/feeds/{feed_name}/history  (session-authenticated, for trends)
```

## 5. UI

`reference/cos-dashboard.html` is the design spec. Same tabs, same sections, same information hierarchy. Each section becomes a component that receives its feed's payload. Improvements allowed in Phase 1 only where free: real tab routing, a per-feed "as of" timestamp, and a small Feed Health strip (each feed, last received time, green/amber/red by expected cadence) which replaces the compositor's refresh timestamp.

Fixtures: `fixtures/*.json` are copies of the current dashboard-data files. All UI work happens against fixtures first; the database and live ingest come after the pages look right.

## 6. Milestones (one Claude Code session each)

- M1: Scaffold app, feeds table via Docker Postgres, ingest endpoint, fixture loader script, Signals tab rendering from the database. Definition of done: `curl -X POST` a fixture, refresh the page, see it.
- M2: All remaining tabs at visual parity with the reference HTML, fed from fixtures loaded into the local database.
- M3: Auth (Entra or stopgap), Dockerfile, deploy to Canvas, secrets set as env vars, production Postgres migrated, fixtures loaded, URL verified end to end.
- M4: Dual-run one feeder. Add to the cos-signals-feeder skill: after writing the JSON file, POST the same payload to the Canvas ingest URL. Verify rows arrive on schedule for several days.
- M5: Roll the POST step to all feeders. Run parallel with the static dashboard for one week. Then retire the dashboard-compositor and dashboard-json-guardrail scheduled tasks.

## 7. Working agreements (copy into CLAUDE.md in the repo)

- Explain what you changed and why in plain, non-developer language at the end of every session.
- Commit after every working change with a plain-English message. Never leave the repo in a broken state at session end.
- Never run destructive database commands (DROP, DELETE, TRUNCATE) or touch production data without asking first.
- One app, one repo. Do not introduce new services, databases, or frameworks without asking.
- The feeder JSON contracts are owned by the Cowork skills. The app adapts to them; never change a contract from the app side.
- Secrets live in .env files which are gitignored; never hardcode or commit them.

## 8. Session 1 kickoff prompt (paste into Claude Code, opened in C:\dev\cos-app)

> Read cos-app-build-brief.md in this folder in full. We are executing Milestone M1 only.
>
> I am not a developer. Explain decisions in plain language, keep the stack exactly as the brief specifies, and commit after every working step.
>
> Set up: a Next.js + TypeScript + Tailwind app, a docker-compose file for local Postgres 16, the feeds table via Drizzle, the POST /api/ingest/{feed} endpoint with X-Ingest-Key auth from .env, and a script that loads every file in /fixtures into the feeds table. Then build the Top Signals tab rendering the latest cos-signals payload, using reference/cos-dashboard.html as the visual spec.
>
> Definition of done: docker compose up, npm run dev, fixtures loaded, I open localhost:3000 and see my signals; a curl POST of the fixture with the key inserts a new row and the page shows it. Initialize git, create a sensible .gitignore, write the CLAUDE.md from section 7 of the brief, and commit.

## 9. Bret's one-time setup checklist

1. Install: Node LTS, Git, Docker Desktop, Claude Code
2. Create `C:\dev\cos-app` (outside OneDrive; sync fights node_modules)
3. Copy this brief into the folder
4. Copy `ChiefofStaff\dashboard\dashboard-data\*.json` into `cos-app\fixtures\`
5. Copy `ChiefofStaff\dashboard\cos-dashboard.html` into `cos-app\reference\`
6. Create the private remote (Deltek Azure DevOps or private GitHub, whichever is sanctioned) and note the URL for Claude Code to push to
7. Open Claude Code in the folder, paste the Session 1 prompt

## 10. Questions for the Canvas team (ask before M3)

1. How do I deploy: connect a repo, push a container image, or something else? Is there a build pipeline?
2. How is Postgres provisioned, and is it backed up? How do I get the connection string as an env var?
3. Can Entra ID SSO sit in front of the app, or do I handle auth in-app? If in-app, who creates the Entra app registration?
4. How are secrets/env vars managed?
5. Is the public URL stable, and can it be restricted to the Deltek network/VPN? (Preferred while the data includes bookings and budget.)
6. Any constraints on container size, Node version, or outbound network calls?

## 11. What stays in Cowork (unchanged)

All 14 scheduled skills, the Notion-writing skills (briefing, MPM, coach, preps), the Context Portfolio, and all connectors. Cowork remains the lab: new feeders get prototyped there against the file-based flow, then promoted by registering the feed name and adding the POST step. The compositor and guardrail retire at M5; everything else is permanent.
