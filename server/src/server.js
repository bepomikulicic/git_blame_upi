require('dotenv').config();
const { createApp } = require('./app');
const { connectDB } = require('./db');
const Club = require('./models/Club');

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/upi-drustvena-mreza';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

async function ensureDefaultClub() {
  const postoji = await Club.findOne({ naziv: Club.DEFAULT_CLUB_NAME });
  if (!postoji) {
    await Club.create({ naziv: Club.DEFAULT_CLUB_NAME });
    console.log(`Kreiran zadani klub "${Club.DEFAULT_CLUB_NAME}".`);
  }
}

async function main() {
  await connectDB(MONGO_URI);
  console.log('Spojeno na MongoDB.');

  await ensureDefaultClub();

  const app = createApp({ mongoUri: MONGO_URI, sessionSecret: SESSION_SECRET, clientOrigin: CLIENT_ORIGIN });
  app.listen(PORT, () => {
    console.log(`Server sluša na http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Greška kod pokretanja servera:', err);
  process.exit(1);
});
