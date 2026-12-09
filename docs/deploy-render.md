# Deploy StudyHub for free (class demo)

Goal: one public URL that runs the React UI + Express API, with free Postgres.

Recommended pair: **Neon** (database) + **Render** (app).

## Does GitHub Education help?

Yes, a bit — not required for this setup.

| Benefit | Useful for StudyHub? |
| :---- | :---- |
| [GitHub Student Developer Pack](https://education.github.com/pack) | Sign up / confirm student status |
| **DigitalOcean** credits | Alternative to Render (App Platform) if free Render is slow |
| **Azure for Students** | Another place to host Node + Postgres |
| **Namecheap / domain offers** | Optional custom domain — not needed for class |
| **GitHub Pages** | Static sites only — **not** enough alone (no Express/Postgres) |
| **Codespaces** | Nice for coding in the browser — not hosting |

For a short class demo, **Neon + Render free** is enough without spending Education credits. Keep the credits for if Render sleeps too often or you want DigitalOcean later.

---

## Step 1 — Push your latest code

Use the **private** or **public** GitHub repo you connect to Render (public `Studyhub_` is fine for class).

Make sure these files are on GitHub:

- `render.yaml`
- production changes in `server/src/index.js` and `server/src/db.js`

---

## Step 2 — Free Postgres on Neon

**Option A — CLI (preferred if the repo is already linked):**

```bash
npm i -g neon@latest
neon login
neon deploy          # applies neon.ts and writes DATABASE_URL* into .env
```

Use **pooled** `DATABASE_URL` for the running app and **direct** `DATABASE_URL_UNPOOLED` for migrations (already how `npm run migrate` works).

**Option B — Console:**

1. Open [https://neon.tech](https://neon.tech) and sign in (GitHub login works).
2. Create a project (e.g. `studyhub`).
3. Copy the **connection string** (it looks like `postgresql://...@...neon.tech/neondb?sslmode=require`).
4. Keep it private — this is your production `DATABASE_URL`.

---

## Step 3 — Web service on Render

1. Open [https://render.com](https://render.com) and sign in with GitHub.
2. **New** → **Blueprint** → select your StudyHub repo (the one with `render.yaml`).
   - Or **New** → **Web Service** → same repo, and paste the build/start commands from `render.yaml`.
3. Plan: **Free**.
4. Set environment variables in the Render dashboard:

| Variable | Value |
| :---- | :---- |
| `DATABASE_URL` | Neon connection string from Step 2 |
| `JWT_SECRET` | any long random string (or use Render “generate”) |
| `NODE_ENV` | `production` |
| `SERVE_CLIENT` | `true` |
| `CLIENT_ORIGIN` | your Render URL, e.g. `https://studyhub-xxxx.onrender.com` |

5. Deploy. First build takes a few minutes.
6. After the first deploy, if you did not know the URL yet, set `CLIENT_ORIGIN` to the real `https://….onrender.com` URL and **Manual Deploy** once more.

Health check: open `https://YOUR-APP.onrender.com/api/health` — you should see `"status":"ok"`.

App: open `https://YOUR-APP.onrender.com/` — register, create a group, create a task.

---

## Step 4 — What to expect on the free plan

- The service **sleeps** after idle time. The first request after sleep can take **30–60 seconds**.
- That is normal for class demos: open the link once, wait, then show the app.
- Neon free tier also pauses unused databases — wake time is usually short.

---

## Local check before you deploy (optional)

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run build --prefix client
set NODE_ENV=production
set SERVE_CLIENT=true
npm run start --prefix server
```

Then open http://localhost:4000 (API + built UI together).

---

## If something breaks

| Symptom | Fix |
| :---- | :---- |
| Health fails / DB error | Check `DATABASE_URL` (Neon string with `sslmode=require`) |
| Blank page | Confirm build created `client/dist` and `SERVE_CLIENT=true` |
| Login does not stick | Set `CLIENT_ORIGIN` to the exact `https://….onrender.com` URL (no trailing slash) |
| Build fails on `jwa` / modules | Use Node 20+ on Render; re-run deploy |

---

## Optional: DigitalOcean with Education credits

If you activate the Student Pack DigitalOcean credit:

1. Create an App Platform app from the same GitHub repo.
2. Same build/start idea as Render.
3. Attach a managed Postgres **or** keep using Neon.

Use this only if Render’s sleep time is too painful for your presentation.
