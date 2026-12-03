const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:net');
const { mkdtemp, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { startLab, password } = require('./auth-fixture.cjs');

let lab, driver, driverUrl, session;
const guestOnly = process.argv.includes('--guest-only');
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

async function holdTransfer(duration, pointerType = 'mouse') {
  const selector = '[data-hold-transfer]';
  await js('document.querySelector(arguments[0]).scrollIntoView({ block: "center", behavior: "instant" })', selector);
  const id = (await element(selector)).split('/').at(-1);
  await command('POST', '/actions', { actions: [{
    type: 'pointer', id: 'transfer-' + pointerType, parameters: { pointerType }, actions: [
      { type: 'pointerMove', origin: { 'element-6066-11e4-a52e-4f735466cecf': id }, x: 0, y: 0 },
      { type: 'pointerDown', button: 0 }, { type: 'pause', duration }, { type: 'pointerUp', button: 0 },
    ],
  }] });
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
  lab = await startLab({ mongo: !guestOnly });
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
  assert.deepEqual(await js('return Array.from(document.querySelectorAll(".practice-card"), card => card.dataset.gameId)'), ['mot-cuoc-goi-mot-bi-kich', 'cuoc-goi-im-lang', 'call-917']);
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
      const AudioEngine = window.AudioContext;
      HTMLMediaElement.prototype.play = function () {
        if (this.src.endsWith('/silence-score.mp3')) {
          if (!window.testScore) {
            const context = new AudioEngine();
            const analyser = context.createAnalyser();
            context.createMediaElementSource(this).connect(analyser).connect(context.destination);
            void context.resume();
            window.testScoreAnalyser = analyser;
          }
          window.testScore = this;
        } else {
          window.testNarration = this;
        }
        return play.call(this);
      };
      window.testRings = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        if (this.frequency.value === 520) window.testRings++;
        return start.apply(this, args);
      };
      window.testPeak = function () {
        if (!window.testScoreAnalyser) return 0;
        const samples = new Float32Array(2048);
        window.testScoreAnalyser.getFloatTimeDomainData(samples);
        return samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0);
      };
    `,
  });
  const silentScene = name => until(() => js('return document.querySelector("#silence-stage").dataset.scene === arguments[0]', name), name);
  const nextSilent = async () => {
    const selector = '#silence-stage [data-action="next"]';
    await settled(selector);
    await click(selector);
  };
  const amount = () => js('return Number(document.querySelector(".silence-balance").dataset.amount)');
  const voicePlaying = () => js('return window.testNarration && !window.testNarration.paused && window.testNarration.currentTime > 0');
  await click('.lab-start');
  await onPage('/mot-cuoc-goi-mot-bi-kich.html');
  await settled('#tragedy-stage[data-scene="intro"] button');
  assert.equal(await documentFits(), true, 'mô phỏng mới ở 320 px');
  await click('#tragedy-stage[data-scene="intro"] button');
  await settled('#tragedy-stage[data-scene="ring"] button');
  await click('#tragedy-stage[data-scene="ring"] [data-tragedy-action="next"]');
  const tragedyReply = '#tragedy-stage[data-scene="call"] [data-tragedy-action="say-reply"]';
  await settled(tragedyReply);
  const openingLine = await js('return document.querySelector(arguments[0]).textContent', tragedyReply);
  assert.equal(await js('return document.querySelector("#tragedy-stage [data-beats]").textContent'), '');
  await click(tragedyReply);
  assert.equal(await js('return document.querySelector("#tragedy-stage [data-beats] p").textContent'), openingLine);
  await navigate('/cuoc-goi-im-lang.html');
  await onPage('/cuoc-goi-im-lang.html');
  await silentScene('intro');
  await until(() => js('return document.querySelector(".silence-art").naturalWidth > 0'), 'ảnh mở đầu');
  await screenshot('simulation-intro-desktop.png');
  await cdp('Emulation.setDeviceMetricsOverride', mobile);
  assert.equal(await documentFits(), true, 'câu chuyện mới ở 320 px');
  await screenshot('simulation-intro-mobile.png');
  assert.equal(await js('return Boolean(window.testScore || window.testNarration)'), false);
  await nextSilent();
  await until(() => js('return window.testScore?.currentTime > 0 && window.testPeak() > .04'), 'tín hiệu nhạc nền sau khi bắt đầu');
  await silentScene('incoming');
  await until(() => js('return window.testRings >= 2'), 'nhạc chuông');
  assert.equal(await js('return getComputedStyle(document.querySelector(".silence-phone")).animationName'), 'silence-shake');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert.equal(await js('return getComputedStyle(document.querySelector(".silence-phone")).animationName'), 'none');
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  await nextSilent();
  await silentScene('student-1');
  assert.equal(await js('return document.querySelector(".silence-phone").classList.contains("is-ringing")'), false);
  const ringCount = await js('return window.testRings');
  await until(voicePlaying, 'giọng tiếng Việt dự phòng');
  assert.equal(await js('return document.querySelector("[data-call-continue]").disabled'), true, 'đợi lời thoại kết thúc');
  assert.ok(await js('return window.testScore.volume') < .4, 'nhạc nhỏ lại dưới lời thoại');
  await until(() => js('return document.querySelector(".silence-art").naturalWidth > 0'), 'ảnh người gọi');
  await screenshot('simulation-call-mobile.png');
  await nextSilent();
  await silentScene('student-4');
  assert.equal(await js('return window.testNarration.paused'), true, 'người chơi không nghe giọng của mình');
  assert.match(await js('return document.querySelector(".silence-caption").textContent'), /mới tan học/i);
  assert.equal(await js('return window.testRings'), ringCount);
  await nextSilent();
  await silentScene('student-2');
  await nextSilent();
  await silentScene('student-asks-mum');
  await nextSilent();
  await silentScene('student-3');
  await nextSilent();
  await silentScene('hotel');
  const visibleBeats = () => js('return document.querySelectorAll("[data-story-beat]:not([hidden])").length');
  assert.equal(await js('return document.querySelector("[data-reveal-next]").disabled'), true);
  await until(async () => (await visibleBeats()) === 1, 'thông báo đầu tiên');
  await until(async () => (await visibleBeats()) === 3, 'ba thông báo hiện lần lượt');
  assert.deepEqual(await js('return Array.from(document.querySelectorAll("[data-unread] strong"), node => node.textContent)'), ['Khôi', 'Cô Lan', 'Mẹ']);
  assert.equal(await js('return document.querySelector("[data-unread] button") === null'), true);
  await until(() => js('return document.querySelector(".silence-art").naturalWidth > 0'), 'ảnh khách sạn');
  await screenshot('simulation-hotel-mobile.png');
  await nextSilent();
  await silentScene('hotel-payment');
  await nextSilent();
  await silentScene('student-transfer');
  assert.equal(await amount(), 10_000_000);
  assert.equal(await documentFits(), true);
  await holdTransfer(620);
  const partial = await amount();
  assert.ok(partial > 0 && partial < 10_000_000);
  await pause();
  assert.equal(await amount(), partial, 'thả tay giữ nguyên số dư');
  await navigate('/cuoc-goi-im-lang.html');
  await silentScene('student-transfer');
  assert.equal(await amount(), 10_000_000, 'không lưu giao dịch khi chưa hoàn tất');
  assert.equal(await visible('#silence-play-audio'), true);
  assert.equal(await js('return Boolean(window.testScore || window.testNarration)'), false);
  await click('#silence-play-audio');
  await until(() => js('return window.testScore?.currentTime > 0'), 'phát nhạc tại mốc đã lưu');
  await screenshot('simulation-transfer-mobile.png');
  await js('document.querySelector("[data-hold-transfer]").focus()');
  await command('POST', '/actions', { actions: [{
    type: 'key', id: 'transfer-key', actions: [
      { type: 'keyDown', value: ' ' }, { type: 'pause', duration: 720 }, { type: 'keyUp', value: ' ' },
    ],
  }] });
  assert.ok(await amount() < 10_000_000 && await amount() > 0, 'giữ bằng bàn phím');
  await holdTransfer(2510);
  await silentScene('student-paid');
  assert.equal(await amount(), 0);
  await navigate('/cuoc-goi-im-lang.html');
  await silentScene('student-paid');
  assert.equal(await amount(), 0, 'giao dịch đầu được lưu ở số dư 0');
  await nextSilent();
  await silentScene('student-wants-home');
  await nextSilent();
  await silentScene('payment-call');
  await until(voicePlaying, 'lời thoại sau giao dịch đầu');
  await click('#silence-music');
  assert.equal(await js('return window.testScore.paused && !window.testNarration.paused'), true);
  await click('#silence-music');
  await click('#silence-voice');
  assert.equal(await js('return window.testNarration.paused && Boolean(document.querySelector(".silence-caption").textContent)'), true);
  await nextSilent();
  await silentScene('student-questions-photo');
  await click('#silence-voice');
  assert.equal(await js('return window.testNarration.paused'), true);
  await nextSilent();
  await silentScene('photo-pressure');
  await until(voicePlaying, 'lời thoại trước khi xem suy nghĩ');
  await nextSilent();
  await silentScene('student-thoughts');
  const thought = () => js('return document.querySelector("[data-thought-position]").textContent');
  async function swipeThought(delta) {
    const { x, y } = await js(`
      const card = document.querySelector('[data-thought-card]');
      card.scrollIntoView({ block: 'center', behavior: 'instant' });
      const box = card.getBoundingClientRect();
      return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
    `);
    await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + delta, y }] });
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  assert.equal(await visible('[data-thought-next]'), false);
  await swipeThought(-78);
  await until(async () => (await thought()) === '2 / 3', 'vuốt trái');
  await swipeThought(78);
  await until(async () => (await thought()) === '1 / 3', 'vuốt phải');
  await js('document.querySelector("[data-thought-card]").focus()');
  await command('POST', '/actions', { actions: [{ type: 'key', id: 'thought-key', actions: [
    { type: 'keyDown', value: '\uE014' }, { type: 'keyUp', value: '\uE014' },
  ] }] });
  assert.equal(await thought(), '2 / 3');
  await click('[data-thought-step="1"]');
  assert.equal(await visible('[data-thought-next]'), true);
  await screenshot('simulation-thoughts-mobile.png');
  await navigate('/cuoc-goi-im-lang.html');
  await silentScene('student-thoughts');
  assert.equal(await thought(), '1 / 3', 'mở lại từ thẻ đầu tiên');
  assert.equal(await js('return document.querySelector("#silence-voice").getAttribute("aria-pressed")'), 'true');
  await click('[data-thought-step="1"]');
  await click('[data-thought-step="1"]');
  await nextSilent();
  await silentScene('photo');
  await nextSilent();
  await silentScene('student-chat');
  assert.equal(await visible('.sp-message.mine .silence-attachment'), true);
  await click('.sp-back');
  assert.equal(await visible('.sp-inbox .sp-row'), true);
  await click('.sp-inbox .sp-row');
  await nextSilent();
  await silentScene('parent-chat');
  assert.equal(await visible('.sp-message.mine .silence-attachment'), true);
  assert.equal(await js('return document.querySelector(".sp-header-copy strong").textContent'), 'Mẹ');
  assert.equal(await js('return document.querySelector("[data-reveal-next]").disabled'), true);
  await until(async () => (await visibleBeats()) === 1, 'mẹ hỏi con ở đâu');
  await until(() => visible('.silence-missed-call'), 'cuộc gọi lại từ mẹ');
  await until(async () => (await visibleBeats()) === 3, 'mẹ lo khoản tiền');
  assert.equal(await js('return Boolean(window.testNarration)'), false, 'Mẹ chỉ nhắn tin dù đã bật giọng đọc');
  await click('[data-action="open-photo"]');
  await settled('.sp-dialog[open] button');
  await click('.sp-dialog[open] button');
  await screenshot('simulation-parent-chat-mobile.png');
  await nextSilent();
  await silentScene('parent-transfer');
  assert.equal(await amount(), 450_000_000);
  assert.equal(await visible('.sp-conversation'), true, 'vẫn thấy cuộc trò chuyện');
  assert.equal(await js('return document.querySelector(".sp-header-copy strong").textContent'), 'Mẹ');
  assert.equal(await js('return document.querySelector(".silence-transfer-phone h1").textContent'), 'Giao dịch của mẹ');
  assert.equal(await documentFits(), true);
  await screenshot('simulation-parent-transfer-mobile.png');
  await cdp('Emulation.clearDeviceMetricsOverride');
  assert.equal(await visible('.sp-inbox'), true);
  await screenshot('simulation-parent-transfer-desktop.png');
  await cdp('Emulation.setDeviceMetricsOverride', mobile);
  await holdTransfer(640, 'touch');
  const parentPartial = await amount();
  assert.ok(parentPartial < 450_000_000 && parentPartial > 0);
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await click('[data-run-transfer]');
  await pause();
  assert.equal(await amount(), parentPartial, 'giảm chuyển động giữ số dư trước khi hoàn tất');
  await silentScene('parent-paid');
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  assert.equal(await amount(), 0);
  assert.equal(await js('return window.testScore.paused'), true, 'im lặng khi hết tiền');
  await nextSilent();
  await silentScene('safe');
  await nextSilent();
  await silentScene('aftermath');
  assert.match(await js('return document.querySelector(".silence-total").textContent'), /460\.000\.000/);
  await nextSilent();
  await silentScene('debrief');
  assert.match(await js('return document.querySelector("#silence-stage").textContent'), /không phải lỗi của nạn nhân/i);
  assert.match(await js('return document.querySelector("#silence-stage").textContent'), /Công an không yêu cầu chuyển tiền để chứng minh vô tội/);
  assert.equal(await documentFits(), true, 'phần nhìn lại ở 320 px');
  await navigate('/cuoc-goi-im-lang.html');
  await silentScene('debrief');
  assert.equal(await js('return document.querySelector("#silence-voice").getAttribute("aria-pressed")'), 'true');
  await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: audioProbe });
  await cdp('Emulation.clearDeviceMetricsOverride');
  await navigate('/call-917.html');
  await scene('call');
  await navigate('/practice.html');
  await until(() => js('return document.querySelector("#practice-progress").textContent === "Đang chơi"'), 'tiến độ khách');
  assert.equal(await js('return document.querySelector("#practice-play").textContent'), 'Tiếp tục');
  if (guestOnly) {
    console.log('PASS trình duyệt: cuộc gọi, tín hiệu nhạc, hai giao dịch và mốc lưu khách');
    return;
  }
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
