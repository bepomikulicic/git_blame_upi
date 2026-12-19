require('./setup');
const request = require('supertest');
const { buildTestApp } = require('./testApp');

const app = buildTestApp();

describe('skeleton', () => {
  test('health vraća 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  test('objave traže prijavu, a interakcije su još stub', async () => { 
    const posts = await request(app).get('/api/posts');
    const like = await request(app).post('/api/posts/123/like');
    expect(posts.status).toBe(401);
    expect(like.status).toBe(501);
  });
});
