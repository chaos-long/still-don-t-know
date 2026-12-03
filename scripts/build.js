import { mkdir, copyFile, writeFile, readdir, rm } from 'node:fs/promises';
import { appPages, authPages, renderPage } from '../src/site.js';

const pages = [...appPages.keys(), ...authPages.keys()];
const retiredPages = [
  'workspace.html', 'exercise.html', 'level2.html', 'level3.html',
  'story.html', 'losemoneylosein4.html', 'delivery-call.html', 'backstage.html',
];
const retiredAssets = [
  'workspace.js', 'exercise.css', 'exercise.js', 'level2.css', 'level2.js', 'level2-data.js',
  'level3.css', 'level3.js', 'level3-data.js', 'level3-deepfake-preview.svg',
  'level3-friendlist.svg', 'level3-story-post.svg', 'story-data.js', 'story-receipt.svg',
  'published-story.js', 'delivery-call.css', 'delivery-call.js',
  'silence-student-4.mp3', 'silence-student-5.mp3',
  'silence-parent-1.mp3', 'silence-parent-2.mp3', 'silence-parent-3.mp3',
  ...Array.from({ length: 29 }, (_, index) => `bi-kich-caller-${String(index + 1).padStart(2, '0')}.mp3`),
];
await mkdir('dist/assets', { recursive: true });
await Promise.all([
  ...retiredPages.map(file => rm(`dist/${file}`, { force: true })),
  ...retiredAssets.map(file => rm(`dist/assets/${file}`, { force: true })),
]);
await Promise.all((await readdir('src/assets')).map(file => copyFile(`src/assets/${file}`, `dist/assets/${file}`)));
await Promise.all(pages.map(file => writeFile(`dist/${file}`, renderPage(file))));
console.log(`Đã tạo ${pages.length} trang trong dist/.`);
