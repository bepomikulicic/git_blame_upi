require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');
const User = require('../src/models/User');

const app = buildTestApp();

const KORISNIK = { ime: 'Mihael', email: 'mihael@upi.hr', lozinka: 'lozinka123' };

describe('US1 - registracija', () => {
  test('uspješna registracija vraća 201 i hashira lozinku', async () => {
    const res = await request(app).post('/api/auth/register').send(KORISNIK);

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(KORISNIK.email);
    expect(res.body.user.uloga).toBe('STUDENT');
    expect(res.body.user.lozinkaHash).toBeUndefined();

    const uBazi = await User.findOne({ email: KORISNIK.email });
    expect(uBazi.lozinkaHash).not.toBe(KORISNIK.lozinka);
  });

  test('isti email se odbija - 409', async () => {
    await request(app).post('/api/auth/register').send(KORISNIK);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...KORISNIK, ime: 'Netko Drugi', lozinka: 'drugaLozinka' });

    expect(res.status).toBe(409);
    expect(await User.countDocuments()).toBe(1);
  });

  test('isti email u drukčijem zapisu (velika slova) se odbija - 409', async () => {
    await request(app).post('/api/auth/register').send(KORISNIK);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...KORISNIK, email: '  MIHAEL@upi.hr ' });

    expect(res.status).toBe(409);
  });

  test('prazna polja vraćaju 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ime: '', email: '', lozinka: '' });

    expect(res.status).toBe(400);
  });

  test('neispravan email vraća 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...KORISNIK, email: 'nije-email' });

    expect(res.status).toBe(400);
  });
});

describe('US2 - prijava i odjava', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(KORISNIK);
  });

  test('ispravna prijava vraća 200 i otvara sesiju', async () => {
    const agent = request.agent(app);
    const res = await agent
      .post('/api/auth/login')
      .send({ email: KORISNIK.email, lozinka: KORISNIK.lozinka });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(KORISNIK.email);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.ime).toBe(KORISNIK.ime);
  });

  test('prijava ne razlikuje velika i mala slova u emailu', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'MIHAEL@upi.hr', lozinka: KORISNIK.lozinka });

    expect(res.status).toBe(200);
  });

  test('kriva lozinka vraća 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: KORISNIK.email, lozinka: 'krivaLozinka' });

    expect(res.status).toBe(401);
  });

  test('nepostojeći email vraća 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nepostoji@upi.hr', lozinka: 'bilošta' });

    expect(res.status).toBe(401);
  });

  test('prazna polja kod prijave vraćaju 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  test('odjava zatvara pristup - /me nakon odjave vraća 401', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ email: KORISNIK.email, lozinka: KORISNIK.lozinka });

    const logout = await agent.post('/api/auth/logout');
    expect(logout.status).toBe(200);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(401);
  });

  test('odjava bez prijave vraća 401', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(401);
  });

  test('/me bez prijave vraća 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

test('neispravan JSON vraća 400, a ne 500', async () => {
  const res = await request(app).post('/api/auth/login')
    .set('Content-Type', 'application/json').send('{neispravan');
  expect(res.status).toBe(400);
});
