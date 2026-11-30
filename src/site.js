import { siteName } from './config.js';
import home from './pages/home.js';
import knowledge from './pages/knowledge.js';
import exercise from './pages/exercise.js';
import workspace from './pages/workspace.js';
import level2 from './pages/level2.js';
import level3 from './pages/level3.js';
import story from './pages/story.js';
import creator from './pages/creator.js';
import loseMoney from './pages/losemoneylosein4.js';
import deliveryCall from './pages/delivery-call.js';
import backstage from './pages/backstage.js';
import call917 from './pages/call-917.js';
import quiz from './pages/quiz.js';
import quizAuthor from './pages/quiz-author.js';
import { authForm, loginPage, registerPage } from './pages/auth.js';

const navPages = [['index.html', home], ['knowledge.html', knowledge]];
export const appPages = new Map([
  ...navPages, ['exercise.html', exercise], ['level2.html', level2], ['level3.html', level3],
  ['story.html', story], ['workspace.html', workspace], ['creator.html', quizAuthor],
  ['tao-man-choi.html', creator], ['losemoneylosein4.html', loseMoney], ['delivery-call.html', deliveryCall],
  ['backstage.html', backstage], ['call-917.html', call917], ['kiem-tra-kien-thuc.html', quiz],
]);
export const authPages = new Map([['login.html', loginPage], ['register.html', registerPage]]);
export const publicPages = new Set([
  'index.html', 'knowledge.html', 'workspace.html', 'exercise.html', 'level2.html', 'level3.html',
  'story.html', 'losemoneylosein4.html', 'delivery-call.html', 'backstage.html', 'call-917.html',
]);

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const stylesheet = asset => `<link rel="stylesheet" href="/assets/${asset}">`;
const script = asset => `<script src="/assets/${asset}" defer></script>`;
const brand = (href, footer = false) => `<a class="brand${footer ? ' footer-brand' : ''}" href="${href}" aria-label="${escape(siteName)}"><img class="brand-logo" src="/assets/logo.png" alt="" width="96" height="32"><span>${escape(siteName)}</span></a>`;

export function renderPage(file, { session, authChanged, ...form } = {}) {
  const isAuthPage = authPages.has(file);
  const page = isAuthPage ? authPages.get(file) : appPages.get(file);
  const current = file === 'knowledge.html' ? file : 'index.html';
  const links = navPages.map(([href, item]) => `<a href="/${href}"${href === current ? ' aria-current="page"' : ''}>${item.title}</a>`).join('');
  const pageStyles = (page.styles || []).map(stylesheet).join('');
  const pageScripts = (page.scripts || []).map(script).join('');
  const identity = session ? ` data-account-id="${escape(session.user.id)}" data-session-ms="${escape(session.expiresInMs)}"` : '';
  const change = authChanged ? ' data-auth-changed' : '';
  const navigation = isAuthPage ? '' : `
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><span class="menu-lines" aria-hidden="true"></span><span class="menu-label">Menu</span></button>
    <nav id="site-nav" aria-label="Điều hướng chính">${links}</nav>
    <div class="header-actions">
      <span class="header-tag">HỌC AN TOÀN SỐ <span>✳</span></span>
      ${session ? '<form action="/api/auth/logout" method="post"><button class="button header-logout" type="submit">Đăng xuất</button></form>' : '<a class="button header-logout" href="/login.html">Đăng nhập / Đăng ký</a>'}
    </div>`;
  const footer = isAuthPage ? '' : `
    <footer class="site-footer"><div class="wrap footer-inner">
      <div>${brand('/', true)}<p>Một không gian nhỏ để học cách an toàn hơn trên mạng.</p></div>
      <div class="footer-right"><span>BẢN DRAFT · NỘI DUNG ĐANG PHÁT TRIỂN</span><nav aria-label="Điều hướng chân trang">${links}</nav></div>
    </div></footer>`;
  const content = isAuthPage ? authForm(file === 'register.html' ? 'register' : 'login', { ...form, escape }) : page.content;
  return `<!doctype html><html lang="vi"${identity}${change}>
    <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="description" content="${escape(page.description)}"><title>${escape(page.title)} | ${escape(siteName)}</title>
      <link rel="icon" type="image/png" href="/assets/favicon.png">${stylesheet('style.css')}${stylesheet('auth.css')}${isAuthPage ? '' : stylesheet('learning.css')}${pageStyles}
      ${script('session.js')}${isAuthPage ? '' : ['menu.js', 'learning-api.js', 'game-progress.js'].map(script).join('')}${pageScripts}
    </head>
    <body><a class="skip-link" href="#main">Chuyển đến nội dung chính</a>
      <header class="site-header"><div class="wrap header-inner">${brand('/')}${navigation}</div></header>
      <main id="main"${isAuthPage ? ' class="auth-main"' : ''}>${content}</main>${footer}
    </body></html>`;
}
