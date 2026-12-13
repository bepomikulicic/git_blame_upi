const request = require('supertest');
const User = require('../src/models/User');

async function registerAndLogin(app, { ime = 'Test Korisnik', email, lozinka = 'lozinka123', uloga = 'STUDENT' }) {
  await request(app).post('/api/auth/register').send({ ime, email, lozinka });

  // Uloga se mijenja prije prijave jer se zapisuje u sesiju pri loginu.
  if (uloga === 'ADMIN') {
    await User.updateOne({ email }, { uloga: 'ADMIN' });
  }

  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, lozinka });
  return agent;
}

module.exports = { registerAndLogin };
