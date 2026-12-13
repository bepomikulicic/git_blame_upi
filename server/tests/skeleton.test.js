require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');

const app = buildTestApp();

describe('skeleton', () => {
  test('health vraća 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  test('rute epica E2 i E3 su stubovi (501)', async () => {
    const posts = await request(app).get('/api/posts');
    const like = await request(app).post('/api/posts/123/like');
    expect(posts.status).toBe(501);
    expect(like.status).toBe(501);
  });
});
