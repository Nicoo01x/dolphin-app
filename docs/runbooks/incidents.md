# Incidents

How to run an incident for Dolphin's hosted services, and how to keep status.odolphin.tech current
while it happens. Agents: `.agents/skills/incident-triage/SKILL.md` does the first pass of the
"Where to look first" section and drafts the status message. A human posts it.

## status.odolphin.tech

The link in the product is `COMPANY.STATUS_URL` in `packages/shared/src/constants.ts`. Nothing in
this repo configures the status page, its monitors or the on-call rotation.

## Severity

| Level | Meaning | Examples | Status page |
|---|---|---|---|
| **SEV1** | Most users cannot use Dolphin, or data is at risk. | API down; sign-in broken for everyone; relay down, so no remote host connects; a migration locks auth tables. | Required, in 15 minutes or less. |
| **SEV2** | One core feature is broken or much slower for many users, and a workaround exists or the rest works. | Remote access broken in one region; Linear or GitHub integrations stop syncing; web app errors on one page. | Required, in 30 minutes or less. |
| **SEV3** | Small or partial effect. | One integration degraded; slow queries on a background job; a desktop release bug with a known fix. | Optional. Post if users report it. |

When unsure, pick the higher level. It is easy to lower the level later.

Local-only problems (one user's host-service, one machine's terminals) are support issues, not
incidents. Send them through the `dolphin:doctor` skill (`dolphin:doctor` on older builds) and
support.

## Who declares an incident

Any team member can declare one. Do not wait for permission. The person who declares is the
**incident lead** until they hand it off in the incident channel. The lead:

1. Sets the severity.
2. Owns the status page updates, or names one person to do them.
3. Names who investigates and who talks to users.
4. Declares the incident resolved.

Agents never declare an incident or post an update. They gather signals and draft messages for the lead.

## Where to look first

Look in this order. Stop when you find a cause that explains what users see.

1. **Recent deploys.** A `Deploy Production` run on `main` (`.github/workflows/deploy-production.yml`)
   starts on every push. Run `gh run list --workflow "Deploy Production" --limit 5` and compare the
   times to the start of the problem. The `deploy-database` job runs migrations. A migration that
   holds a lock can take the API down. See
   `.agents/skills/db-migrations/SKILL.md`.
2. **Sentry.** Look for new issues or a spike in every project: api, web, admin, marketing, docs,
   relay (it also holds realtime), sandbox, desktop, host-service, mobile. A new issue with a
   large event count that started after a deploy is the strongest signal.
3. **Health checks.**
   - Relay: `https://relay.odolphin.tech/health` returns `{"ok":true,"proto":2}`.
   - Realtime: `https://realtime.odolphin.tech/health` returns `{"ok":true}`.
   - API: `https://api.odolphin.tech/api/health` returns `{"ok":true,"database":"ok"}` with 200.
     It reads one row from `auth.users` and from `auth.organizations`. A 503 with
     `"database":"timeout"` means that the read did not finish in 3 seconds (look for lock
     waits). A 503 with `"database":"error"` means that the query failed immediately (look for
     a connection or configuration problem).
4. **Vercel.** api, web, marketing, admin and docs run there. Look at the deployment list,
   the runtime logs (`vercel logs`) and the function error rate. `vercel rollback` is the fastest
   fix for a bad API or web deploy. Use it before you try a fix forward, unless a migration has
   already run.
5. **Cloudflare.** relay, realtime, usercontent and the sandbox gate run as Workers (`wrangler deploy`).
   Look at the Workers logs and errors in the Cloudflare dashboard.
6. **Database (Neon).** Look for lock waits, long queries and connection count. `automation_events`
   has slow reads by design, so it is not a cause without more proof.
7. **Host-service.** Host-service runs on user machines, not on our servers. If many users report
   hosts offline, the cause is usually the relay or the API, not host-service. Look at the relay
   first, then at the Sentry desktop project for a spike on one version.
8. **Upstream providers.** Status pages for Vercel, Cloudflare, Neon, GitHub, and the model providers.

## Status page updates

Update the page when you declare a SEV1 or SEV2. After that, post an update at least every 30
minutes for SEV1 and every 60 minutes for SEV2, even when there is nothing new. Say "no change" in
that case.

Rules for the text:

- Write about what users see, not about the internal cause. Do not name people, customers, or vendors in a way that blames them.
- Do not guess a time for the fix. Give the time of the next update.
- Use UTC times.
- Keep each update to three sentences or less.

### Investigating

> We are investigating reports that **[what users see, for example "remote hosts show as offline"]**.
> **[Who is affected, for example "Some users"]** may be affected. We will post an update by **[HH:MM UTC]**.

### Identified

> We have found the cause of **[what users see]**: **[cause in plain words, for example "a change we
> deployed at 14:02 UTC"]**. We are **[fix, for example "rolling back that change"]**. We will post an update by **[HH:MM UTC]**.

### Monitoring

> We have applied a fix for **[what users see]**, and **[the service]** is working again. We are
> monitoring the results. **[Action for users, if any, for example "If your host still shows offline, restart Dolphin."]**

### Resolved

> This incident is resolved. **[What users saw]** from **[HH:MM]** to **[HH:MM UTC]**.
> **[One sentence about the cause and what we will change.]** We are sorry for the disruption.

## Communication checklist

When you declare:

- [ ] Open an incident channel or thread, and post the severity, the lead, and a one-line summary.
- [ ] Post "Investigating" on status.odolphin.tech (SEV1 and SEV2).
- [ ] Tell support (Plain) and Discord moderators, so that they link the status page in replies and do not guess.

During the incident:

- [ ] Post updates on the schedule above.
- [ ] Record the timeline in the incident channel: times, actions, and who did them.
- [ ] To stop deploys, run `gh workflow disable "Deploy Production"`, and post that you did it.
      This does not stop a run that is queued or in progress. Find them with
      `gh run list --workflow "Deploy Production" --status queued` and `--status in_progress`,
      and cancel each with `gh run cancel <id>`. Do not cancel a run while its `deploy-database` job applies a migration,
      unless the migration is the cause.

When it is resolved:

- [ ] Post "Resolved" on the status page.
- [ ] Enable deploys again if you disabled them.
- [ ] Reply to the support threads and Discord posts that the incident caused.
- [ ] For SEV1 and SEV2, write a post-mortem in 48 hours or less: timeline, cause, effect, and follow-up tickets (use the `ticket-format` skill).
