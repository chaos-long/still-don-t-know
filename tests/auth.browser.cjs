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
const scene = name => until(() => visible('#bs-stage[data-chapter="' + name + '"] h1'), name);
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
  const mobile = { width: 320, height: 760, deviceScaleFactor: 1, mobile: true };
  await navigate('/');
  assert.equal(await js('return document.querySelector(".header-actions a").textContent'), 'Đăng nhập / Đăng ký');
  const tabs = () => js('return Array.from(document.querySelectorAll("#site-nav a"), link => link.textContent)');
  assert.deepEqual(await tabs(), ['Trang chủ', 'Thực hành', 'Kiến thức']);
  assert.equal(await js('return document.querySelector(".lab-links a[href=\'/practice.html\'] span").textContent'),
    'Khám phá các tình huống thực tế');
  await click('.lab-links a[href="/practice.html"]');
  await onPage('/practice.html');
  assert.equal(await js('return document.querySelector("#site-nav [aria-current=page]").textContent'), 'Thực hành');
  assert.deepEqual(await js('return Array.from(document.querySelectorAll(".practice-card"), card => card.dataset.gameId)'), ['cuoc-goi-im-lang', 'call-917']);
  assert.equal(await js('return document.querySelector("#practice-progress").textContent'), 'Chưa bắt đầu');
  await screenshot('practice-desktop.png');

  await cdp('Emulation.setDeviceMetricsOverride', { ...mobile, width: 640 });
  assert.equal(await documentFits(), true, 'thanh điều hướng ở 640 px');
  assert.equal(await visible('.menu-toggle'), true);
  await cdp('Emulation.setDeviceMetricsOverride', mobile);
  assert.equal(await documentFits(), true);
  assert.equal(await js(`
    const menu = document.querySelector('.menu-toggle').getBoundingClientRect();
    const signIn = document.querySelector('.header-actions').getBoundingClientRect();
    return Array.from(document.querySelector('.site-header .brand').children).every(child =>
      !child.getClientRects().length || child.getBoundingClientRect().right <= menu.left) && menu.right <= signIn.left;
  `), true, 'tên và logo không đè lên các nút ở 320 px');
  await screenshot('practice-mobile.png');
  await click('.menu-toggle');
  assert.deepEqual(await tabs(), ['Trang chủ', 'Thực hành', 'Kiến thức']);
  assert.equal(await visible('#site-nav a[href="/practice.html"]'), true);
  assert.equal(await documentFits(), true);
  await click('#site-nav a[href="/practice.html"]');
  await onPage('/practice.html');
  await cdp('Emulation.clearDeviceMetricsOverride');

  await click('#practice-play');
  await scene('intro');
  await click('#bs-stage [data-go="brief"]');
  await scene('call');
  await navigate('/');
  const { identifier: audioProbe } = await cdp('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined });
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        window.testNarration = this;
        return play.call(this);
      };
      window.AudioContext = class extends window.AudioContext {
        constructor(...args) {
          super(...args);
          window.testAudioContext = this;
        }
      };
    `,
  });
  await click('.lab-start');
  await onPage('/cuoc-goi-im-lang.html');
  await until(() => js('return document.querySelector("#silence-stage").dataset.scene === "intro"'), 'mở câu chuyện mới');
  await new Promise(resolve => setTimeout(resolve, 500));
  await screenshot('simulation-intro-desktop.png');
  await cdp('Emulation.setDeviceMetricsOverride', mobile);
  assert.equal(await documentFits(), true, 'câu chuyện mới ở 320 px');
  await screenshot('simulation-intro-mobile.png');
  assert.equal(await js('return Boolean(window.testAudioContext || window.testNarration)'), false);
  await click('#silence-stage [data-action="next"]');
  await until(() => js('return window.testAudioContext?.state === "running"'), 'nhạc nền chạy sau khi bắt đầu');
  await click('#silence-stage [data-action="next"]');
  await until(() => js('return document.querySelector("#silence-stage").dataset.scene === "student-1"'), 'cuộc gọi học sinh');
  const voicePlaying = () => js('return window.testNarration && !window.testNarration.paused && window.testNarration.currentTime > 0');
  await until(voicePlaying, 'giọng tiếng Việt dự phòng');
  await new Promise(resolve => setTimeout(resolve, 500));
  await screenshot('simulation-call-mobile.png');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert.equal(await js('return getComputedStyle(document.querySelector(".silence-scene")).animationName'), 'none');
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  await navigate('/cuoc-goi-im-lang.html');
  await until(() => js('return document.querySelector("#silence-stage").dataset.scene === "student-1"'), 'tiếp tục câu chuyện');
  assert.equal(await visible('#silence-play-audio'), true);
  assert.equal(await js('return Boolean(window.testAudioContext || window.testNarration)'), false);
  await click('#silence-play-audio');
  await until(voicePlaying, 'phát lời thoại tại mốc đã lưu');
  await click('#silence-music');
  assert.equal(await js('return document.querySelector("#silence-music").getAttribute("aria-pressed")'), 'false');
  assert.equal(await js('return document.querySelector("#silence-voice").getAttribute("aria-pressed")'), 'true');
  await click('#silence-music');
  await click('#silence-voice');
  assert.equal(await js('return window.testNarration.paused && Boolean(document.querySelector(".silence-caption .silence-copy").textContent)'), true);
  for (let i = 0; i < 16; i++) await click('#silence-stage [data-action="next"]');
  assert.equal(await js('return document.querySelector("#silence-stage").dataset.scene'), 'debrief');
  assert.match(await js('return document.querySelector("#silence-stage").textContent'), /không phải lỗi của nạn nhân/i);
  assert.equal(await documentFits(), true, 'phần nhìn lại ở 320 px');
  await navigate('/cuoc-goi-im-lang.html');
  await until(() => js('return document.querySelector("#silence-stage").dataset.scene === "debrief"'), 'tiếp tục phần nhìn lại');
  assert.equal(await js('return document.querySelector("#silence-voice").getAttribute("aria-pressed")'), 'false');
  await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: audioProbe });
  await cdp('Emulation.clearDeviceMetricsOverride');
  await navigate('/call-917.html');
  await scene('call');
  await navigate('/practice.html');
  await until(() => js('return document.querySelector("#practice-progress").textContent === "Đang chơi"'), 'tiến độ khách');
  assert.equal(await js('return document.querySelector("#practice-play").textContent'), 'Tiếp tục');
  assert.equal(await lab.db.collection('game_progress').countDocuments(), 0);
  await navigate('/knowledge.html');
  assert.equal(await currentPath(), '/knowledge.html');
  assert.equal(await js('return Array.from(document.querySelectorAll("main a[href=\'/practice.html\']")).some(link => link.textContent.includes("Thực hành ngay"))'), true);
  await navigate('/kiem-tra-kien-thuc.html');
  await onPage('/login.html');
  assert.match(await js('return document.querySelector(".auth-help").textContent'), /quản trị viên/);
  assert.equal(await js('return Boolean(document.querySelector(".header-logout"))'), false);
  await js('localStorage.setItem("lab-an-toan-so:exercise:cong-an-gia", "active")');
  await screenshot('login-desktop.png');
  await click('a[href="/register.html"]');
  await onPage('/register.html');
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
  assert.equal(await js('return document.querySelector("#home-guest-transfer a").getAttribute("href")'), '/practice.html#progress-transfer');
  await js('localStorage.setItem(window.labAccount.storageKey("game:call-917"), JSON.stringify({ scene: "form" }))');
  await navigate('/workspace.html#progress-transfer');
  await onPage('/practice.html');
  assert.equal(await js('return location.hash'), '#progress-transfer');
  await settled('#practice-transfer');
  const savedCall = () => lab.db.collection('game_progress').findOne({ gameId: 'call-917' });
  assert.equal((await savedCall()).state.scene, 'form');
  await click('#practice-transfer');
  await click('.learning-dialog button[value="guest"]');
  await until(async () => !await visible('#practice-transfer'), 'đã chuyển tiến độ khách');
  assert.equal((await savedCall()).state.scene, 'call');
  assert.equal(await js('return JSON.parse(localStorage.getItem("lab-an-toan-so:guest:game:call-917")).scene'), 'call');
  const newTransfer = '[data-transfer-game="cuoc-goi-im-lang"] [data-transfer]';
  await click(newTransfer);
  await click('.learning-dialog button[value="guest"]');
  await until(async () => !await visible(newTransfer), 'đã chuyển tiến độ tình huống mới');
  assert.equal((await lab.db.collection('game_progress').findOne({ gameId: 'cuoc-goi-im-lang' })).state.scene, 'debrief');
  assert.equal((await savedCall()).state.scene, 'call');
  await navigate('/cuoc-goi-im-lang.html');
  await until(() => js('return document.querySelector("#silence-stage").dataset.scene === "debrief"'), 'mốc tài khoản');
  await click('#silence-stage [data-action="restart"]');
  await until(async () => (await lab.db.collection('game_progress').findOne({ gameId: 'cuoc-goi-im-lang' }))?.state.scene === 'intro', 'chơi lại');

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

  await navigate('/call-917.html');
  await scene('call');
  await network(true);
  await click('#bs-stage [data-go="bank"]');
  await scene('bank');
  await until(() => visible('#game-save-notice'), 'bản tiến độ chờ đồng bộ');
  assert.equal((await savedCall()).state.scene, 'call');

  const deviceB = await startBrowser();
  await navigate('/login.html');
  await login('hocvien_a');
  await navigate('/call-917.html');
  await scene('call');
  const completed = await command('POST', '/execute/async', {
    script: `
      const [revision, done] = arguments;
      window.labLearning.request('/api/progress/call-917', {
        method: 'PUT', body: { revision, state: { scene: 'advice', shared: true } },
      }).then(result => done(result.record.state.scene), error => done(error.message));
    `, args: [(await savedCall()).revision],
  });
  assert.equal(completed, 'advice');
  await navigate('/practice.html');
  await until(() => js('return document.querySelector("#practice-progress").textContent === "Đã hoàn thành"'), 'tiến độ thiết bị thứ hai');
  assert.equal(await js('return document.querySelector("#practice-play").textContent'), 'Mở lại');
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
  await navigate('/practice.html');
  await settled('#practice-sync');
  assert.equal(await js('return document.querySelector("#practice-sync").textContent'), 'Chọn bản lưu');
  await click('#practice-sync');
  await click('.learning-dialog button[value="local"]');
  await until(async () => (await savedCall()).state.scene === 'bank', 'giữ bản đang chơi');
  await until(async () => !await visible('#practice-sync'), 'đã xử lý xung đột');
  await click('#practice-play');
  await scene('bank');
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
  await navigate('/practice.html');
  await settled('#practice-transfer');
  assert.equal(await js('return document.querySelector("#practice-progress").textContent'), 'Chưa bắt đầu');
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
  await navigate('/practice.html');
  await until(() => js('return document.querySelector("#practice-progress").textContent === "Đang chơi"'), 'tiến độ tài khoản A');
  assert.equal(await visible('#practice-transfer'), false);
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
