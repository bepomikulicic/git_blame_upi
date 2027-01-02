const express = require('express');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const authRoutes = require('./routes/auth.routes');
const postsRoutes = require('./routes/posts.routes');
const interactionsRoutes = require('./routes/interactions.routes');
const clubsRoutes = require('./routes/clubs.routes');

function createApp({ mongoUri, sessionSecret, clientOrigin }) {
  const app = express();

  app.use(cors({ origin: clientOrigin, credentials: true }));
  app.use(express.json());

  const sessionConfig = {
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 }, // 1 dan
  };

  // U testovima nema potrebe za perzistentnom MongoStore sesijom.
  if (process.env.NODE_ENV !== 'test') {
    sessionConfig.store = MongoStore.create({ mongoUrl: mongoUri });
  }

  app.use(session(sessionConfig));

  app.use('/api/auth', authRoutes);
  app.use('/api/clubs', clubsRoutes);
  // Interakcije (/:id/comments, /:id/like) moraju biti prije objava jer stub objava hvata sve.
  app.use('/api/posts', interactionsRoutes);
  app.use('/api/posts', postsRoutes);

  app.get('/api/health', (req, res) => res.status(200).json({ ok: true }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Tijelo zahtjeva nije ispravan JSON.' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Greška na serveru.' });
  });

  return app;
}

module.exports = { createApp };
