const { createApp } = require('../src/app');

function buildTestApp() {
  return createApp({
    mongoUri: 'unused-in-tests',
    sessionSecret: 'test-secret',
    clientOrigin: 'http://localhost:5173',
  });
}

module.exports = { buildTestApp };
