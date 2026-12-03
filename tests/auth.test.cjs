const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { startLab, password } = require('./auth-fixture.cjs');

const credentials = { username: 'Student_01', password };
const wrongPassword = 'Mat khau kiem thu khong dung';
const cookieValue = response => response.headers.get('set-cookie').split(';')[0];
const removedExercises = [
  '/exercise.html', '/level2.html', '/level3.html', '/story.html',
  '/losemoneylosein4.html', '/delivery-call.html', '/backstage.html',
];

test('bảo vệ trang và tài nguyên, đăng ký, đăng nhập và hủy phiên bằng MongoDB', async t => {
  const lab = await startLab();
  t.after(lab.close);

  for (const path of ['/', '/index.html', '/practice.html', '/knowledge.html', '/call-917.html', '/cuoc-goi-im-lang.html']) {
    const response = await lab.request(path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), /Đăng nhập \/ Đăng ký/);
    assert.match(response.headers.get('cache-control'), /no-store/);
  }
  for (const path of ['/tao-man-choi.html', '/creator.html', '/kiem-tra-kien-thuc.html']) {
    const response = await lab.request(path);
    assert.equal(response.status, 302, path);
    assert.equal(response.headers.get('location'), '/login.html', path);
    assert.match(response.headers.get('cache-control'), /no-store/);
  }
  const workspace = await lab.request('/workspace.html');
  assert.equal(workspace.status, 308);
  assert.equal(workspace.headers.get('location'), '/practice.html');
  for (const path of removedExercises) {
    assert.equal((await lab.request(path)).status, 404, path);
  }
  for (const asset of ['practice.css', 'practice.js', 'call-917.js', 'backstage.js', 'cuoc-goi-im-lang.js', 'cuoc-goi-im-lang.css']) {
    assert.equal((await lab.request('/assets/' + asset)).status, 200, asset);
  }
  for (const asset of ['quiz.js', 'quiz-bank.js', 'quiz-set-data.js', 'quiz-author.js', 'creator.js', 'story-player.js']) {
    assert.equal((await lab.request('/assets/' + asset)).status, 401);
  }
  assert.equal((await lab.request('/dist/index.html')).status, 404);
  assert.equal((await lab.request('/assets/style.css')).status, 200);
  assert.equal((await lab.request('/register.html')).status, 200);
  assert.equal((await lab.request('/api/auth/session')).status, 401);

  for (const action of ['register', 'login', 'logout']) {
    assert.equal((await lab.post(action, credentials, { Origin: 'https://example.invalid' })).status, 403);
  }
  assert.equal((await lab.post('register', { ...credentials, username: 'a b' })).status, 400);
  assert.equal((await lab.post('register', { ...credentials, password: 'ngan' })).status, 400);

  const registrations = await Promise.all([
    lab.post('register', credentials),
    lab.post('register', { ...credentials, username: 'student_01' }),
  ]);
  assert.deepEqual(registrations.map(response => response.status).sort(), [201, 409]);
  assert.equal(registrations.find(response => response.ok).headers.get('set-cookie'), null);
  const record = await lab.db.collection('users').findOne({ username: 'student_01' });
  assert.match(record.passwordHash, /^scrypt-v1:/);
  assert.equal(record.password, undefined);
  assert.ok((await lab.db.collection('users').indexes()).some(index => index.unique && index.key.username === 1));
  for (const name of ['sessions', 'auth_attempts']) {
    assert.ok((await lab.db.collection(name).indexes()).some(index => index.expireAfterSeconds === 0 && index.key.expiresAt === 1));
  }

  const wrong = await lab.post('login', { ...credentials, password: wrongPassword });
  const missing = await lab.post('login', { ...credentials, username: 'unknown_user' });
  assert.equal(wrong.status, 401);
  assert.equal(missing.status, 401);
  assert.deepEqual(await wrong.json(), await missing.json());
  const login = await lab.post('login', credentials);
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.match(setCookie, /Max-Age=604800/);
  assert.match(setCookie, /; Path=\/;/);
  assert.match(setCookie, /; HttpOnly; SameSite=Lax/);
  assert.doesNotMatch(setCookie, /; Secure/);
  const cookie = cookieValue(login);
  const token = cookie.split('=')[1];
  const sessionId = createHash('sha256').update(token).digest('hex');
  const stored = await lab.db.collection('sessions').findOne({ _id: sessionId });
  assert.equal(stored.userId.toString(), record._id.toString());
  assert.equal(stored.token, undefined);
  const headers = { Cookie: cookie };
  const session = await (await lab.request('/api/auth/session', { headers })).json();
  assert.deepEqual(session.user, { id: record._id.toString(), username: 'student_01' });
  assert.ok(session.expiresInMs > 0);
  assert.equal((await lab.request('/login.html', { headers })).headers.get('location'), '/');
  const home = await lab.request('/', { headers });
  assert.equal(home.status, 200);
  assert.match(await home.text(), /<button[^>]+>Đăng xuất<\/button>/);
  assert.equal((await lab.request('/assets/story-player.js', { headers })).status, 200);
  for (const path of removedExercises) {
    assert.equal((await lab.request(path, { headers })).status, 404, path);
  }

  assert.equal((await lab.request('/api/auth/logout', { headers })).status, 404);
  assert.equal((await lab.post('logout', {}, { ...headers, Origin: 'https://example.invalid' })).status, 403);
  const logout = await lab.post('logout', {}, headers);
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get('set-cookie'), /^lab_session=;/);
  assert.equal(await lab.db.collection('sessions').findOne({ _id: sessionId }), null);
  assert.equal((await lab.request('/api/auth/session', { headers })).status, 401);
});

test('cookie HTTPS, hết hạn và đổi mật khẩu vô hiệu hóa mọi phiên cũ', async t => {
  const lab = await startLab({ https: true });
  t.after(lab.close);
  assert.equal((await lab.post('register', credentials)).status, 201);
  const oldSessions = [];
  for (let count = 0; count < 3; count++) {
    const login = await lab.post('login', credentials);
    assert.equal(login.status, 200);
    assert.match(login.headers.get('set-cookie'), /^__Host-lab_session=.*; HttpOnly; Secure; SameSite=Lax/);
    oldSessions.push(cookieValue(login));
  }
  const [expired, ...otherSessions] = oldSessions;
  const expiredId = createHash('sha256').update(expired.split('=')[1]).digest('hex');
  await lab.db.collection('sessions').updateOne({ _id: expiredId }, { $set: { expiresAt: new Date(0) } });
  assert.equal((await lab.request('/api/auth/session', { headers: { Cookie: expired } })).status, 401);
  const { hashPassword } = await import('../src/server/credentials.js');
  const newPassword = 'Mot mat khau hoan toan moi';
  assert.equal(await lab.store.resetPassword('student_01', await hashPassword(newPassword)), true);
  for (const Cookie of otherSessions) {
    assert.equal((await lab.request('/api/auth/session', { headers: { Cookie } })).status, 401);
  }
  assert.equal((await lab.post('login', credentials)).status, 401);
  assert.equal((await lab.post('login', { ...credentials, password: newPassword })).status, 200);
});

test('giới hạn lượt đăng nhập được chia sẻ qua MongoDB', async t => {
  const lab = await startLab();
  t.after(lab.close);
  for (let i = 0; i < 10; i++) {
    const response = await lab.post('login', { username: 'limited_student', password });
    assert.equal(response.status, 401);
  }
  const limited = await lab.post('login', { username: 'LIMITED_STUDENT', password });
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
  assert.equal((await limited.json()).code, 'rate_limit');
});

test('trang đăng nhập mở được khi chưa cấu hình DB và đăng nhập không cấp phiên', async t => {
  const lab = await startLab({ mongo: false });
  t.after(lab.close);
  assert.equal((await lab.request('/login.html')).status, 200);
  for (const path of ['/', '/knowledge.html', '/practice.html', '/call-917.html', '/cuoc-goi-im-lang.html']) {
    assert.equal((await lab.request(path)).status, 200, path);
  }
  assert.equal((await lab.request('/mot-cuoc-goi-mot-bi-kich.html')).status, 200);
  const caller = await lab.request('/assets/bi-kich-v2-caller-01.mp3', { headers: { Range: 'bytes=0-127' } });
  assert.equal(caller.status, 206);
  assert.match(caller.headers.get('content-type'), /^audio\/mpeg\b/);
  const audio = await lab.request('/assets/silence-student-1.mp3', { headers: { Range: 'bytes=0-127' } });
  assert.equal(audio.status, 206);
  assert.match(audio.headers.get('content-type'), /^audio\/mpeg\b/);
  assert.equal((await audio.arrayBuffer()).byteLength, 128);
  const score = await lab.request('/assets/silence-score.mp3');
  assert.match(score.headers.get('content-type'), /^audio\/mpeg\b/);
  assert.ok((await score.arrayBuffer()).byteLength > 10000);
  const artwork = await lab.request('/assets/silence-hotel.webp');
  assert.equal(artwork.headers.get('content-type'), 'image/webp');
  const failed = await lab.post('login', credentials);
  assert.equal(failed.status, 503);
  assert.equal(failed.headers.get('set-cookie'), null);
});
