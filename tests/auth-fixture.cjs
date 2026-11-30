const { createServer } = require('node:http');
const { randomBytes } = require('node:crypto');
const { MongoClient } = require('mongodb');

const password = 'Mot mat khau kiem thu dai';

async function startLab({ mongo = true, https = false } = {}) {
  const { createApp } = await import('../app.js');
  const { createMongoStore } = await import('../src/server/mongo.js');
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const origin = https ? base.replace('http:', 'https:') : base;
  const name = 'lab_test_' + randomBytes(8).toString('hex');
  const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';
  const client = mongo ? new MongoClient(uri, { serverSelectionTimeoutMS: 3000 }) : null;
  const store = createMongoStore(mongo ? { uri, name } : {});
  const db = client?.db(name);
  const close = async () => {
    await new Promise(resolve => server.close(resolve));
    await store.close();
    if (client) {
      try { await db.dropDatabase(); }
      finally { await client.close(); }
    }
  };
  try { await client?.connect(); }
  catch (error) {
    await new Promise(resolve => server.close(resolve));
    await client.close();
    throw new Error('Cần MongoDB thử nghiệm tại TEST_MONGODB_URI hoặc 127.0.0.1:27017.', { cause: error });
  }
  server.on('request', createApp({ env: { APP_ORIGIN: origin }, store }));
  const request = (route, options) => fetch(base + route, { redirect: 'manual', ...options });
  const post = (action, body = {}, headers) => request('/api/auth/' + action, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  return { base, origin, db, store, request, post, close };
}

async function signInBrowser(lab, command, username = 'browser_student') {
  const registered = await lab.post('register', { username, password });
  if (registered.status !== 201) throw new Error('Không tạo được tài khoản thử nghiệm: ' + registered.status);
  const signedIn = await lab.post('login', { username, password });
  if (signedIn.status !== 200) throw new Error('Không tạo được phiên thử nghiệm: ' + signedIn.status);
  const [name, ...token] = signedIn.headers.get('set-cookie').split(';')[0].split('=');
  await command('POST', '/url', { url: lab.base + '/login.html' });
  await command('POST', '/cookie', { cookie: { name, value: token.join('='), path: '/', httpOnly: true, sameSite: 'Lax' } });
}

module.exports = { startLab, signInBrowser, password };
