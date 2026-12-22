// node tools/part.mjs <von> <bis> <out.mp4>  – rendert einen Bildbereich ohne Ton (Untertitel an)
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
const [a, b, out] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, '..');
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const inputProps = { noAudio: true };
const opt = { gl: 'swangle' };
const composition = await selectComposition({ serveUrl, id: 'Film', inputProps, chromiumOptions: opt, browserExecutable: '/opt/pw-browsers/chromium' });
await renderMedia({ serveUrl, composition, codec: 'h264', outputLocation: out, inputProps, frameRange: [Number(a), Number(b)], concurrency: 1, crf: 16, muted: true,
  chromiumOptions: opt, browserExecutable: '/opt/pw-browsers/chromium', timeoutInMilliseconds: 240000,
  onProgress: ({ progress }) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`${a}: ${Math.round(progress * 100)}%\n`); } });
console.log('wrote', out);
(await import('node:fs')).rmSync(serveUrl, { recursive: true, force: true });   // Bundle wieder löschen, sonst läuft /tmp voll
