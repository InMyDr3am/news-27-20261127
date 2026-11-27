// Photographs the sheet: writes tools/out/sheet.html, has headless Chrome screenshot it at
// 1024 × 1024, and copies the PNG to entry.png when it fits the gate (PNG, ≤ 1 MiB).
//   node tools/shoot.mjs <Natural Earth land GeoJSON>
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildSheet } from './sheet.mjs';

const landFile = process.argv[2];
if (!landFile) throw new Error('usage: node tools/shoot.mjs <land.geojson>');
const here = import.meta.dirname;
const out = join(here, 'out');
mkdirSync(out, { recursive: true });

const day = JSON.parse(readFileSync(join(here, 'day.json'), 'utf8'));
const html = join(out, 'sheet.html');
writeFileSync(html, buildSheet(day, JSON.parse(readFileSync(landFile, 'utf8'))));

const shot = join(out, 'sheet.png');
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
execFileSync(chrome, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1024,1024', `--user-data-dir=${join(out, 'profile')}`,
  `--screenshot=${shot}`, 'file:///' + resolve(html).replace(/\\/g, '/'),
], { stdio: 'ignore' });

const bytes = statSync(shot).size;
const head = readFileSync(shot).subarray(0, 24);
const w = head.readUInt32BE(16), h = head.readUInt32BE(20);
console.log(`sheet.png ${w}x${h}, ${bytes} bytes, ${day.stories.length + day.leads.length} stories`);
if (w > 1024 || h > 1024 || bytes > 1048576) throw new Error('outside the gate limits, entry.png left as it was');
copyFileSync(shot, join(here, '..', 'entry.png'));
