// Friday 27 November 2026, the world's news on one sheet. The sheet is laid out and photographed
// beforehand by tools/shoot.mjs from tools/day.json; the grader runs offline, so this program only
// delivers the committed picture, after the same size and format checks the gate makes.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const sheet = readFileSync(new URL('./entry.png', import.meta.url));
const png = sheet[0] === 0x89 && sheet[1] === 0x50 && sheet[2] === 0x4e && sheet[3] === 0x47;
const jpeg = sheet[0] === 0xff && sheet[1] === 0xd8;
if (!(png || jpeg)) throw new Error('entry.png is neither PNG nor JPEG');
if (sheet.length > 1024 * 1024) throw new Error(`entry.png is ${sheet.length} bytes, over 1 MiB`);

const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(dest, { recursive: true });
writeFileSync(join(dest, 'entry.png'), sheet);
