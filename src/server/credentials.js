import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

export const usernamePattern = /^[a-zA-Z0-9._-]{3,32}$/;
export const usernameHint = 'Tên đăng nhập cần từ 3 đến 32 ký tự, gồm chữ cái không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.';
export const passwordHint = 'Mật khẩu cần từ 15 đến 128 ký tự.';

const deriveKey = promisify(scrypt);
const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const ignoredPasswordHash = `scrypt-v1:${Buffer.alloc(16).toString('base64url')}:${Buffer.alloc(32).toString('base64url')}`;

export function normalizeUsername(value) {
  const username = typeof value === 'string' ? value.trim() : '';
  return usernamePattern.test(username) ? username.toLowerCase() : null;
}

export function normalizePassword(value) {
  if (typeof value !== 'string' || !value.isWellFormed()) return null;
  const password = value.normalize('NFC');
  const length = [...password].length;
  return length >= 15 && length <= 128 ? password : null;
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await deriveKey(password, salt, 32, scryptOptions);
  return `scrypt-v1:${salt.toString('base64url')}:${hash.toString('base64url')}`;
}

export async function verifyPassword(password, storedHash) {
  const [algorithm, salt, hash] = (storedHash || ignoredPasswordHash).split(':');
  if (algorithm !== 'scrypt-v1' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64url');
  if (expected.length !== 32) return false;
  const actual = await deriveKey(password, Buffer.from(salt, 'base64url'), expected.length, scryptOptions);
  return timingSafeEqual(actual, expected) && Boolean(storedHash);
}

export function digest(value) {
  return createHash('sha256').update(value).digest('hex');
}
