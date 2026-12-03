const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { ObjectId } = require('mongodb');

test('tình huống mới lưu riêng, kiểm soát phiên bản và chỉ lưu mã cảnh', async t => {
  const { createApp } = await import('../app.js');
  const userId = new ObjectId();
  const records = new Map();
  const key = query => `${query.userId}:${query.gameId}`;
  const progress = {
    async findOne(query) { return records.get(key(query)) || null; },
    async insertOne(doc) {
      if (records.has(key(doc))) throw Object.assign(new Error('duplicate'), { code: 11000 });
      records.set(key(doc), doc);
    },
    async findOneAndUpdate(query, update) {
      const doc = records.get(key(query));
      if (!doc || doc.revision !== query.revision) return null;
      Object.assign(doc, update.$set);
      doc.revision += update.$inc.revision;
      return doc;
    },
  };
  const store = {
    async readSession() { return { user: { _id: userId, username: 'student' }, expiresAt: new Date(Date.now() + 60000) }; },
    async learningCollections() { return { progress }; },
  };
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  server.on('request', createApp({ env: { APP_ORIGIN: origin }, store }));
  const token = 'a'.repeat(43);
  const request = (path, { state, revision, authenticated = true } = {}) => fetch(origin + '/api/progress/' + path, {
    method: state ? 'PUT' : 'GET',
    headers: { ...(authenticated ? { Cookie: 'lab_session=' + token } : {}),
      ...(state ? { Origin: origin, 'Content-Type': 'application/json' } : {}) },
    ...(state ? { body: JSON.stringify({ state, revision }) } : {}),
  });

  assert.equal((await request('cuoc-goi-im-lang', { authenticated: false })).status, 401);
  let response = await request('cuoc-goi-im-lang', { revision: 0, state: { scene: 'student-1', text: 'private' } });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).record.state, { scene: 'student-1' });
  response = await request('call-917', { revision: 0, state: { scene: 'form' } });
  assert.equal(response.status, 200);
  response = await request('cuoc-goi-im-lang', { revision: 1, state: { scene: 'parent-2' } });
  const migrated = (await response.json()).record;
  assert.equal(migrated.revision, 2);
  assert.equal(migrated.state.scene, 'parent-chat');
  response = await request('cuoc-goi-im-lang', { revision: 1, state: { scene: 'debrief' } });
  assert.equal(response.status, 409);
  assert.equal((await response.json()).record.state.scene, 'parent-chat');
  response = await request('cuoc-goi-im-lang', { revision: 2, state: { scene: 'unknown' } });
  assert.equal(response.status, 400);
  response = await request('cuoc-goi-im-lang', { revision: 2, state: { scene: 'parent-paid', amount: 123 } });
  assert.deepEqual((await response.json()).record.state, { scene: 'parent-paid' });
  response = await request('call-917');
  assert.equal((await response.json()).record.state.scene, 'form');
  response = await request('mot-cuoc-goi-mot-bi-kich', { revision: 0, state: { scene: 'transfer', amount: 123 } });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).record.state, { scene: 'transfer' });
  response = await request('mot-cuoc-goi-mot-bi-kich', { revision: 1, state: { scene: 'parent-paid' } });
  assert.equal(response.status, 400);
  response = await request('cuoc-goi-im-lang');
  assert.equal((await response.json()).record.state.scene, 'parent-paid');
});
