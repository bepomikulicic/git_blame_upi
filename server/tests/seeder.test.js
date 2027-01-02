require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');
const { seedDatabase } = require('../src/seeder');
const User = require('../src/models/User');
const Club = require('../src/models/Club');

const app = buildTestApp();

describe('seed probnih podataka', () => {
  test('stvara klub "Opće", admina i studenta', async () => {
    const rezultat = await seedDatabase();

    expect(rezultat.klubStvoren).toBe(true);
    expect(rezultat.korisniciStvoreni).toHaveLength(2);
    expect(await Club.exists({ naziv: Club.DEFAULT_CLUB_NAME })).toBeTruthy();
    expect(await User.countDocuments({ uloga: 'ADMIN' })).toBe(1);
    expect(await User.countDocuments({ uloga: 'STUDENT' })).toBe(1);
  });

  test('lozinke su spremljene kao hash, ne kao običan tekst', async () => {
    await seedDatabase();
    const admin = await User.findOne({ email: 'admin@upi.hr' });
    expect(admin.lozinkaHash).not.toBe('admin123');
  });

  test('ponovno pokretanje ne stvara duplikate', async () => {
    await seedDatabase();
    const drugi = await seedDatabase();

    expect(drugi.klubStvoren).toBe(false);
    expect(drugi.korisniciStvoreni).toEqual([]);
    expect(await User.countDocuments()).toBe(2);
    expect(await Club.countDocuments()).toBe(1);
  });

  test('Mihael nakon seeda može sam otvoriti račun (scenarij dema)', async () => {
    await seedDatabase();
    const res = await request(app).post('/api/auth/register')
      .send({ ime: 'Mihael', email: 'mihael@upi.hr', lozinka: 'lozinka123' });
    expect(res.status).toBe(201);
  });

  test('probni admin se može prijaviti i ima ovlasti admina', async () => {
    await seedDatabase();
    const agent = request.agent(app);

    const login = await agent.post('/api/auth/login').send({ email: 'admin@upi.hr', lozinka: 'admin123' });
    expect(login.status).toBe(200);
    expect(login.body.user.uloga).toBe('ADMIN');

    const klub = await agent.post('/api/clubs').send({ naziv: 'IT' });
    expect(klub.status).toBe(201);
  });
});
