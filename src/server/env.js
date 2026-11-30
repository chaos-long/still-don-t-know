import { loadEnvFile } from 'node:process';

export function loadLocalEnv() {
  try { loadEnvFile(); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}

function parseOrigin(value) {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' ||
      url.search || url.hash || url.username || url.password) {
    throw new Error('APP_ORIGIN phải là địa chỉ gốc của website, ví dụ https://lab.example.com.');
  }
  return url.origin;
}

export function deploymentSettings(env) {
  const onVercel = env.VERCEL === '1' && env.VERCEL_ENV !== 'development';
  const production = onVercel || env.NODE_ENV === 'production';
  const port = Number(env.PORT) || 4173;
  const origins = [env.APP_ORIGIN];
  if (onVercel) {
    for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL]) {
      if (host) origins.push('https://' + host);
    }
  }
  if (!env.APP_ORIGIN && !production) {
    origins.push(`http://127.0.0.1:${port}`, `http://localhost:${port}`);
  }
  const allowedOrigins = new Set(origins.filter(Boolean).map(parseOrigin));
  if (production && [...allowedOrigins].some(origin => !origin.startsWith('https:'))) {
    throw new Error('APP_ORIGIN phải dùng HTTPS trong môi trường triển khai.');
  }
  const trustProxy = onVercel ? 1 : Number(env.TRUST_PROXY_HOPS || 0);
  if (!Number.isSafeInteger(trustProxy) || trustProxy < 0) {
    throw new Error('TRUST_PROXY_HOPS phải là số nguyên không âm.');
  }
  return {
    allowedOrigins,
    secureCookies: production || [...allowedOrigins].some(origin => origin.startsWith('https:')),
    trustProxy,
  };
}
