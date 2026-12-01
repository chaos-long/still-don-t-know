import express from 'express';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoError } from 'mongodb';
import { appPages, authPages, publicPages, renderPage } from './src/site.js';
import { AuthError, createAuth, sessionDuration } from './src/server/auth.js';
import { normalizeUsername } from './src/server/credentials.js';
import { deploymentSettings } from './src/server/env.js';
import { registerLearningRoutes } from './src/server/learning.js';
import { createMongoStore, DatabaseUnavailable } from './src/server/mongo.js';

const publicAssets = new Set([
  'style.css', 'auth.css', 'session.js', 'logo.png', 'favicon.png', 'menu.js', 'learning.css',
  'learning-api.js', 'game-progress.js', 'game-progress-data.js',
]);
for (const file of publicPages) {
  const { scripts = [], styles = [], assets = [] } = appPages.get(file);
  for (const asset of [...scripts, ...styles, ...assets]) publicAssets.add(asset);
}
const assetName = /^[a-z0-9][a-z0-9.-]*\.(css|js|mp3|png|svg|webp)$/;
const assetsDirectory = new URL('./src/assets/', import.meta.url);
const parsedBody = [
  express.json({ limit: '8kb', inflate: false }),
  express.urlencoded({ limit: '8kb', parameterLimit: 4, extended: false, inflate: false }),
];
const contentType = req => (req.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
const browserForm = req => contentType(req) === 'application/x-www-form-urlencoded';

export function createApp({
  env = process.env,
  store = createMongoStore({ uri: env.MONGODB_URI, name: env.MONGODB_DB || undefined }),
} = {}) {
  const app = express();
  const auth = createAuth(store);
  const { allowedOrigins, secureCookies, trustProxy } = deploymentSettings(env);
  const cookieName = secureCookies ? '__Host-lab_session' : 'lab_session';
  const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: secureCookies, path: '/' };
  app.set('trust proxy', trustProxy);
  app.enable('strict routing');
  app.enable('case sensitive routing');
  app.disable('x-powered-by');
  app.disable('etag');

  app.use((_, res, next) => {
    res.set({
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    });
    next();
  });

  function token(req) {
    const key = cookieName + '=';
    const cookie = req.get('Cookie')?.split(';').map(part => part.trim()).find(part => part.startsWith(key));
    const value = cookie?.slice(key.length);
    return value && /^[a-zA-Z0-9_-]{43}$/.test(value) ? value : null;
  }

  function sameOrigin(req, _res, next) {
    if (!allowedOrigins.size) return next(new DatabaseUnavailable('Cần cấu hình APP_ORIGIN.'));
    const origin = req.get('Origin');
    if (!allowedOrigins.has(origin) || new URL(origin).host !== req.get('Host')?.toLowerCase()) {
      return next(new AuthError(403, 'invalid_origin', 'Không thể xác nhận nguồn yêu cầu. Vui lòng mở lại trang.'));
    }
    next();
  }

  function credentialsForm(page) {
    return (req, res, next) => {
      if (browserForm(req)) res.locals.authPage = page;
      else if (contentType(req) !== 'application/json') {
        return next(new AuthError(415, 'unsupported_media_type', 'Định dạng yêu cầu không được hỗ trợ.'));
      }
      next();
    };
  }

  app.post('/api/auth/register', credentialsForm('register.html'), sameOrigin, parsedBody, async (req, res) => {
    if (browserForm(req) && typeof req.body?.passwordConfirm !== 'string') {
      throw new AuthError(400, 'password_mismatch', 'Hãy nhập lại mật khẩu.');
    }
    await auth.register(req.body, req.ip);
    if (browserForm(req)) return res.redirect(303, '/login.html?registered=1');
    res.status(201).json({ message: 'Đã tạo tài khoản. Bạn có thể đăng nhập.' });
  });

  app.post('/api/auth/login', credentialsForm('login.html'), sameOrigin, parsedBody, async (req, res) => {
    const result = await auth.login(req.body, req.ip, token(req));
    res.cookie(cookieName, result.token, { ...cookieOptions, maxAge: sessionDuration });
    if (browserForm(req)) return res.redirect(303, '/?signed-in=1');
    res.json({ user: result.user });
  });

  app.post('/api/auth/logout', sameOrigin, async (req, res) => {
    await auth.logout(token(req));
    res.clearCookie(cookieName, cookieOptions);
    if (browserForm(req)) return res.redirect(303, '/login.html?logged-out=1');
    res.status(204).end();
  });

  app.get('/api/auth/session', async (req, res) => {
    const session = await auth.session(token(req));
    if (!session) throw new AuthError(401, 'not_signed_in', 'Bạn cần đăng nhập.');
    res.json(session);
  });

  registerLearningRoutes(app, { auth, store, sessionToken: token, sameOrigin });

  app.get([...authPages.keys()].map(file => '/' + file), async (req, res) => {
    if (await auth.session(token(req))) return res.redirect(302, '/');
    const file = req.path.slice(1);
    res.send(renderPage(file, {
      registered: file === 'login.html' && req.query.registered === '1',
      authChanged: file === 'login.html' && req.query['logged-out'] === '1',
    }));
  });

  app.get('/workspace.html', (_, res) => res.redirect(308, '/practice.html'));

  app.get(['/', ...[...appPages.keys()].map(file => '/' + file)], async (req, res) => {
    const file = req.path === '/' ? 'index.html' : req.path.slice(1);
    const isPublic = publicPages.has(file);
    const session = await auth.session(token(req)).catch(error => {
      if (isPublic && (error instanceof DatabaseUnavailable || error instanceof MongoError)) return null;
      throw error;
    });
    if (!session && !isPublic) return res.redirect(302, '/login.html');
    res.send(renderPage(file, { session, authChanged: req.path === '/' && req.query['signed-in'] === '1' }));
  });

  app.get('/assets/:name', async (req, res, next) => {
    const { name } = req.params;
    if (!assetName.test(name)) return next();
    if (!publicAssets.has(name) && !await auth.session(token(req))) {
      throw new AuthError(401, 'not_signed_in', 'Bạn cần đăng nhập.');
    }
    const asset = new URL(name, assetsDirectory);
    if (name.endsWith('.mp3')) {
      return res.sendFile(fileURLToPath(asset), error => {
        if (error?.code === 'ENOENT') next();
        else if (error) next(error);
      });
    }
    try {
      const contents = await readFile(asset);
      res.type(extname(name)).send(contents);
    } catch (error) {
      if (error.code === 'ENOENT') return next();
      throw error;
    }
  });

  app.use((_, res) => res.status(404).type('text').send('Không tìm thấy trang.'));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    let status = error.status;
    let code = 'invalid_request';
    let message = 'Không thể đọc yêu cầu. Vui lòng kiểm tra thông tin và thử lại.';
    if (error instanceof AuthError) {
      ({ code, message } = error);
      if (error.retryAfter) res.set('Retry-After', String(error.retryAfter));
    } else if (!status || status >= 500) {
      status = error instanceof DatabaseUnavailable || error instanceof MongoError ? 503 : 500;
      code = 'unavailable';
      message = 'Hệ thống chưa sẵn sàng. Vui lòng thử lại sau hoặc liên hệ quản trị viên.';
      console.error('Không thể xử lý yêu cầu:', error.name);
    }
    if (res.locals.authPage) {
      return res.status(status).send(renderPage(res.locals.authPage, {
        error: message, username: normalizeUsername(req.body?.username) || '',
      }));
    }
    res.status(status).json({ code, message });
  });
  return app;
}

export default createApp();
