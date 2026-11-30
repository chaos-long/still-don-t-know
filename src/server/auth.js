import { randomBytes } from 'node:crypto';
import { digest, hashPassword, normalizePassword, normalizeUsername, passwordHint, usernameHint, verifyPassword } from './credentials.js';

export class AuthError extends Error {
  constructor(status, code, message, retryAfter) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export const sessionDuration = 7 * 24 * 60 * 60 * 1000;
const rateWindow = 15 * 60 * 1000;
const rateMessage = 'Bạn đã thử quá nhiều lần. Vui lòng đợi rồi thử lại.';
const wrongCredentials = () => new AuthError(401, 'invalid_credentials', 'Tên đăng nhập hoặc mật khẩu chưa đúng.');

export function createAuth(store) {
  let activeHashes = 0;

  async function withHash(operation) {
    if (activeHashes >= 8) throw new AuthError(429, 'try_later', 'Hệ thống đang bận. Vui lòng thử lại.', 2);
    activeHashes++;
    try { return await operation(); }
    finally { activeHashes--; }
  }

  async function rateLimit(scope, subject, limit) {
    const now = Date.now();
    const windowStart = now - now % rateWindow;
    const windowEnd = windowStart + rateWindow;
    const key = `${scope}:${digest(subject)}:${windowStart}`;
    if (await store.countAttempt(key, new Date(windowEnd)) > limit) {
      throw new AuthError(429, 'rate_limit', rateMessage, Math.ceil((windowEnd - now) / 1000));
    }
  }

  return {
    async register({ username: rawUsername, password: rawPassword, passwordConfirm } = {}, ip) {
      const username = normalizeUsername(rawUsername);
      const password = normalizePassword(rawPassword);
      if (!username) throw new AuthError(400, 'invalid_username', usernameHint);
      if (!password) throw new AuthError(400, 'invalid_password', passwordHint);
      if (passwordConfirm !== undefined && normalizePassword(passwordConfirm) !== password) {
        throw new AuthError(400, 'password_mismatch', 'Hai mật khẩu chưa khớp.');
      }
      await rateLimit('register-ip', ip, 60);
      const passwordHash = await withHash(() => hashPassword(password));
      if (!await store.createUser(username, passwordHash)) {
        throw new AuthError(409, 'username_taken', 'Tên đăng nhập này đã được sử dụng.');
      }
    },
    async login({ username: rawUsername, password: rawPassword } = {}, ip, previousToken) {
      const username = normalizeUsername(rawUsername);
      const password = normalizePassword(rawPassword);
      if (!username || !password) throw wrongCredentials();
      await rateLimit('login-ip', ip, 120);
      await rateLimit('login-user-ip', `${username}:${ip}`, 10);
      const user = await store.findUser(username);
      if (!await withHash(() => verifyPassword(password, user?.passwordHash))) throw wrongCredentials();
      const token = randomBytes(32).toString('base64url');
      const now = new Date();
      await store.createSession({
        _id: digest(token), userId: user._id, credentialVersion: user.credentialVersion,
        createdAt: now, expiresAt: new Date(now.getTime() + sessionDuration),
      });
      if (previousToken) await store.deleteSession(digest(previousToken));
      return { token, user: { id: user._id.toString(), username: user.username } };
    },
    async session(token) {
      if (!token) return null;
      const session = await store.readSession(digest(token), new Date());
      if (!session) return null;
      const expiresInMs = session.expiresAt.getTime() - Date.now();
      if (expiresInMs <= 0) return null;
      return { user: { id: session.user._id.toString(), username: session.user.username }, expiresInMs };
    },
    async logout(token) {
      if (token) await store.deleteSession(digest(token));
    },
  };
}
