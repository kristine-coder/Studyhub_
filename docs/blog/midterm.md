# Midterm: StudyHub at the End of Elaboration

*By Ergens Hyso, Kristine Megrelishvili and Antonio Kanani*

## Contents

1. [Business case](#1-business-case)
   - [Scope of release 1](#scope-of-release-1)
2. [Trust in project management](#2-trust-in-project-management)
   - [RUP phases with Scrum inside](#rup-phases-with-scrum-inside)
   - [Scrum in YouTrack](#scrum-in-youtrack)
   - [Retrospective effort estimates](#retrospective-effort-estimates)
   - [Why iterative](#why-iterative)
   - [Risks](#risks)
3. [Technical competence](#3-technical-competence)
   - [Live demo](#live-demo)
   - [Extent of functionality](#extent-of-functionality)
   - [Architecture](#architecture)
4. [Quality](#4-quality)
   - [Testing](#testing)
   - [Toolchain and automation](#toolchain-and-automation)
5. [Written hand-in (RUP templates)](#written-hand-in-rup-templates)
6. [What we hand over](#what-we-hand-over)
7. [Reflection on AI use](#reflection-on-ai-use)

This post is our midterm hand-in. It follows the grading criteria: first how the exam works, then one section for each part of the oral grade (business case, project management, technical competence, quality), and finally the written hand-in with every RUP document linked in one place.

**Try it live:** [studyhub-xugb.onrender.com](https://studyhub-xugb.onrender.com). Register with any email address, create a group, add a task. (Free hosting: the first request after a pause can take up to a minute.)

| | Link |
| :---- | :---- |
| Code | [github.com/kristine-coder/Studyhub_](https://github.com/kristine-coder/Studyhub_) |
| Scrum board (YouTrack) | [STU agile board](https://kristine2473.youtrack.cloud/projects/STU/agiles/204-1/current) |
| YouTrack dashboard | [Burn-down and cumulative flow](https://kristine2473.youtrack.cloud/dashboard?id=177-3) |
| CI (GitHub Actions) | [Test runs](https://github.com/kristine-coder/Studyhub_/actions) |

The handout and slides are shared separately for the oral presentation.

## 1. Business case

Group work gets chaotic. Tasks are spread over three group chats, nobody knows who is writing the conclusion, and finding a time when everyone can meet takes days of polls. StudyHub puts course deadlines, group tasks with an owner, meetings and shared notes in one place, and finds the times when every group member is free.

Why not Teams or Notion? Those are general tools. StudyHub combines course deadlines, task owners and common meeting times for student groups, and users can delete their account and all their data (GDPR).

### Scope of release 1

The rectangle is release 1, and everything inside it runs in the live app. The two use cases with a thick border have a full specification, an activity diagram and a Cucumber feature file. *Send reminders* is dashed because emails are written to the server log until we connect a real SMTP service. The box at the top lists what StudyHub deliberately does **not** do.

![StudyHub use case diagram with scope](../diagrams/use-case-diagram-scope.png)

The non-functional requirements the client cares most about are in the [SRS](../SRS.md): it works on phones down to 360 px width, it follows GDPR (users can delete their account and all their data), and it targets WCAG 2.1 AA accessibility.

## 2. Trust in project management

### RUP phases with Scrum inside

We follow the RUP phases and run Scrum sprints inside them. We are at the end of Elaboration.

| Phase | Weeks | Result |
| :---- | :---- | :---- |
| Inception | 1–5 | Vision, SRS, use case model, two UC specifications, Cucumber tests |
| **Elaboration** | 6–midterm | Architecture (SAD), running full-stack build, live deployment |
| Construction | follow-on team | Remaining feature files, unit tests, real email, metrics |
| Transition | final release | Hand-over pack: code, docs, board and live app |

### Scrum in YouTrack

Introduced in [Week 6](week-06-in-progress.md). Every issue (`STU-…`) has an assignee, an estimate, and the custom fields **Phase**, **Workflow** (Requirements, Analysis & Design, Implementation, Test, Project Management) and **Use case**. Sprints are named after the RUP phase (`Elaboration#1`, …). The issue ID goes into every commit message, so the commits show up on the issue.

- [Agile board](https://kristine2473.youtrack.cloud/projects/STU/agiles/204-1/current)
- [Dashboard with burn-down and cumulative flow by RUP workflow](https://kristine2473.youtrack.cloud/dashboard?id=177-3)

### Retrospective effort estimates

We set up YouTrack in Week 6 but did not consistently log time. For Elaboration #2–#4, we reconstructed the issues and used team-confirmed, rounded estimates of the work. These are not timer records or a planned-vs-actual comparison.

| Person | Role | Req. | A&D | Impl. | Test | PM | Unallocated | Total |
| :---- | :---- | ----: | ----: | ----: | ----: | ----: | ----: | ----: |
| Ergens Hyso | Architecture, planning, workflow | 3 h | 10 h | 7 h | 1 h | 4 h | 12 h | 37 h |
| Kristine Megrelishvili | Full-stack development | 4 h | — | 32 h | 3 h | 8 h | — | 47 h |
| Antonio Kanani | UI/UX, WordPress blog | 3 h | 9 h | — | — | 13 h | 3 h | 28 h |
| **Team** | | **10 h** | **19 h** | **39 h** | **4 h** | **25 h** | **15 h** | **112 h** |

The revised estimates include 15 h that aren’t yet broken down by issue or workflow (12 h Ergens, 3 h Antonio). A dash means no estimate was included for that person and workflow. The total excludes Elaboration #1. We are exchange students here for one semester, so open work is documented for the next developer rather than planned as our own next semester.

### Why iterative

We could not know in week 1 how hard "find a common meeting time" or the full-stack setup would be. Short iterations let us build one slice, test it, and adjust the plan. [Week 9](week-09-first-full-stack-run.md) proved this: running the real stack exposed problems the green Cucumber suite could not show (start-up order, the past-due confirmation in the UI, the email stub), and we fixed them in the next sprint instead of at the end.

### Risks

| Risk | How we handle it |
| :---- | :---- |
| Free hosting sleeps after 15 minutes | Wake the app before the demo; local build as a backup |
| Only two use cases have automated tests | More feature files are documented as open work for the next developer |
| A team member is unavailable | Every area has a second person who knows it |

## 3. Technical competence

### Live demo

We show the running app in the browser, told as one student's week:

1. **Dashboard:** everything due this week, from every course and group, sorted by date.
2. **Create a task** in the group "SE Project", due Friday, assigned to a teammate.
3. **Past due date:** the app asks for confirmation, a rule straight from the use case specification.
4. **Second window:** the teammate sees the task and sets it to *In progress*.
5. **Meetings:** StudyHub shows the common free times; we schedule one and the teammate accepts.
6. **Calendar export:** one `.ics` file for Google or Outlook.

The walkthrough with screenshots is in [Week 8](week-08-from-architecture-to-features.md) (task CRUD) and [Week 9](week-09-first-full-stack-run.md) (full-stack run).

### Extent of functionality

| Area | Running app | Spec + Cucumber |
| :---- | :---- | :---- |
| Register, log in, reset password, edit / delete account | Yes | — |
| Courses and deadlines | Yes | — |
| Study groups, invitations, members | Yes | Background steps |
| Tasks (create, list, update status, delete) | Yes | `create_task.feature` (5 scenarios) |
| Availability and common meeting times | Yes | `schedule_meeting.feature` (6 scenarios) |
| Meetings (create, accept / decline) | Yes | `schedule_meeting.feature` |
| Shared notes | Yes | — |
| Dashboard and calendar export (.ics) | Yes | — |
| Email reminders | Console stub | — |

### Architecture

StudyHub uses **Model–View–Controller**: React pages are the View, Express routers plus the auth middleware are the Controller, and the domain services plus PostgreSQL are the Model.

#### WebStorm dependency diagrams

**Frontend** — generated from `client/src/main.jsx`:

![React entry point and its imported modules](../diagrams/main_react_diagram.png)

**Backend** — generated from `server/src/index.js`:

![Express entry point and its route and middleware dependencies](../diagrams/index%20diagram.png)

The exports show source imports. React calls Express over HTTP; Express accesses PostgreSQL through the server code. These runtime connections are shown in the deployment diagram below.

#### Deployment diagram

![Runtime connections between the React client, Express API, PostgreSQL, and SMTP provider](../diagrams/deployment.png)

#### Database model

![StudyHub PostgreSQL entity-relationship diagram](../diagrams/db-model.png)

- Code: React front end in [`client/`](../../client), Express API in [`server/`](../../server), schema in [`db/migrations`](../../db/migrations)
- Security: passwords hashed with bcrypt, the session is a signed JWT in an httpOnly cookie, every group route checks membership, HTTPS on Render.
- Hosting: Render (Frankfurt) for the app and Neon PostgreSQL for the data. The infrastructure is code in [`render.yaml`](../../render.yaml). (If asked where the database lives: name the Neon region honestly; the app itself is in Frankfurt.)
- Running it locally takes three commands: `npm run db:up`, `npm run migrate`, `npm run dev` (see the [README](../../README.md)).

## 4. Quality

### Testing

Introduced in [Week 5](week-05-testing-with-cucumber.md). Gherkin feature files describe the two specified use cases:

- [create_task.feature](../../features/create_task.feature)
- [schedule_meeting.feature](../../features/schedule_meeting.feature)

`npm test` runs **11 scenarios with 66 steps**, all green. The rule `validateCreateTask` is used by both the API and the Cucumber steps, so the tests check the same rule that runs in production.

![Cucumber test run](../screenshots/cucumbertest.png)

What is not tested yet: the HTTP routes and the UI have no automated tests. Unit and API tests are documented as open work for the next developer.

### Toolchain and automation

| Step | Tool | What happens |
| :---- | :---- | :---- |
| Plan | YouTrack | Issue with estimate, Phase, Workflow, Use case |
| Code | WebStorm | *Open Task* from YouTrack, issue ID in the changelist name |
| Commit | Git + GitHub | Commit message contains `STU-…`, so it appears on the YouTrack issue |
| Test | GitHub Actions | Every push and pull request runs the Cucumber suite ([workflow](../../.github/workflows/test.yml)) |
| Deploy | Render + Neon | Every push to `main` builds and redeploys the app; migrations run on start |

## Written hand-in (RUP templates)

| Artifact | Document | Introduced in | Who |
| :---- | :---- | :---- | :---- |
| Vision | [Week 1 post](week-01-introduction.md) | Week 1 | Ergens, Kristine, Antonio |
| Software Requirements Specification | [SRS.md](../SRS.md) | [Week 3](week-03-requirements-and-use-cases.md) | Antonio, Kristine |
| Overall use case diagram | [Shown above](#scope-of-release-1) · [PlantUML source](../diagrams/use-case-diagram-scope.puml) | Week 3 | Kristine |
| UC specification + activity diagram: Create a task | [create-task.md](../use-cases/create-task.md) | [Week 4](week-04-use-case-specification.md) | Kristine |
| UC specification + activity diagram: Schedule meeting | [schedule-meeting.md](../use-cases/schedule-meeting.md) | Week 4 | Antonio |
| Feature files and Cucumber tests | [features/](../../features) | [Week 5](week-05-testing-with-cucumber.md) | Kristine |
| Scrum board, sprints, time tracking | [YouTrack](https://kristine2473.youtrack.cloud/projects/STU/agiles/204-1/current) | [Week 6](week-06-in-progress.md) | Ergens |
| Workflow: IDE ↔ YouTrack ↔ GitHub, CI | [workflow](../../.github/workflows/test.yml) | Week 6 | Ergens |
| Software Architecture Document | [rup-software-architecture.md](../architecture/rup-software-architecture.md) | [Week 7](week-07-architecture-mvc.md) | Ergens |
| Module dependency, deployment and database diagrams | [Shown above](#architecture) | Week 7 | Ergens |
| UI/UX design | [Week 9 screenshots](week-09-first-full-stack-run.md) | Week 9 | Antonio |
| Running application (front end, back end, database, deployment) | [Live app](https://studyhub-xugb.onrender.com) · [code](https://github.com/kristine-coder/Studyhub_) | [Week 9](week-09-first-full-stack-run.md) | Kristine |
| WordPress journal (editing and publishing) | [studyhub185.wordpress.com](https://studyhub185.wordpress.com) | Week 1 | Antonio |

**Changes since the weekly posts:** the use case diagram now marks scope and test coverage; use case names are verb-plus-object goals; §3.1 headings in the SRS use verbs (*Managing accounts*, …); and the SRS is at version 1.4 (see its revision history).

## What we hand over

We are exchange students for this semester only. Release 1 is live; the open work below is documented on the board and in this post for the next developer:

- Connect a real SMTP service so reminders and invitations leave the server.
- Write feature files for log-in, courses and the dashboard.
- Add unit tests and code metrics to the CI pipeline.
- Keep the risk list and time estimates in YouTrack up to date every sprint.

## Reflection on AI use

We used Cursor AI to collect the links from our weekly posts, to redraw the use case diagram with the scope marked, and to arrange this post along the grading criteria. What is in scope, how the work is split and how we present it were team decisions. The test counts come from our test runs; the hours are retrospective estimates confirmed by the team.
