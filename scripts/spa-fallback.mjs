// Copies dist/index.html to dist/404.html so GitHub Pages SPA fallback works.
import { copyFileSync, existsSync } from 'node:fs';

const src = 'dist/index.html';
const dst = 'dist/404.html';
if (!existsSync(src)) {
  console.error('spa-fallback: dist/index.html missing — run after vite build');
  process.exit(1);
}
copyFileSync(src, dst);
console.log('spa-fallback: wrote dist/404.html');
