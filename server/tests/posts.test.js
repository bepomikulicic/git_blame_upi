require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');
const { registerAndLogin } = require('./helpers');
const Post = require('../src/models/Post');
const Club = require('../src/models/Club');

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