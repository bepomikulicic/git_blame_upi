require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');
const { registerAndLogin } = require('./helpers');
const Comment = require('../src/models/Comment');
const Like = require('../src/models/Like');

const app = buildTestApp();
const prijava = () => registerAndLogin(app, { ime: 'Mihael', email: 'mihael@upi.hr' });
const prijavaLuke = () => registerAndLogin(app, { ime: 'Luka', email: 'luka@upi.hr' });

async function novaObjava(agent) {
  const res = await agent.post('/api/posts').send({ tekst: 'Radionica' }).expect(201);
  return res.body.post;
}

describe('US5 - komentiranje objave', () => {
  test('komentar se sprema uz objavu i autora iz sesije', async () => {
    const objava = await novaObjava(await prijava());
    const luka = await prijavaLuke();
    const me = await luka.get('/api/auth/me');

    const res = await luka.post(`/api/posts/${objava.id}/comments`)
      .send({ tekst: '  Kada počinje?  ', autor: objava.autor.id });

    expect(res.status).toBe(201);
    const komentar = await Comment.findOne({ objava: objava.id });
    expect(komentar.tekst).toBe('Kada počinje?');
    expect(komentar.autor.toString()).toBe(me.body.user.id);
    expect(res.body.comment).toEqual({
      id: komentar.id,
      tekst: komentar.tekst,
      autor: { id: me.body.user.id, ime: 'Luka' },
      vrijeme: komentar.vrijeme.toISOString(),
    });
  });

  test.each(['', '   ', null])('nevaljan tekst %p vraća 400 i ne sprema komentar', async (tekst) => {
    const agent = await prijava();
    const objava = await novaObjava(agent);
    const res = await agent.post(`/api/posts/${objava.id}/comments`).send({ tekst });

    expect(res.status).toBe(400);
    expect(await Comment.countDocuments()).toBe(0);
  });

  test('neprijavljeni ne može komentirati objavu', async () => {
    const objava = await novaObjava(await prijava());
    const res = await request(app).post(`/api/posts/${objava.id}/comments`).send({ tekst: 'Bok' });

    expect(res.status).toBe(401);
    expect(await Comment.countDocuments()).toBe(0);
  });
});

describe('US6 - oznake sviđanja', () => {
  test('AC1 - prva oznaka povećava broj za jedan', async () => {
    const agent = await prijava();
    const objava = await novaObjava(agent);
    const res = await agent.post(`/api/posts/${objava.id}/like`);

    expect(res.status).toBe(200);
    expect(res.body.brojOznaka).toBe(1);
    expect(await Like.countDocuments({ objava: objava.id, korisnik: objava.autor.id })).toBe(1);
  });

  test('AC2 - ponovna oznaka ne mijenja broj i ne stvara duplikat', async () => {
    const agent = await prijava();
    const objava = await novaObjava(agent);
    const ruta = `/api/posts/${objava.id}/like`;
    await agent.post(ruta).expect(200);
    const luka = await prijavaLuke();
    await luka.post(ruta).expect(200, { brojOznaka: 2 });

    const res = await agent.post(ruta);

    expect(res.status).toBe(200);
    expect(res.body.brojOznaka).toBe(2);
    expect(await Like.countDocuments({ objava: objava.id })).toBe(2);
  });

  test('AC3 - korisnik može povući samo svoju oznaku i to samo jednom', async () => {
    const mihael = await prijava();
    const luka = await prijavaLuke();
    const objava = await novaObjava(mihael);
    const ruta = `/api/posts/${objava.id}/like`;
    await mihael.post(ruta).expect(200);
    await luka.post(ruta).expect(200, { brojOznaka: 2 });

    await luka.delete(ruta).expect(200, { brojOznaka: 1 });
    await luka.delete(ruta).expect(200, { brojOznaka: 1 });
    const preostala = await Like.findOne({ objava: objava.id });
    expect(preostala.korisnik.toString()).toBe(objava.autor.id);
  });

  test('AC4 - neprijavljeni ne može povući oznaku', async () => {
    const agent = await prijava();
    const objava = await novaObjava(agent);
    const ruta = `/api/posts/${objava.id}/like`;
    await agent.post(ruta).expect(200);

    await request(app).delete(ruta).expect(401);
    expect(await Like.countDocuments({ objava: objava.id })).toBe(1);
  });
});

test.each(['abc', '000000000000000000000000'])(
  'interakcije s nevaljanim ili nepostojećim ID-em "%s" vraćaju 404',
  async (id) => {
    const agent = await prijava();
    const ruta = `/api/posts/${id}`;

    await agent.post(`${ruta}/comments`).send({ tekst: 'Bok' }).expect(404);
    await agent.post(`${ruta}/like`).expect(404);
    await agent.delete(`${ruta}/like`).expect(404);
    expect(await Comment.countDocuments()).toBe(0);
    expect(await Like.countDocuments()).toBe(0);
  },
);
