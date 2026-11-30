const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:net');
const { mkdtemp, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { startLab, password } = require('./auth-fixture.cjs');

let lab, driver, profile, driverUrl, session;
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

async function element(selector) {
  const result = await command('POST', '/element', { using: 'css selector', value: selector });
  return '/element/' + result['element-6066-11e4-a52e-4f735466cecf'];
}

async function fill(selector, value) {
  await command('POST', await element(selector) + '/value', { text: value });
}

async function click(selector) {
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

function drafts() {
  return command('POST', '/execute/async', { script: `
    const done = arguments[0];
    window.creatorProject.openStore().then(store => store.readAll())
      .then(items => done(items.map(item => item.title)), error => done(error.message));
  `, args: [] });
}

(async () => {
  lab = await startLab();
  profile = await mkdtemp(join(tmpdir(), 'lab-auth-browser-'));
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
  const args = ['--headless=new', '--window-size=1280,900', '--user-data-dir=' + profile];
  if (process.env.CHROME_NO_SANDBOX === '1') args.push('--no-sandbox');
  const chromeOptions = { args };
  if (process.env.CHROME_BINARY) chromeOptions.binary = process.env.CHROME_BINARY;
  ({ sessionId: session } = await webdriver('POST', '/session', {
    capabilities: { alwaysMatch: { browserName: 'chrome', 'goog:chromeOptions': chromeOptions } },
  }));

  await navigate('/workspace.html');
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
  await command('POST', '/goog/cdp/execute', { cmd: 'Emulation.clearDeviceMetricsOverride', params: {} });

  await navigate('/workspace.html');
  assert.equal(await js('return document.querySelector("#workspace-empty").hidden'), false);
  await navigate('/exercise.html');
  await click('#start-exercise');
  assert.equal(await js('return getComputedStyle(document.querySelector(".site-header")).display'), 'none');
  await navigate('/creator.html');
  await js(`window.labQuiz.save([{
    id: 'testset', version: 1, title: 'Bộ của A',
    questions: [{ channel: 'SMS', sender: 'Lớp', context: '', message: 'Câu hỏi mẫu', answer: 'safe', explanation: 'Lời giải mẫu' }]
  }]);`);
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
  assert.equal(await js('return document.querySelector("#workspace-empty").hidden'), false);
  await navigate('/creator.html');
  assert.deepEqual(await js('return window.labQuiz.read()'), []);
  await navigate('/tao-man-choi.html');
  assert.deepEqual(await drafts(), []);
  await navigate('/');
  await click('.header-logout');
  await onPage('/login.html');

  await login('HOCVIEN_A');
  await navigate('/workspace.html');
  await onPage('/exercise.html');
  await navigate('/creator.html');
  assert.deepEqual(await js('return window.labQuiz.read().map(set => set.title)'), ['Bộ của A']);
  await navigate('/tao-man-choi.html');
  assert.deepEqual(await drafts(), ['Bản nháp của A']);
  assert.equal(await js('return localStorage.getItem("lab-an-toan-so:exercise:cong-an-gia")'), 'active');
  console.log('PASS Đăng ký và đăng nhập trên giao diện, đăng xuất nhiều tab, dữ liệu riêng của từng tài khoản và màn hình 320 px');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  if (session) await command('DELETE', '').catch(() => {});
  driver?.kill();
  await lab?.close();
  if (profile) await rm(profile, { recursive: true, force: true, maxRetries: 3 });
});
