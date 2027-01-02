require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('./db');
const { seedDatabase, PROBNI_KORISNICI } = require('./seeder');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/upi-drustvena-mreza';

function ispisiRezultat({ klubStvoren, korisniciStvoreni }) {
  console.log(klubStvoren ? 'Stvoren klub "Opće".' : 'Klub "Opće" već postoji.');
  console.log(`Novih korisnika: ${korisniciStvoreni.length}`);
  console.log('Probni računi:');
  PROBNI_KORISNICI.forEach((k) => console.log(`  ${k.uloga.padEnd(7)} ${k.email} / ${k.lozinka}`));
}

async function main() {
  await connectDB(MONGO_URI);
  console.log('Spojeno na MongoDB, pokrećem seed...');
  ispisiRezultat(await seedDatabase());
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed nije uspio:', err);
  process.exit(1);
});
