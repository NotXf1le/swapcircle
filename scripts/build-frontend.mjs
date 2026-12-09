import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { rolldown } from 'rolldown';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontend = path.join(root, 'frontend');
const output = path.join(root, 'public');
const styles = ['base', 'catalog', 'swipe', 'exchange', 'account', 'form', 'auth'];
const read = (name) => readFile(path.join(frontend, name), 'utf8');
const [html, css] = await Promise.all([read('index.html'), Promise.all(styles.map((name) => read(name + '.css')))]);
await mkdir(path.join(output, 'assets'), { recursive: true });
const bundle = await rolldown({
  input: path.join(frontend, 'entry.js'),
  transform: { define: { 'process.env.NODE_ENV': '"production"' } },
});
try {
  await bundle.write({ file: path.join(output, 'app.js'), format: 'es', minify: true });
} finally {
  await bundle.close();
}
await copyFile(path.join(frontend, 'assets', 'books-and-mug.webp'), path.join(output, 'assets', 'hero.webp'));
await writeFile(path.join(output, 'app.css'), css.join('\n\n'));
await writeFile(path.join(output, 'app.html'), html);
await rm(path.join(output, 'catalog'), { recursive: true, force: true });
console.log('Built SwapCircle frontend without demonstration data.');
