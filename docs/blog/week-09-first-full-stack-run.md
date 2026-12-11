# Week 9: First Full-Stack Run — Live Features Beyond Green Cucumber

*By Ergens Hyso, Kristine Megrelishvili and Antonio Kanani*

## Contents

1. [What “live” means for StudyHub](#1-what-live-means-for-studyhub)
2. [Live feature walkthrough](#2-live-feature-walkthrough)
   - [Create a task (browser)](#create-a-task-browser)
   - [Schedule meeting + availability](#schedule-meeting--availability)
3. [Cucumber is still green — and still domain-only](#3-cucumber-is-still-green--and-still-domain-only)
4. [What broke or surprised us on the full stack](#4-what-broke-or-surprised-us-on-the-full-stack)
5. [Scope check: what we can click today](#5-scope-check-what-we-can-click-today)
6. [What we learned this week](#6-what-we-learned-this-week)
7. [Reflection on AI use](#reflection-on-ai-use)
   - [Team checklist before WordPress](#team-checklist-before-wordpress)

Week 7 gave us a [Software Architecture Document](../architecture/rup-software-architecture.md). Week 8 showed [task CRUD](week-08-from-architecture-to-features.md) on that map. This week we do what several other teams are doing for Week 9: **run the real stack**, click through the use cases in the browser, and be honest about what Cucumber does — and does not — prove.

> Talk2Me’s Week 9 is “first implementation + live feature tests + simulator”. Knit Happens rebuilt toward a running MVC app. LeaveBetter caught up the SAD and showed behave green. StudyHub already had SAD and passing Gherkin; our gap was the same one Talk2Me named: **passing tests are not the same as a running product**.

## 1. What “live” means for StudyHub

Three processes have to be up:

| Process | How | URL / port |
| :---- | :---- | :---- |
| PostgreSQL | `npm run db:up` (Docker) | host **55432** |
| Express API | `npm run migrate` then `npm run dev` | http://localhost:4000 |
| React (Vite) | same `npm run dev` | http://localhost:5173 |

Full steps are in the [README](../../README.md). Health check: `GET /api/health`.

Landing page and dashboard after register:

![StudyHub home](../screenshots/week09-home.png)

![Dashboard after login](../screenshots/week09-dashboard.png)

## 2. Live feature walkthrough

We walked the two High-priority use cases end to end in the UI, not only in Gherkin.

### Create a task (browser)

1. Register / log in → open a group → **Tasks** tab.
2. Create a task with title, due date, optional assignee.
3. Try a **past** due date → API returns **409** with `needsConfirmation` → UI asks to confirm → create succeeds.
4. Change status or delete (with confirmation dialog).

That path hits View → Controller → Model for real: `GroupDetail.jsx` → `POST /api/groups/:groupId/tasks` → `validateCreateTask` → SQL. Membership and auth cookies matter here; Cucumber never opens a browser.

![Groups list](../screenshots/week09-groups.png)

![Create task on group board](../screenshots/week09-create-task.png)

Week 8 code shots still apply for the controller: [POST route](../screenshots/router_post.png), [delete confirm](../screenshots/delete_task.png).

### Schedule meeting + availability

1. Set availability under `/app/availability` (ISO date-time slots in the DB).
2. Open the group **Meetings** tab → StudyHub loads `GET .../meetings/common-times`.
3. Create a meeting and accept / decline as another member.

Domain logic for “who is free” is still `findCommonTimes` in `server/src/services/meetings.js` — the same helper Cucumber exercises through the in-memory adapter in `src/meetings.js`. The **shape of the times** differs: Gherkin uses labels like `"Mon 10:00"`; the running app stores real timestamps. That is a good example of why a green suite does not replace a manual run.

![Meetings tab](../screenshots/week09-meetings.png)

![Availability page](../screenshots/week09-availability.png)

## 3. Cucumber is still green — and still domain-only

```bash
npm test
```

**11 scenarios, 66 steps, all passed** (also on GitHub Actions via `.github/workflows/test.yml`).

![Cucumber test run](../screenshots/cucumbertest.png)

What the suite actually covers:

```text
Gherkin (.feature)
    --> step definitions
        --> src/ adapters (in-memory Group / MeetingPlanner)
            --> server/src/services/  (shared rules)
```

What it does **not** cover:

- Express routes, cookies, CORS
- PostgreSQL / migrations
- React UI and the past-due confirmation dialog
- Email side effects (still a console stub unless SMTP is configured)

So Week 9’s job was the middle and right of this picture: prove the same rules still hold when HTTP and the database are in the path.

## 4. What broke or surprised us on the full stack

A short friction log (the Talk2Me / Knit Happens “mistakes so you don’t have to” section):

1. **Docker / migrate order** — Vite can start while the API is still down, or the API can fail if Postgres is not up or migrations were skipped. Symptom: proxy errors on `/api/auth/me`. Fix: `db:up` → `migrate` → `dev`.
2. **Past-due is a 409, not a soft warning** — the UI must understand `needsConfirmation`. Without that, “create task” looks broken even though the Controller is doing the right thing.
3. **Email looks “done” in the use case** — assignee notification is wired, but `server/src/services/email.js` logs to the console unless `SMTP_URL` is set. Fine for local demos; not production mail.
4. **SRS diagram vs formal specs** — the use case diagram below lists many use cases. Courses, notes, calendar export and dashboard already work in the app, but only [Create a task](../use-cases/create-task.md) and [Schedule meeting](../use-cases/schedule-meeting.md) have full specs + Cucumber. Scope is wider than the tested slice.

![StudyHub use case diagram showing the scope of the application](../diagrams/use-case-diagram.png)

## 5. Scope check: what we can click today

| Area | In the running app | Formal UC + Cucumber |
| :---- | :---- | :---- |
| Auth (register / login / session) | Yes | No dedicated feature file |
| Groups / members / join | Yes | Background only |
| Tasks CRUD | Yes | Yes — `create_task.feature` (5 scenarios) |
| Meetings + common times | Yes | Yes — `schedule_meeting.feature` (6 scenarios) |
| Availability | Yes | Indirectly via meeting scenarios |
| Courses + deadlines | Yes | No |
| Notes | Yes | No |
| Dashboard / calendar `.ics` | Yes | No |

## 6. What we learned this week

Green Gherkin was necessary but not sufficient. The shared `services/` layer kept browser behaviour aligned with Week 5 scenarios for tasks and meetings; everything around that layer (Docker, cookies, UI confirmation, email stub) only showed up when we ran `npm run dev` and clicked. That matches Talk2Me’s lesson: fakes test logic; the platform has to be tested on the platform.

## Reflection on AI use

We used Cursor to compare peer Week 9 posts (Talk2Me, Knit Happens, LeaveBetter) with our Week 7–8 hand-ins and to draft this “full-stack run” outline. Choosing **not** to rewrite the SAD, and focusing on live Create-task / Schedule-meeting plus the Cucumber gap, was a team decision. Checking the app — migrate order, 409 confirmation, email stub — stayed with us.

---

### Team checklist before WordPress

- [x] Screenshots: home, dashboard, groups, create task, meetings, availability
- [ ] Optional demo screencast: login → group → create task (past due) → meetings common times
- [ ] Publish + category **Week 9** + About link
- [ ] Push markdown + screenshots to private + public GitHub
