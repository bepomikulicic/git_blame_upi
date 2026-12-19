require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');
const { registerAndLogin } = require('./helpers');
const Post = require('../src/models/Post');
const Club = require('../src/models/Club');
const Like = require('../src/models/Like');
const Comment = require('../src/models/Comment');

const app = buildTestApp();

const prijava = () => registerAndLogin(app, { ime: 'Mihael', email: 'mihael@upi.hr' });

describe('US3 - pisanje objave', () => {
  test('neprijavljeni ne može objaviti - 401', async () => {
    const res = await request(app).post('/api/posts').send({ tekst: 'Bok' });
    expect(res.status).toBe(401);
  });

  test('autor se uzima iz sesije, a ne iz tijela zahtjeva', async () => {
    const agent = await prijava();
    const res = await agent.post('/api/posts').send({ tekst: '  Bok  ', autor: 'netko-drugi' });

    expect(res.status).toBe(201);
    expect(res.body.post.tekst).toBe('Bok');
    expect(res.body.post.autor.ime).toBe('Mihael');
    expect(res.body.post.brojOznaka).toBe(0);
  });

  test('prazan tekst vraća 400 i ništa se ne sprema', async () => {
    const agent = await prijava();
    const res = await agent.post('/api/posts').send({ tekst: '   ' });

    expect(res.status).toBe(400);
    expect(await Post.countDocuments()).toBe(0);
  });
});

describe('US7 - objava u klubu', () => {
  test('objava bez kluba ide u "Opće"', async () => {
    const agent = await prijava();
    const res = await agent.post('/api/posts').send({ tekst: 'Bok' });

    expect(res.body.post.klub.naziv).toBe(Club.DEFAULT_CLUB_NAME);
  });

  test('objava ide u zadani klub', async () => {
    const klub = await Club.create({ naziv: 'IT' });
    const agent = await prijava();
    const res = await agent.post('/api/posts').send({ tekst: 'Radionica', klub: klub.id });

    expect(res.status).toBe(201);
    expect(res.body.post.klub).toEqual({ id: klub.id, naziv: 'IT' });
  });

  test.each(['abc', '000000000000000000000000'])(
    'nepostojeći klub "%s" vraća 404',
    async (klub) => {
      const agent = await prijava();
      const res = await agent.post('/api/posts').send({ tekst: 'Bok', klub });

      expect(res.status).toBe(404);
      expect(await Post.countDocuments()).toBe(0);
    },
  );
});

// Stvara objavu izravno u bazi, s prijavljenim korisnikom kao autorom.
async function novaObjava(agent, { tekst = 'Bok', naziv = 'IT', vrijeme } = {}) {
  const me = await agent.get('/api/auth/me');
  const klub = await Club.findOne({ naziv }) || await Club.create({ naziv });
  return Post.create({ tekst, autor: me.body.user.id, klub: klub._id, vrijeme });
}

describe('US4 - popis objava', () => {
  test('neprijavljeni dobiva 401', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(401);
  });

  test('najnovije objave su prve', async () => {
    const agent = await prijava();
    await novaObjava(agent, { tekst: 'starija', vrijeme: new Date('2026-12-01') });
    await novaObjava(agent, { tekst: 'novija', vrijeme: new Date('2026-12-10') });

    const res = await agent.get('/api/posts');

    expect(res.status).toBe(200);
    expect(res.body.map((o) => o.tekst)).toEqual(['novija', 'starija']);
  });

  test('vraća broj oznaka sviđanja', async () => {
    const agent = await prijava();
    const objava = await novaObjava(agent);
    await Like.create({ korisnik: objava.autor, objava: objava._id });

    const res = await agent.get('/api/posts');

    expect(res.body[0].brojOznaka).toBe(1);
  });

  test('filtar po klubu vraća samo objave tog kluba', async () => {
    const agent = await prijava();
    const it = await novaObjava(agent, { tekst: 'it', naziv: 'IT' });
    await novaObjava(agent, { tekst: 'sport', naziv: 'Sport' });

    const res = await agent.get(`/api/posts?klub=${it.klub}`);

    expect(res.body.map((o) => o.tekst)).toEqual(['it']);
  });

  test('filtar po nepostojećem klubu vraća 404', async () => {
    const agent = await prijava();
    const res = await agent.get('/api/posts?klub=abc');
    expect(res.status).toBe(404);
  });
});

describe('US4 - detalj objave', () => {
  test('neprijavljeni dobiva 401', async () => {
    const res = await request(app).get('/api/posts/abc');
    expect(res.status).toBe(401);
  });

  test('vraća objavu i komentare od najstarijeg', async () => {
    const agent = await prijava();
    const objava = await novaObjava(agent);
    const zajednicko = { autor: objava.autor, objava: objava._id };
    await Comment.create({ ...zajednicko, tekst: 'drugi', vrijeme: new Date('2026-12-10') });
    await Comment.create({ ...zajednicko, tekst: 'prvi', vrijeme: new Date('2026-12-01') });

    const res = await agent.get(`/api/posts/${objava.id}`);

    expect(res.status).toBe(200);
    expect(res.body.post.id).toBe(objava.id);
    expect(res.body.komentari.map((k) => k.tekst)).toEqual(['prvi', 'drugi']);
    expect(res.body.komentari[0].autor.ime).toBe('Mihael');
  });

  test.each(['abc', '000000000000000000000000'])('nepostojeća objava "%s" vraća 404', async (id) => {
    const agent = await prijava();
    const res = await agent.get(`/api/posts/${id}`);
    expect(res.status).toBe(404);
  });
});