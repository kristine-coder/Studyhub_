require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const coursesRoutes = require('./routes/courses');
const groupsRoutes = require('./routes/groups');
const tasksRoutes = require('./routes/tasks');
const dashboardRoutes = require('./routes/dashboard');
const meetingsRoutes = require('./routes/meetings');
const availabilityRoutes = require('./routes/availability');
const notesRoutes = require('./routes/notes');
const notificationsRoutes = require('./routes/notifications');
const calendarRoutes = require('./routes/calendar');

const app = express();
const port = Number(process.env.PORT) || 4000;
const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const clientDist = path.resolve(__dirname, '../../client/dist');
const serveClient =
  process.env.SERVE_CLIENT === 'true' ||
  (process.env.NODE_ENV === 'production' && fs.existsSync(clientDist));

// Render / other hosts sit behind a proxy; needed for secure cookies.
app.set('trust proxy', 1);

app.use(
  cors({
    origin,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/groups/:groupId/tasks', tasksRoutes);
app.use('/api/groups/:groupId/meetings', meetingsRoutes);
app.use('/api/groups/:groupId/notes', notesRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/calendar', calendarRoutes);

if (serveClient) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`StudyHub API listening on http://0.0.0.0:${port}`);
  if (serveClient) {
    console.log(`Serving React app from ${clientDist}`);
  }
});
