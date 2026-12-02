'use strict';

process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let baseUrl;

test.before(async () => {
  server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
});

async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Connection: 'close',
      ...(options.headers || {})
    }
  });
  const text = await response.text();

  return {
    status: response.status,
    body: text ? JSON.parse(text) : null
  };
}

test('GET /about returns profile data', async () => {
  const response = await api('/about');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(typeof response.body.data.name, 'string');
});

test('GET /skills returns all skills', async () => {
  const response = await api('/skills');
  assert.equal(response.status, 200);
  assert.equal(response.body.data.length, response.body.count);
});

test('GET /skills/:id returns one skill', async () => {
  const response = await api('/skills/1');
  assert.equal(response.status, 200);
  assert.equal(response.body.data.id, 1);
});

test('GET /skills/:id returns 400 for a non-numeric id', async () => {
  const response = await api('/skills/abc');
  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test('GET /skills/:id returns 404 for an unknown id', async () => {
  const response = await api('/skills/999');
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

test('POST /contact accepts a valid submission', async () => {
  const response = await api('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Person',
      email: 'test@example.com',
      message: 'Hello from the API test.'
    })
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.email, 'test@example.com');
});

test('POST /contact returns 400 for invalid fields', async () => {
  const response = await api('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'bad', message: '' })
  });

  assert.equal(response.status, 400);
  assert.equal(Array.isArray(response.body.error.details), true);
});

test('POST /contact returns 400 for malformed JSON', async () => {
  const response = await api('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{not json'
  });

  assert.equal(response.status, 400);
  assert.equal(response.body.error.message, 'Malformed JSON body.');
});

test('GET /search?q= returns matching results', async () => {
  const response = await api('/search?q=express');
  assert.equal(response.status, 200);
  assert.equal(response.body.data.query, 'express');
  assert.ok(response.body.data.count >= 1);
});

test('GET /search returns 400 when q is missing', async () => {
  const response = await api('/search');
  assert.equal(response.status, 400);
});

test('unknown routes return a JSON 404', async () => {
  const response = await api('/does-not-exist');
  assert.equal(response.status, 404);
  assert.equal(response.body.error.status, 404);
});
