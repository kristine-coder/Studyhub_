# StudyHub

Group projects and study sessions can quickly become frustratingly chaotic. Between juggling different group chats, trying to align everyone's schedules, and losing important notes across multiple apps, students end up wasting half their energy just trying to stay organized. Instead of focusing on learning, everyone gets bogged down by the logistics.

That is the exact problem we set out to solve. The three of us, Ergens Hyso, Kristine Megrelishvili and Antonio Kanani, built StudyHub to fix this friction and make group collaboration effortless.

StudyHub helps students keep track of their courses, deadlines, and group work in one place. It shows who is doing what, what is due next, and when the group can meet, so teams spend less time coordinating and more time learning.

## Stack

- **Front end:** React (Vite) in [`client/`](client/)
- **Back end:** Node.js + Express REST API in [`server/`](server/)
- **Database:** PostgreSQL (Docker Compose)

## Run the app locally

Requirements: Node.js 20+, Docker.

```bash
cp .env.example .env
npm run db:up
npm run migrate
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

Postgres is published on host port **55432** (avoids clashing with other local Postgres instances).

- App: http://localhost:5173
- API health: http://localhost:4000/api/health

## Documentation

- [Software Requirements Specification](docs/SRS.md)
- [RUP Software Architecture Document](docs/architecture/rup-software-architecture.md)
- [Use case diagram](docs/diagrams/use-case-diagram.png) ([PlantUML source](docs/diagrams/use-case-diagram.puml))
- Use case specifications: [Create a task](docs/use-cases/create-task.md), [Schedule meeting](docs/use-cases/schedule-meeting.md)

## Blog

The same weeks, in the same order, are linked from the blog footer and the About page.

- [About](docs/blog/about.md)
- [Week 1: Introducing StudyHub — project vision](docs/blog/week-01-introduction.md)
- [Week 2: Our Team, Technology and Project Setup](docs/blog/week-02-team-technology-setup.md)
- [Week 3: From Idea to Requirements, Our SRS and Use Case Diagram](docs/blog/week-03-requirements-and-use-cases.md)
- [Week 4: From Use Case Diagram to Use Case Specification](docs/blog/week-04-use-case-specification.md)
- [Week 5: Testing StudyHub with Cucumber](docs/blog/week-05-testing-with-cucumber.md)
- [Week 6: Running StudyHub as a Scrum project with YouTrack and RUP](docs/blog/week-06-in-progress.md)
- [Week 7: Architecture, MVC and the RUP Software Architecture Document](docs/blog/week-07-architecture-mvc.md)
- [Week 8: From Architecture to Features — Task CRUD](docs/blog/week-08-from-architecture-to-features.md)
- [Week 9: First Full-Stack Run — Live Features Beyond Green Cucumber](docs/blog/week-09-first-full-stack-run.md)
- [Midterm: StudyHub at the End of Elaboration](docs/blog/midterm.md)

### Midterm (oral)

- Slides (hosted): [studyhub-slides.onrender.com](https://studyhub-slides.onrender.com)
- Handout: [`docs/midterm/StudyHub-midterm-handout.pdf`](docs/midterm/StudyHub-midterm-handout.pdf) · editable [`handout.html`](docs/midterm/handout.html) / [`StudyHub-midterm-handout.docx`](docs/midterm/StudyHub-midterm-handout.docx)
- Run sheet: [`docs/midterm/presentation-plan.md`](docs/midterm/presentation-plan.md)

## Deploy (free class demo)

One public URL (React UI + Express API) with free Postgres:

- Blueprint: [`render.yaml`](render.yaml)
- Typical stack: **Neon** (DB) + **Render** free web service

GitHub Education / Student Pack is optional; it helps more with DigitalOcean or Azure credits than with this Neon+Render path.

## Running the tests

The use cases are tested with [CucumberJS](https://github.com/cucumber/cucumber-js). Domain rules are shared with the API via [`server/src/services/`](server/src/services/).

```bash
npm install
npm test
```

The tests also run on GitHub for every push and pull request.

## Repository structure

```text
client/                React (Vite) front end
server/                Express REST API
db/migrations/         PostgreSQL schema
docs/                  SRS, use cases, blog
features/              Gherkin scenarios + step definitions
src/                   in-memory adapters used by Cucumber (shared rules with server)
```

## Team

- **Ergens Hyso** — software architecture, project planning, and the YouTrack and CI workflow.
- **Kristine Megrelishvili** — full-stack development: frontend, backend, database, and deployment.
- **Antonio Kanani** — UI/UX design and the WordPress blog.
