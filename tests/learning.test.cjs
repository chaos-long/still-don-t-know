const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { startLab, password } = require('./auth-fixture.cjs');

const id = () => randomBytes(16).toString('hex');
const question = (answer, sender) => ({ channel: 'SMS', sender, context: '', message: 'Tin nhắn giả lập', answer, explanation: 'Giải thích mẫu' });
const details = { version: 1, title: 'Bộ riêng', questions: [question('safe', 'Bạn học'), question('scam', 'Số lạ')] };

async function auth(lab, username, register = true) {
  if (register) assert.equal((await lab.post('register', { username, password })).status, 201);
  const login = await lab.post('login', { username, password });
  assert.equal(login.status, 200);
  const session = await login.json();
  const cookie = login.headers.get('set-cookie').split(';')[0];
  return {
    id: session.user.id,
    async request(path, expected, options = {}) {
      const { method = 'GET', body, origin = lab.origin, account = session.user.id } = options;
      const headers = { Cookie: cookie, 'X-Lab-Account': account };
      if (body) Object.assign(headers, { Origin: origin, 'Content-Type': 'application/json' });
      const response = await lab.request('/api/' + path, { method, headers, body: JSON.stringify(body) });
      const data = await response.json();
      assert.equal(response.status, expected, path + ' ' + JSON.stringify(data));
      return data;
    },
  };
}

test('tiến độ trò chơi thuộc tài khoản, lọc dữ liệu và kiểm soát bản ghi đồng thời', async t => {
  const lab = await startLab();
  t.after(lab.close);
  for (const path of ['progress', 'progress/exercise', 'quiz/sets', 'quiz/attempts']) {
    assert.equal((await lab.request('/api/' + path)).status, 401);
  }
  const player = await auth(lab, 'player-a');
  const secondDevice = await auth(lab, 'player-a', false);
  const another = await auth(lab, 'player-b');
  const stories = {
    version: 1, sectionIndex: 0, eventIndex: 1, phase: 'playing', activeChat: 'default', unlocked: ['default'],
    history: { default: [{ id: 'event-1', type: 'message', text: 'PRIVATE_TEXT', src: 'PRIVATE_IMAGE' }] },
  };
  const checkpoints = {
    'call-917': { scene: 'form', text: 'PRIVATE_TEXT' }, 'cuoc-goi-im-lang': { scene: 'parent-2', text: 'PRIVATE_TEXT' }, 'delivery-call': { scene: 'verify' },
    backstage: { scene: 'result', verified: true }, exercise: 'active',
    level2: { status: 'active', screen: 'chat' }, level3: { status: 'completed', screen: 'result', result: 'safe' },
    story: stories, losemoneylosein4: stories,
  };
  for (const [game, state] of Object.entries(checkpoints)) {
    const path = 'progress/' + game;
    const { record } = await player.request(path, 200, { method: 'PUT', body: { revision: 0, state } });
    assert.equal(record.revision, 1);
    assert.doesNotMatch(JSON.stringify(record), /PRIVATE_TEXT|PRIVATE_IMAGE/);
    assert.deepEqual((await secondDevice.request(path, 200)).record, record);
  }
  assert.equal((await player.request('progress', 200)).records.length, 9);
  assert.equal((await lab.db.collection('game_progress').countDocuments()), 9);
  assert.deepEqual(await another.request('progress', 200), { records: [] });
  const body = { revision: 1, state: 'completed' };
  await player.request('progress/exercise', 403, { method: 'PUT', body, origin: 'https://example.invalid' });
  await another.request('progress/exercise', 409, { method: 'PUT', body, account: player.id });
  await player.request('progress/backstage', 400, { method: 'PUT', body: { revision: 1, state: { scene: 'no-such-scene' } } });
  await player.request('progress/cuoc-goi-im-lang', 400, { method: 'PUT', body: { revision: 1, state: { scene: 'no-such-scene' } } });
  const put = { method: 'PUT', body };
  // An alternate device may have progressed since this revision was loaded.
  await secondDevice.request('progress/exercise', 200, put);
  const conflict = await player.request('progress/exercise', 409, { method: 'PUT', body: { revision: 1, state: 'active' } });
  assert.equal(conflict.record.state, 'completed');
  assert.equal(conflict.record.revision, 2);
  const saved = await player.request('progress/exercise', 200, { method: 'PUT', body: { revision: 2, state: 'active' } });
  assert.equal(saved.record.revision, 3);
});

test('ngân hàng gốc, bộ câu hỏi riêng và lượt làm được lưu, chấm và tiếp tục trong MongoDB', async t => {
  const lab = await startLab();
  t.after(lab.close);
  const player = await auth(lab, 'quiz-a');
  const secondDevice = await auth(lab, 'quiz-a', false);
  const another = await auth(lab, 'quiz-b');
  const setId = id();
  const setPath = 'quiz/sets/' + setId;
  const writeSet = (revision, set) => ({ method: 'PUT', body: { revision, set } });
  const created = await player.request(setPath, 200, writeSet(0, details));
  assert.equal(created.set.questionCount, 2);
  await another.request(setPath, 404);
  assert.deepEqual(await another.request('quiz/sets', 200), { sets: [] });
  const list = await secondDevice.request('quiz/sets', 200);
  assert.equal(list.sets[0].title, details.title);
  assert.equal(list.sets[0].questions, undefined);

  const base = 'quiz/attempts';
  const attemptId = id();
  const attemptPath = base + '/' + attemptId;
  const start = body => ({ method: 'POST', body });
  const answer = (index, revision, choice) => ({ method: 'PUT', body: { index, revision, choice } });
  await another.request(base, 404, start({ id: id(), setId }));
  const { attempt: first } = await player.request(base, 201, start({ id: attemptId, setId }));
  assert.equal(first.question.answer, undefined);
  assert.equal(first.question.explanation, undefined);
  assert.equal(first.review, undefined);
  assert.deepEqual((await player.request(base, 200, start({ id: attemptId, setId }))).attempt, first);
  assert.deepEqual((await secondDevice.request(attemptPath, 200)).attempt, first);
  await another.request(attemptPath, 404);
  await another.request(attemptPath + '/answer', 404, answer(0, 1, 'safe'));

  const edited = { ...details, title: 'Tên mới', questions: [question('scam', 'Số lạ khác')] };
  await player.request(setPath, 200, writeSet(1, edited));
  assert.equal((await secondDevice.request(setPath, 409, writeSet(1, details))).record.title, 'Tên mới');
  const graded = await secondDevice.request(attemptPath + '/answer', 200, answer(0, 1, 'safe'));
  assert.equal(graded.feedback.correct, true);
  assert.equal(graded.attempt.answered, 1);
  assert.equal(graded.attempt.title, details.title);
  assert.equal(graded.attempt.question.sender, 'Số lạ');
  assert.deepEqual(await player.request(attemptPath + '/answer', 200, answer(0, 1, 'safe')), graded);
  assert.equal((await player.request(attemptPath + '/answer', 409, answer(0, 1, 'scam'))).attempt.answered, 1);
  const forkId = id();
  const fork = await player.request(base, 201, start({ id: forkId, from: attemptId, index: 0, choice: 'scam' }));
  assert.equal(fork.attempt.score, 0);
  const completed = (await player.request(attemptPath + '/answer', 200, answer(1, 2, 'scam'))).attempt;
  assert.equal(completed.status, 'completed');
  assert.equal(completed.score, 2);
  assert.equal(completed.review.length, 2);
  assert.deepEqual((await secondDevice.request(attemptPath, 200)).attempt, completed);
  const active = await secondDevice.request(base + '?status=active', 200);
  const history = await secondDevice.request(base + '?status=completed', 200);
  assert.equal(active.attempts[0].id, forkId);
  assert.equal(history.attempts[0].id, attemptId);
  assert.equal((await another.request(base + '?status=completed', 200)).attempts.length, 0);

  const officialId = id();
  const { attempt: official } = await player.request(base, 201, start({ id: officialId }));
  assert.equal(official.total, 10);
  assert.equal(official.question.answer, undefined);
  const stored = await lab.db.collection('quiz_attempts').findOne({ id: officialId });
  assert.equal(stored.questions.filter(item => item.answer === 'scam').length, 5);
  assert.equal(stored.questions.filter(item => item.answer === 'safe').length, 5);
  assert.equal(await lab.db.collection('quiz_questions').countDocuments(), 12);
});
