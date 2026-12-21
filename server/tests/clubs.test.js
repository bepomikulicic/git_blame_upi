require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');
const { registerAndLogin } = require('./helpers');
const Club = require('../src/models/Club');

const app = buildTestApp();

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
