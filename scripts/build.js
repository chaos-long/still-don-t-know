import { mkdir, copyFile, writeFile, readdir, rm } from 'node:fs/promises';
import { appPages, authPages, renderPage } from '../src/site.js';

const pages = [...appPages.keys(), ...authPages.keys()];
await mkdir('dist/assets', { recursive: true });
await rm('dist/practice.html', { force: true });
await Promise.all((await readdir('src/assets')).map(file => copyFile(`src/assets/${file}`, `dist/assets/${file}`)));
await Promise.all(pages.map(file => writeFile(`dist/${file}`, renderPage(file))));
console.log(`Đã tạo ${pages.length} trang trong dist/.`);
