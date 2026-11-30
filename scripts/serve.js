import { loadLocalEnv } from '../src/server/env.js';

loadLocalEnv();
const { default: app } = await import('../app.js');
const port = Number(process.env.PORT) || 4173;
const host = process.env.HOST || '127.0.0.1';

app.listen(port, host, () => {
  console.log('Máy chủ đang chạy tại ' + (process.env.APP_ORIGIN || `http://${host}:${port}`));
});
