require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');
const { registerAndLogin } = require('./helpers');
const Club = require('../src/models/Club');
const Post = require('../src/models/Post');

const app = buildTestApp();

async function currentUserId(agent) {
  const me = await agent.get('/api/auth/me');
  return me.body.user.id;
}

describe('US7 - popis klubova', () => {
  test('bez prijave popis klubova vraća 401', async () => {
    const res = await request(app).get('/api/clubs');
    expect(res.status).toBe(401);
  });

  test('prijavljeni student vidi popis klubova u obliku { id, naziv }', async () => {
    const opce = await Club.create({ naziv: Club.DEFAULT_CLUB_NAME });
    const agent = await registerAndLogin(app, { email: 'student@upi.hr' });

    const res = await agent.get('/api/clubs');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: String(opce._id), naziv: 'Opće' }]);
  });

  test('klubovi su poredani po nazivu', async () => {
    await Club.create({ naziv: 'Sport' });
    await Club.create({ naziv: 'IT' });
    const agent = await registerAndLogin(app, { email: 'student@upi.hr' });

    const res = await agent.get('/api/clubs');
    expect(res.body.map((k) => k.naziv)).toEqual(['IT', 'Sport']);
  });

  test('bez klubova popis je prazan', async () => {
    const agent = await registerAndLogin(app, { email: 'student@upi.hr' });

    const res = await agent.get('/api/clubs');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('US8 - admin upravlja klubovima', () => {
  const adminPrijava = () => registerAndLogin(app, { email: 'admin@upi.hr', uloga: 'ADMIN' });

  test('student (ne-admin) ne može kreirati klub - 403', async () => {
    const agent = await registerAndLogin(app, { email: 'student@upi.hr' });
    const res = await agent.post('/api/clubs').send({ naziv: 'IT' });
    expect(res.status).toBe(403);
  });

  test('student ne može preimenovati ni obrisati klub - 403', async () => {
    const klub = await Club.create({ naziv: 'IT' });
    const agent = await registerAndLogin(app, { email: 'student@upi.hr' });

    const rename = await agent.put(`/api/clubs/${klub._id}`).send({ naziv: 'Drugo' });
    const del = await agent.delete(`/api/clubs/${klub._id}`);
    expect(rename.status).toBe(403);
    expect(del.status).toBe(403);
  });

  test('neprijavljeni ne može kreirati klub - 401', async () => {
    const res = await request(app).post('/api/clubs').send({ naziv: 'IT' });
    expect(res.status).toBe(401);
  });

  test('admin može kreirati i preimenovati klub', async () => {
    const admin = await adminPrijava();

    const create = await admin.post('/api/clubs').send({ naziv: 'IT' });
    expect(create.status).toBe(201);
    expect(create.body.club.naziv).toBe('IT');

    const rename = await admin.put(`/api/clubs/${create.body.club.id}`).send({ naziv: 'Informatika' });
    expect(rename.status).toBe(200);
    expect(rename.body.club.naziv).toBe('Informatika');
  });

  test('duplikat naziva kod kreiranja i preimenovanja vraća 409', async () => {
    await Club.create({ naziv: 'IT' });
    const drugi = await Club.create({ naziv: 'Sport' });
    const admin = await adminPrijava();

    const create = await admin.post('/api/clubs').send({ naziv: 'IT' });
    const rename = await admin.put(`/api/clubs/${drugi._id}`).send({ naziv: 'IT' });
    expect(create.status).toBe(409);
    expect(rename.status).toBe(409);
  });

  test('duplikat se prepoznaje bez obzira na velika i mala slova', async () => {
    await Club.create({ naziv: Club.DEFAULT_CLUB_NAME });
    const it = await Club.create({ naziv: 'IT' });
    const admin = await adminPrijava();

    const itMalim = await admin.post('/api/clubs').send({ naziv: 'it' });
    const opceMalim = await admin.post('/api/clubs').send({ naziv: 'opće' });
    const istiKlub = await admin.put(`/api/clubs/${it._id}`).send({ naziv: 'It' });
    expect(itMalim.status).toBe(409);
    expect(opceMalim.status).toBe(409);
    expect(istiKlub.status).toBe(200);
  });

  test('prazan naziv se odbija - 400', async () => {
    const admin = await adminPrijava();
    const klub = await Club.create({ naziv: 'IT' });

    const create = await admin.post('/api/clubs').send({ naziv: '   ' });
    const rename = await admin.put(`/api/clubs/${klub._id}`).send({});
    expect(create.status).toBe(400);
    expect(rename.status).toBe(400);
  });

  test('zadani klub "Opće" se ne može obrisati ni preimenovati', async () => {
    const opce = await Club.create({ naziv: Club.DEFAULT_CLUB_NAME });
    const admin = await adminPrijava();

    const del = await admin.delete(`/api/clubs/${opce._id}`);
    const rename = await admin.put(`/api/clubs/${opce._id}`).send({ naziv: 'Drugo' });
    expect(del.status).toBe(400);
    expect(rename.status).toBe(400);

    const provjera = await Club.findById(opce._id);
    expect(provjera.naziv).toBe(Club.DEFAULT_CLUB_NAME);
  });

  test('puni klub (s objavama) se ne može obrisati', async () => {
    const klub = await Club.create({ naziv: 'IT' });
    const admin = await adminPrijava();
    await Post.create({ tekst: 'Najava', autor: await currentUserId(admin), klub: klub._id });

    const res = await admin.delete(`/api/clubs/${klub._id}`);
    expect(res.status).toBe(400);
    expect(await Club.findById(klub._id)).not.toBeNull();
  });

  test('prazan klub (bez objava) se može obrisati', async () => {
    const klub = await Club.create({ naziv: 'Prazni' });
    const admin = await adminPrijava();

    const res = await admin.delete(`/api/clubs/${klub._id}`);
    expect(res.status).toBe(200);
    expect(await Club.findById(klub._id)).toBeNull();
  });

  test('nevaljan ili nepostojeći id vraća 404', async () => {
    const admin = await adminPrijava();

    const nevaljan = await admin.delete('/api/clubs/abc');
    const nepostojeci = await admin.put('/api/clubs/64b7f0f2f2f2f2f2f2f2f2f2').send({ naziv: 'X' });
    expect(nevaljan.status).toBe(404);
    expect(nepostojeci.status).toBe(404);
  });
});
