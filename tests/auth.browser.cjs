const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:net');
const { mkdtemp, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { startLab, password } = require('./auth-fixture.cjs');

let lab, driver, driverUrl, session;
const profiles = [];
const sessions = [];
const pause = () => new Promise(resolve => setTimeout(resolve, 100));
async function until(check, description) {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (await check()) return;
    await pause();
  }
  throw new Error('Hết thời gian chờ: ' + description);
}

async function webdriver(method, route, data) {
  const response = await fetch(driverUrl + route, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  const { value } = await response.json();
  if (!response.ok || value?.error) throw new Error(value?.message || method + ' ' + route);
  return value;
}

const command = (method, route, data) => webdriver(method, '/session/' + session + route, data);
const js = (script, ...args) => command('POST', '/execute/sync', { script, args });
const navigate = route => command('POST', '/url', { url: lab.base + route });
const currentPath = () => js('return location.pathname');
const onPage = route => until(async () => await currentPath() === route, route);
const documentFits = () => js('return document.documentElement.scrollWidth <= document.documentElement.clientWidth');
const cdp = (cmd, params = {}) => command('POST', '/goog/cdp/execute', { cmd, params });
const visible = selector => js('return Boolean(document.querySelector(arguments[0])?.getClientRects().length)', selector);
const scene = name => until(() => visible('#dc-stage[data-scene="' + name + '"] h1'), name);
const settled = selector => until(() => js('const e = document.querySelector(arguments[0]); return e && !e.closest("[inert]") && !e.disabled && e.getClientRects().length', selector), selector);

async function element(selector) {
  const result = await command('POST', '/element', { using: 'css selector', value: selector });
  return '/element/' + result['element-6066-11e4-a52e-4f735466cecf'];
}

async function fill(selector, value) {
  await command('POST', await element(selector) + '/value', { text: value });
}

async function click(selector) {
  await js('document.querySelector(arguments[0])?.scrollIntoView({ behavior: "instant", block: "center" })', selector);
  await command('POST', await element(selector) + '/click', {});
}

async function screenshot(filename) {
  const directory = process.env.LAB_AUTH_SCREENSHOTS_DIR;
  if (directory) await writeFile(join(directory, filename), Buffer.from(await command('GET', '/screenshot'), 'base64'));
}

async function register(username) {
  await fill('#username', username);
  await fill('#password', password);
  await fill('#password-confirm', password);
  await click('.auth-form button');
  await onPage('/login.html');
  assert.match(await js('return document.querySelector(".auth-notice").textContent'), /Đã tạo tài khoản/);
}

async function login(username) {
  await fill('#username', username);
  await fill('#password', password);
  await click('.auth-form button');
  await onPage('/');
}

async function startBrowser() {
  const profile = await mkdtemp(join(tmpdir(), 'lab-auth-browser-'));
  profiles.push(profile);
  const args = ['--headless=new', '--window-size=1280,900', '--user-data-dir=' + profile];
  if (process.env.CHROME_NO_SANDBOX === '1') args.push('--no-sandbox');
  const chromeOptions = { args };
  if (process.env.CHROME_BINARY) chromeOptions.binary = process.env.CHROME_BINARY;
  ({ sessionId: session } = await webdriver('POST', '/session', {
    capabilities: { alwaysMatch: { browserName: 'chrome', 'goog:chromeOptions': chromeOptions } },
  }));
  sessions.push(session);
  return session;
}

async function network(offline) {
  await cdp('Network.enable');
  await cdp('Network.emulateNetworkConditions', { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
}

function drafts() {
  return command('POST', '/execute/async', { script: `
    const done = arguments[0];
    window.creatorProject.openStore().then(store => store.readAll())
      .then(items => done(items.map(item => item.title)), error => done(error.message));
  `, args: [] });
}

(async () => {
  lab = await startLab();
  const portFinder = createServer();
  await new Promise(resolve => portFinder.listen(0, '127.0.0.1', resolve));
  const port = portFinder.address().port;
  await new Promise(resolve => portFinder.close(resolve));
  driverUrl = 'http://127.0.0.1:' + port;
  driver = spawn(process.env.CHROMEDRIVER || 'chromedriver', ['--port=' + port], { stdio: 'ignore' });
  let driverError;
  driver.on('error', error => { driverError = error; });
  await until(async () => {
    if (driverError) throw driverError;
    try { return (await webdriver('GET', '/status')).ready; }
    catch { return false; }
  }, 'ChromeDriver');
  const deviceA = await startBrowser();
  await navigate('/');
  assert.equal(await js('return document.querySelector(".header-actions a").textContent'), 'Đăng nhập / Đăng ký');
  await navigate('/knowledge.html');
  assert.equal(await currentPath(), '/knowledge.html');
  await navigate('/workspace.html');
  await until(() => js('return document.querySelector("#workspace-games").children.length === 8'), 'danh sách tám trò chơi');
  await navigate('/delivery-call.html');
  await scene('call');
  await click('#dc-stage .dc-actions button:first-child');
  await scene('pressure');
  await navigate('/delivery-call.html');
  await scene('pressure');
  assert.equal(await lab.db.collection('game_progress').countDocuments(), 0);
  await navigate('/kiem-tra-kien-thuc.html');
  await onPage('/login.html');
  assert.match(await js('return document.querySelector(".auth-help").textContent'), /quản trị viên/);
  assert.equal(await js('return Boolean(document.querySelector(".header-logout"))'), false);
  await js('localStorage.setItem("lab-an-toan-so:exercise:cong-an-gia", "active")');
  await screenshot('login-desktop.png');
  await click('a[href="/register.html"]');
  await onPage('/register.html');
  const mobile = { width: 320, height: 760, deviceScaleFactor: 1, mobile: true };
  await command('POST', '/goog/cdp/execute', { cmd: 'Emulation.setDeviceMetricsOverride', params: mobile });
  assert.equal(await documentFits(), true);
  await screenshot('register-mobile.png');
  await register('HocVien_A');
  await login('hocvien_a');
  assert.equal(await documentFits(), true);
  assert.equal(await js(`
    const button = document.querySelector('.site-header .header-logout');
    const box = button.getBoundingClientRect();
    return box.width > 0 && box.right <= innerWidth && box.x > innerWidth / 2 && box.y < 74;
  `), true);
  await screenshot('header-mobile.png');
  await cdp('Emulation.clearDeviceMetricsOverride');

  assert.equal(await visible('#home-guest-transfer'), true);
  await js(`localStorage.setItem(window.labAccount.storageKey("exercise:level2"), JSON.stringify({status:"active",screen:"group"}))`);
  await navigate('/workspace.html');
  const resumeLevel2 = '#workspace-games a[aria-label="Tiếp tục Tao đây, Minh đây"]';
  await settled(resumeLevel2);
  assert.equal((await lab.db.collection('game_progress').findOne({ gameId: 'level2' })).state.screen, 'group');
  await click('#guest-games button');
  await click('.learning-dialog button[value="guest"]');
  await until(async () => !await visible('#guest-games button'), 'đã chuyển tiến độ khách');
  const delivery = () => lab.db.collection('game_progress').findOne({ gameId: 'delivery-call' });
  assert.equal((await delivery()).state.scene, 'pressure');
  assert.equal(await js('return JSON.parse(localStorage.getItem("lab-an-toan-so:guest:game:delivery-call")).scene'), 'pressure');

  await navigate('/exercise.html');
  await settled('#start-exercise');
  await click('#start-exercise');
  assert.equal(await js('return getComputedStyle(document.querySelector(".site-header")).display'), 'none');
  await until(async () => (await lab.db.collection('game_progress').findOne({ gameId: 'exercise' }))?.state === 'active', 'đã lưu tiến độ Công An Giả');

  await navigate('/creator.html');
  await settled('#author-name');
  const legacyId = 'a'.repeat(32);
  await js(`localStorage.setItem(window.labAccount.storageKey("quiz-sets:v1"), JSON.stringify([{
    id: arguments[0], version: 1, title: 'Bộ cũ của A',
    questions: [{ channel: 'SMS', sender: 'Lớp', context: '', message: 'Câu hỏi cũ', answer: 'safe', explanation: 'Lời giải cũ' }]
  }]));`, legacyId);
  await navigate('/creator.html');
  await settled('#author-name');
  assert.equal((await lab.db.collection('quiz_sets').findOne({ id: legacyId })).title, 'Bộ cũ của A');
  assert.equal(await js('return JSON.parse(localStorage.getItem(window.labAccount.storageKey("quiz-sets:v1"))).length'), 1);

  async function authorQuestion(sender, message, answer) {
    await fill('[data-field="channel"]', 'SMS');
    await fill('[data-field="sender"]', sender);
    await fill('[data-field="message"]', message);
    await js(`const answer = document.querySelector('[data-field="answer"]');
      answer.value = arguments[0]; answer.dispatchEvent(new Event("input", { bubbles:true }));`, answer);
    await fill('[data-field="explanation"]', 'Lời giải mẫu');
  }
  await fill('#author-name', 'Bộ của A');
  await authorQuestion('Bạn học', 'Câu hỏi an toàn', 'safe');
  await click('#author-add');
  await authorQuestion('Số lạ', 'Câu hỏi lừa đảo', 'scam');
  await click('#author-test');
  await onPage('/kiem-tra-kien-thuc.html');
  await until(() => js('return document.querySelector("#quiz-set").selectedOptions[0].textContent === "Bộ của A"'), 'bộ vừa soạn');
  await settled('#quiz-start');
  await click('#quiz-start');
  await settled('#quiz-choices [data-answer="safe"]');
  assert.equal(await js('return getComputedStyle(document.querySelector(".site-header")).display'), 'none');
  await network(true);
  await click('#quiz-choices [data-answer="safe"]');
  await settled('#quiz-retry-answer');
  await network(false);
  await settled('#quiz-next');
  assert.match(await js('return document.querySelector("#quiz-verdict").textContent'), /Chính xác/);
  await click('#quiz-next');
  assert.match(await js('return document.querySelector("#quiz-position").textContent'), /Câu 2/);

  await navigate('/delivery-call.html');
  await scene('pressure');
  await network(true);
  await click('#dc-stage .dc-actions button:last-child');
  await scene('request');
  await until(() => visible('#game-save-notice'), 'bản tiến độ chờ đồng bộ');
  assert.equal((await delivery()).state.scene, 'pressure');

  const deviceB = await startBrowser();
  await navigate('/login.html');
  await login('hocvien_a');
  await navigate('/delivery-call.html');
  await scene('pressure');
  await click('#dc-stage .dc-actions button:first-child');
  await until(async () => (await delivery()).state.scene === 'verify', 'tiến độ thiết bị thứ hai');
  await navigate('/kiem-tra-kien-thuc.html');
  await settled('#quiz-active button');
  await click('#quiz-active button');
  await settled('#quiz-choices [data-answer="scam"]');
  assert.match(await js('return document.querySelector("#quiz-position").textContent'), /Câu 2/);
  await cdp('Emulation.setDeviceMetricsOverride', mobile);
  assert.equal(await documentFits(), true);
  await click('#quiz-back');
  assert.equal(await visible('#quiz-round .sp-conversation'), false);
  await click('#quiz-open-chat');
  assert.equal(await visible('#quiz-round .sp-inbox'), false);
  await screenshot('quiz-mobile.png');
  await click('#quiz-choices [data-answer="scam"]');
  await settled('#quiz-next');
  await click('#quiz-next');
  assert.match(await js('return document.querySelector("#quiz-score").textContent'), /2 \/ 2/);
  await click('#quiz-review summary');
  assert.equal(await documentFits(), true);
  await screenshot('quiz-result-mobile.png');

  session = deviceA;
  await network(false);
  await until(() => js('return document.querySelector("#game-save-notice")?.innerText.includes("Chọn bản lưu")'), 'xung đột bản lưu trên hai thiết bị');
  await click('#game-save-notice button');
  await click('.learning-dialog button[value="local"]');
  await until(async () => (await delivery()).state.scene === 'request', 'giữ bản đang chơi');
  await scene('request');
  await navigate('/kiem-tra-kien-thuc.html');
  await settled('#quiz-completed button');
  await click('#quiz-completed button');
  await settled('#quiz-retry');
  assert.equal(await js('return document.querySelector("#quiz-review").children.length'), 2);
  await navigate('/kiem-tra-kien-thuc.html');
  await settled('#quiz-import');
  const shareFile = join(profiles[0], 'bo-chia-se.json');
  await writeFile(shareFile, JSON.stringify({
    version: 1, title: 'Bộ nhập', questions: [
      { channel: 'SMS', sender: 'Bạn học', message: 'Bài tập mẫu', answer: 'safe', explanation: 'Lời giải mẫu' },
    ],
  }));
  await fill('#quiz-import', shareFile);
  await until(() => js('return document.querySelector("#quiz-set").selectedOptions[0].textContent === "Bộ nhập"'), 'bộ vừa nhập');
  assert.equal((await lab.db.collection('quiz_sets').findOne({ title: 'Bộ nhập' })).questionCount, 1);
  await navigate('/kiem-tra-kien-thuc.html');
  await settled('#quiz-start');
  assert.equal(await js('return Array.from(document.querySelector("#quiz-set").options).some(option => option.textContent === "Bộ nhập")'), true);
  console.log('PASS Tiến độ khách và chuyển vào tài khoản, dữ liệu cũ, mất mạng và xung đột hai thiết bị, soạn và tiếp tục trắc nghiệm');

  await navigate('/tao-man-choi.html');
  assert.equal(await command('POST', '/execute/async', { script: `
    const done = arguments[0];
    const project = window.creatorProject;
    project.openStore().then(store => store.save({ ...project.newDraft(), title: 'Bản nháp của A' }))
      .then(() => done(true), error => done(error.message));
  `, args: [] }), true);

  const firstTab = await command('GET', '/window');
  const secondTab = await command('POST', '/window/new', { type: 'tab' });
  await command('POST', '/window', { handle: secondTab.handle });
  await navigate('/knowledge.html');
  await click('.header-logout');
  await onPage('/login.html');
  await command('POST', '/window', { handle: firstTab });
  await onPage('/login.html');
  await click('a[href="/register.html"]');
  await register('HocVien_B');
  await login('hocvien_b');
  await navigate('/workspace.html');
  await onPage('/workspace.html');
  await settled('#workspace-games a');
  assert.equal(await visible('#workspace-games a[aria-label="Chơi Công An Giả"]'), true);
  await navigate('/creator.html');
  await settled('#author-library');
  assert.equal(await js('return document.querySelector("#author-library").options.length'), 1);
  await navigate('/kiem-tra-kien-thuc.html');
  await settled('#quiz-completed-empty');
  await navigate('/tao-man-choi.html');
  assert.deepEqual(await drafts(), []);
  await navigate('/');
  await click('.header-logout');
  await onPage('/login.html');

  await login('HOCVIEN_A');
  await navigate('/workspace.html');
  await settled('#workspace-games a[aria-label="Tiếp tục Công An Giả"]');
  assert.equal(await visible('#workspace-games a[aria-label="Tiếp tục Cuộc gọi lúc 18:42"]'), true);
  await navigate('/creator.html');
  await settled('#author-library');
  assert.deepEqual(await js('return Array.from(document.querySelector("#author-library").options).map(option => option.textContent)'),
    ['Bộ mới', 'Bộ nhập', 'Bộ của A', 'Bộ cũ của A']);
  await navigate('/tao-man-choi.html');
  assert.deepEqual(await drafts(), ['Bản nháp của A']);
  assert.equal(await js('return localStorage.getItem("lab-an-toan-so:exercise:cong-an-gia")'), 'active');
  console.log('PASS Đăng ký và đăng nhập trên giao diện, đăng xuất nhiều tab, dữ liệu riêng của từng tài khoản và màn hình 320 px');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  for (const id of sessions) await webdriver('DELETE', '/session/' + id).catch(() => {});
  driver?.kill();
  await lab?.close();
  for (const profile of profiles) await rm(profile, { recursive: true, force: true, maxRetries: 3 });
});
