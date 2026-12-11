# Week 7: Architecture, MVC and the RUP Software Architecture Document

*By Ergens Hyso, Kristine Megrelishvili and Antonio Kanani*

## Contents

1. [Our chosen “framework” stack](#1-our-chosen-framework-stack)
2. [Does our stack generate simple CRUD — and do we use that?](#2-does-our-stack-generate-simple-crud--and-do-we-use-that)
3. [Screencasts (Cucumber / demo)](#35-screencasts-cucumber--demo)
4. [Architecture diagrams generated from code](#67-architecture-diagrams-generated-from-code)
   - [Frontend: `client/src/main.jsx`](#frontend-clientsrcmainjsx)
   - [Backend: `server/src/index.js`](#backend-serversrcindexjs)
5. [RUP architecture document — filled and online](#8-rup-architecture-document--filled-and-online)
   - [Section 2 — Model–View–Controller](#section-2--modelviewcontroller)
   - [Section 3 — Our MVC tooling](#section-3--our-mvc-tooling)
   - [Section 4 — Overall use case diagram](#section-4--overall-use-case-diagram)
   - [Section 5 — Logical view](#section-5--logical-view)
   - [Section 6 — Process view](#section-6--process-view)
   - [Section 7 — Deployment](#section-7--deployment)
   - [Section 8 — Implementation view](#section-8--implementation-view)
   - [Section 9 — DB model](#section-9--db-model)
   - [Sections 10–11](#sections-1011)
6. [What we still do by hand for the grade](#what-we-still-do-by-hand-for-the-grade)
7. [Reflection on AI use](#reflection-on-ai-use)

Week 6 put StudyHub on YouTrack with RUP tags. This week we document the **Lifecycle Architecture**: how the running React / Express / PostgreSQL code is structured, how it maps to MVC, and how that fills the RUP Software Architecture Document.

The filled document (online in the repo):

[StudyHub Software Architecture Document (RUP)](../architecture/rup-software-architecture.md)

## 1. Our chosen “framework” stack

The homework asks which framework we chose (Laravel, Django, Rails, Spring, …). StudyHub is not built on one of those full-stack MVC frameworks. We chose a small JavaScript stack that the whole team can read and that already matches our Cucumber tests:

| Layer | Choice | Why |
| :---- | :---- | :---- |
| Front end (View) | **React** with Vite and React Router | Screens in the browser, works on phone and desktop |
| Back end (Controller) | **Node.js + Express** REST API | Same language as our tests; clear HTTP routes |
| Data (Model) | **PostgreSQL** with SQL migrations | Clear tables for users, groups, tasks, meetings |

That decision was already sketched in [Week 2](week-02-team-technology-setup.md). This week we treat it as the architecture we must prove, not only describe.

## 2. Does our stack generate simple CRUD — and do we use that?

**No.** Express and React do **not** generate Create / Read / Update / Delete screens or controllers the way Rails scaffolds or Django admin can.

We write CRUD ourselves:

- Controllers: route files such as `server/src/routes/tasks.js` (`GET`, `POST`, `PATCH`, `DELETE`).
- Views: React pages such as `GroupDetail.jsx` that call `client/src/api.js`.
- Model: SQL in migrations (`db/migrations/001_init.sql`) and queries in the routes; domain checks in `server/src/services/`.

We are fine with that. Our Cucumber scenarios already encode the rules for *Create a task* and *Schedule meeting*; generated admin CRUD would not reuse those rules.

## 3–5. Screencasts (Cucumber / demo)

- **Cucumber running:** already on the blog in [Week 5](week-05-testing-with-cucumber.md) (feature files + CI). If the lecturer wants a fresh short screencast, we re-record `npm test` into the test blog.
- **First demo / live feature tests:** optional this week; we show the app and/or Cucumber live online when asked and link the film here when we have it.

## 6–7. Architecture diagrams generated from code

We exported two **module dependency diagrams** from WebStorm using the entry points of the running application.

### Frontend: `client/src/main.jsx`

![WebStorm dependency diagram for the React entry point, showing App, authentication and confirmation providers, React Router, and styles](../diagrams/main_react_diagram.png)

### Backend: `server/src/index.js`

![WebStorm dependency diagram for the Express entry point, showing route modules and middleware dependencies](../diagrams/index%20diagram.png)

These exports show imports and `require()` dependencies around the two entry points. React calls Express over HTTP, so there is no import arrow between the graphs. The service and database layers are described separately in the [Software Architecture Document](../architecture/rup-software-architecture.md).

## 8. RUP architecture document — filled and online

Sections below follow the course checklist. Full prose lives in the [SAD](../architecture/rup-software-architecture.md).

### Section 2 — Model–View–Controller

StudyHub uses MVC across client and server: React is the **View**, Express routes (+ auth middleware) are the **Controller**, PostgreSQL and `services/*` are the **Model**. Details in SAD §2.

### Section 3 — Our MVC tooling

React + Express + PostgreSQL — not Laravel/Django/Rails/Spring scaffolding. No auto-CRUD (see above). SAD §3.

### Section 4 — Overall use case diagram

Embedded from Week 3:

![StudyHub use case diagram](../diagrams/use-case-diagram.png)

PlantUML source: [use-case-diagram.puml](../diagrams/use-case-diagram.puml)

### Section 5 — Logical view

#### 5.1 MVC high-level diagram

![MVC high-level overview](../diagrams/mvc-overview.png)

PlantUML: [mvc-overview.puml](../diagrams/mvc-overview.puml) — View (`client/`), Controller (`server/src/routes` + auth), Model (`services` + PostgreSQL + SMTP).

#### 5.2 Class diagram with MVC sections marked

![MVC class / module diagram](../diagrams/mvc-class-diagram.png)

PlantUML packages **VIEW**, **CONTROLLER**, **MODEL**: [mvc-class-diagram.puml](../diagrams/mvc-class-diagram.puml)

### Section 6 — Process view

N/A for this hand-in (request/response web app).

### Section 7 — Deployment

We have a client/server deployment:

![Deployment diagram](../diagrams/deployment.png)

UML source: [deployment.puml](../diagrams/deployment.puml). Local ports today: client `5173`, API `4000`, Postgres host `55432`.

### Section 8 — Implementation view

N/A / light — folder layout is listed in the SAD.

### Section 9 — DB model

![Database ER model](../diagrams/db-model.png)

ER-style PlantUML from our migration: [db-model.puml](../diagrams/db-model.puml)  
Schema source of truth: [`db/migrations/001_init.sql`](../../db/migrations/001_init.sql)

JetBrains DataGrip (or the IDE database tool) can also auto-produce an EER diagram from the live Postgres connection for comparison.

### Sections 10–11

Optional / N/A.

## What we still do by hand for the grade

1. Publish this post on WordPress and link the [SAD](../architecture/rup-software-architecture.md) from About.
2. Optional: re-record a short Cucumber / demo screencast if the lecturer asks for a fresh film.

## Reflection on AI use

We used Cursor AI to turn the course checklist into a StudyHub SAD and PlantUML diagrams that match the real folders (`client/`, `server/src/routes`, `services`, migrations). Stack choices, MVC mapping and which sections are N/A are team decisions grounded in the code we already run.
