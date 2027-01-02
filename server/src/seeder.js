const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Club = require('./models/Club');

const SALT_ROUNDS = 10;

// Probni računi za razvoj i demo. Lozinke su samo za lokalnu bazu.
// Mihael namjerno nije ovdje: on u demu sam otvara račun.
const PROBNI_KORISNICI = [
  { ime: 'Administrator', email: 'admin@upi.hr', lozinka: 'admin123', uloga: 'ADMIN' },
  { ime: 'Luka', email: 'luka@upi.hr', lozinka: 'lozinka123', uloga: 'STUDENT' },
];

// Stvara korisnika ako s tim emailom još ne postoji; vraća true ako je stvoren.
async function ensureUser({ ime, email, lozinka, uloga }) {
  if (await User.exists({ email })) return false;
  const lozinkaHash = await bcrypt.hash(lozinka, SALT_ROUNDS);
  await User.create({ ime, email, lozinkaHash, uloga });
  return true;
}

// Stvara zadani klub "Opće" ako ne postoji; vraća true ako je stvoren.
async function ensureDefaultClub() {
  if (await Club.exists({ naziv: Club.DEFAULT_CLUB_NAME })) return false;
  await Club.create({ naziv: Club.DEFAULT_CLUB_NAME });
  return true;
}

// Idempotentno: ništa ne briše, pa se može pokrenuti više puta.
async function seedDatabase() {
  const klub = await ensureDefaultClub();
  const stvoreni = [];
  for (const korisnik of PROBNI_KORISNICI) {
    if (await ensureUser(korisnik)) stvoreni.push(korisnik.email);
  }
  return { klubStvoren: klub, korisniciStvoreni: stvoreni };
}

module.exports = { seedDatabase, PROBNI_KORISNICI };
