// Lays the day out as one 1024 × 1024 HTML page: masthead with the date, three leads, a map with
// numbered pins beside a column of the day's figures, every story in a grid grouped by region, and
// a footer saying which day each item belongs to.
import { glyph } from './glyphs.mjs';

const REGIONS = {
  'Asia-Pacific': '#0f6e8c',
  'Middle East': '#a63d1f',
  Europe: '#3b4fa0',
  Africa: '#8a6d12',
  Americas: '#2f7a46',
  'World & science': '#6b3d8f',
};
const INK = '#16181d';
const PAPER = '#f6f2ea';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Equirectangular map: 2 px a degree, longitude -170..180, latitude 78..-57.
const MAP_W = 700, MAP_H = 270;
const px = (lon) => ((lon + 170) / 350) * MAP_W;
const py = (lat) => ((78 - lat) / 135) * MAP_H;

function landPath(geo) {
  const ring = (r) => 'M' + r.map(([lon, lat]) => `${px(lon).toFixed(1)},${py(lat).toFixed(1)}`).join('L') + 'Z';
  let d = '';
  for (const f of geo.features) {
    const g = f.geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const poly of polys) for (const r of poly) d += ring(r);
  }
  return d;
}

export function buildSheet(day, geo) {
  const order = Object.keys(REGIONS);
  const stories = [...day.stories].sort((a, b) => order.indexOf(a.region) - order.indexOf(b.region));
  stories.forEach((s, i) => (s.n = i + 1));
  const regionsUsed = order.filter((r) => stories.some((s) => s.region === r) || day.leads.some((l) => l.region === r));
  const total = stories.length + day.leads.length;

  const pins = stories.filter((s) => s.lat != null).map((s) => {
    const x = px(s.lon), y = py(s.lat);
    const bx = x + (s.dx ?? 0), by = y + (s.dy ?? 0);
    const tether = s.dx || s.dy ? `<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${INK}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2" fill="${INK}"/>` : '';
    return `${tether}<circle cx="${bx}" cy="${by}" r="8.5" fill="${REGIONS[s.region]}" stroke="#fff" stroke-width="1.5"/><text x="${bx}" y="${by + 3.4}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">${s.n}</text>`;
  }).join('');

  const leadPins = day.leads.filter((l) => l.lat != null).map((l, i) => {
    const x = px(l.lon), y = py(l.lat);
    return `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="3" fill="${INK}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">${String.fromCharCode(65 + i)}</text>`;
  }).join('');

  const leads = day.leads.map((l, i) => `
    <div class="lead" style="border-top-color:${REGIONS[l.region]}">
      <div class="lk"><span class="badge">${String.fromCharCode(65 + i)}</span>${glyph(l.icon, 26, REGIONS[l.region], 2)}<span style="color:${REGIONS[l.region]}">${esc(l.kicker)}</span></div>
      <div class="lh">${esc(l.headline)}</div>
    </div>`).join('');

  const figures = day.figures.map((f) => `
    <div class="fig"><div class="fb">${esc(f.big)}</div><div class="ft">${esc(f.text)}</div></div>`).join('');

  const cards = stories.map((s) => `
    <div class="card">
      <div class="num" style="background:${REGIONS[s.region]}">${s.n}</div>
      <div class="ic">${glyph(s.icon, 17, REGIONS[s.region])}</div>
      <div class="tx"><div class="hd">${esc(s.text)}</div><div class="pl">${esc(s.place)}${s.sure ? ` <span class="sure">${esc(s.sure)}</span>` : ''}</div></div>
    </div>`).join('');

  const sparse = stories.length < 14;
  const legend = regionsUsed.map((r) => `<span><i style="background:${REGIONS[r]}"></i>${r}</span>`).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1024px;height:1024px;overflow:hidden;background:${PAPER};color:${INK};font-family:"Segoe UI",Arial,sans-serif}
  .mast{height:112px;background:${INK};color:#fff;padding:12px 26px 0;display:flex;justify-content:space-between;align-items:flex-end}
  .over{font:700 13px/1 "Segoe UI";letter-spacing:4px;color:#f2b84b}
  .date{font:700 56px/1.05 Georgia,serif;margin-top:6px;white-space:nowrap}
  .side{text-align:right;padding-bottom:16px;font-size:13.5px;line-height:1.45;color:#d9dde6}
  .side b{color:#fff;font-size:22px;display:block;line-height:1.1}
  .leads{display:flex;gap:10px;padding:10px 14px 8px}
  .lead{flex:1;background:#fff;border-top:5px solid;padding:8px 12px 10px;min-height:118px}
  .lk{display:flex;align-items:center;gap:8px;font:700 12.5px/1 "Segoe UI";letter-spacing:1.6px;text-transform:uppercase}
  .badge{background:${INK};color:#fff;width:19px;height:19px;border-radius:3px;display:inline-flex;align-items:center;justify-content:center;letter-spacing:0;font-size:12px}
  .lh{font:700 20.5px/1.22 Georgia,serif;margin-top:8px}
  .mid{display:flex;padding:0 14px;gap:10px}
  .map{width:${MAP_W}px;height:${MAP_H}px;background:#dfe8ee;flex:none;margin-left:-14px}
  .figs{flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:2px 0}
  .figs h3{font:700 11.5px/1 "Segoe UI";letter-spacing:2.5px;text-transform:uppercase;color:#6a6458;margin-bottom:2px}
  .fig{display:flex;align-items:center;gap:10px;border-top:1px solid #d8d0c0;padding-top:5px}
  .fb{font:700 25px/1 Georgia,serif;min-width:84px;color:#a63d1f}
  .ft{font-size:12.5px;line-height:1.25}
  .legend{display:flex;gap:14px;padding:7px 16px 3px;font-size:11.5px;color:#4a4a4a}
  .legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0 14px;padding:0 14px}
  .card{display:flex;gap:6px;align-items:flex-start;border-top:1px solid #d8d0c0;padding:5px 0 4px;min-height:49px}
  .num{flex:none;width:18px;height:18px;border-radius:50%;color:#fff;font:700 10px/18px "Segoe UI";text-align:center;margin-top:1px}
  .ic{flex:none;margin-top:1px}
  .hd{font:600 12.4px/1.22 "Segoe UI"}
  .pl{font-size:10.5px;color:#6a6458;margin-top:1px;font-style:italic}
  .sparse{grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;padding-top:6px}
  .sparse .card{min-height:118px;padding:10px 0 8px;gap:9px}
  .sparse .hd{font-size:18px;line-height:1.25}
  .sparse .pl{font-size:13.5px;margin-top:4px}
  .sparse .num{width:24px;height:24px;font-size:13px;line-height:24px}
  .sure{font:700 9px/1 "Segoe UI";letter-spacing:.8px;background:#2f5d3a;color:#fff;padding:2px 5px;border-radius:2px;font-style:normal;margin-left:4px;vertical-align:1px}
  .dc{position:absolute;left:14px;right:14px;bottom:34px;background:#fff;border:1px solid #b5402b;border-left:5px solid #b5402b;padding:6px 10px;font-size:11.5px;line-height:1.35}
  .dc b{color:#b5402b;letter-spacing:1px;font-size:11px;margin-right:6px}
  .foot{position:absolute;left:0;right:0;bottom:0;height:26px;background:${INK};color:#e8e4da;font-size:11.5px;display:flex;align-items:center;justify-content:space-between;padding:0 18px}
  .foot b{color:#f2b84b}
  </style></head><body>
  <div class="mast">
    <div><div class="over">THE WORLD'S NEWS IN ONE PICTURE</div><div class="date">${esc(day.weekday)} ${esc(day.date)}</div></div>
    <div class="side"><b>${total} stories</b>${regionsUsed.length} regions · ${esc(day.tagline)}</div>
  </div>
  <div class="leads">${leads}</div>
  <div class="mid">
    <svg class="map" viewBox="0 0 ${MAP_W} ${MAP_H}" font-family="Segoe UI"><path d="${landPath(geo)}" fill="#c9bfa9" stroke="#b3a88f" stroke-width="0.5"/>${pins}${leadPins}</svg>
    <div class="figs"><h3>The day in figures</h3>${figures}</div>
  </div>
  <div class="legend">${legend}</div>
  <div class="grid${sparse ? ' sparse' : ''}">${cards}</div>
  ${day.left_out?.length ? `<div class="dc"><b>DATE CHECK</b>Left out, these happened on an earlier day: ${day.left_out.map(esc).join(' · ')}.</div>` : ''}
  <div class="foot"><span><b>Date check:</b> ${esc(day.check)}</span><span>${esc(day.short)}</span></div>
  </body></html>`;
}
