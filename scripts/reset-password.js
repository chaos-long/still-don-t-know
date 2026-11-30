import { stdin, stderr } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { hashPassword, normalizePassword, normalizeUsername, passwordHint } from '../src/server/credentials.js';
import { loadLocalEnv } from '../src/server/env.js';
import { createMongoStore, DatabaseUnavailable } from '../src/server/mongo.js';

async function readPassword() {
  if (!stdin.isTTY) throw new Error('Lệnh cần chạy từ terminal tương tác.');
  const silent = new Writable({ write(_chunk, _encoding, next) { next(); } });
  const reader = createInterface({ input: stdin, output: silent, terminal: true, historySize: 0 });
  const abort = new AbortController();
  reader.once('SIGINT', () => abort.abort());
  reader.once('close', () => abort.abort());

  async function ask(prompt) {
    stderr.write(prompt);
    const answer = reader.question('', { signal: abort.signal });
    try { return await answer; }
    finally { stderr.write('\n'); }
  }

  try {
    const password = normalizePassword(await ask('Mật khẩu mới: '));
    if (!password) throw new Error(passwordHint);
    if (normalizePassword(await ask('Nhập lại mật khẩu mới: ')) !== password) {
      throw new Error('Hai mật khẩu chưa khớp.');
    }
    return password;
  } finally {
    reader.close();
  }
}

let store;
try {
  const username = process.argv.length === 3 && normalizeUsername(process.argv[2]);
  if (!username) throw new Error('Cách dùng: npm run admin:reset-password -- <username>');
  loadLocalEnv();
  if (!process.env.MONGODB_URI) throw new DatabaseUnavailable('Cần cấu hình MONGODB_URI.');
  store = createMongoStore({ uri: process.env.MONGODB_URI, name: process.env.MONGODB_DB || undefined });
  const password = await readPassword();
  let updated;
  try {
    updated = await store.resetPassword(username, await hashPassword(password));
  } catch {
    throw new Error('Không thể cập nhật mật khẩu trong MongoDB. Hãy kiểm tra cấu hình và quyền truy cập.');
  }
  if (!updated) throw new Error('Không tìm thấy tài khoản.');
  console.log('Đã đổi mật khẩu cho ' + username + ' và vô hiệu hóa các phiên đăng nhập cũ.');
} catch (error) {
  if (error.name === 'AbortError') process.exitCode = 130;
  else {
    console.error(error.message);
    process.exitCode = 1;
  }
} finally {
  await store?.close();
}
