// Small line pictograms, one per kind of story, drawn on a 24 × 24 grid with the current colour.
// Each is a fragment of SVG; glyph() wraps it at the size asked for.
const P = {
  drone: '<path d="M4 8h5M15 8h5M6.5 8v2M17.5 8v2"/><rect x="8" y="10" width="8" height="5" rx="2"/><path d="M12 15v3M9 18h6"/>',
  blast: '<path d="M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z"/>',
  missile: '<path d="M5 19l9-9M14 10l4-6 2 2-6 4zM5 19l-1 3 3-1M8 13l-3 1 2-3M11 16l-1 3 3-2"/>',
  fire: '<path d="M12 22c-4 0-7-3-7-7 0-5 5-7 5-12 3 2 4 5 4 7 1-1 2-2 2-4 2 2 3 5 3 9 0 4-3 7-7 7z"/>',
  flood: '<path d="M2 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M7 11V4h10v7"/>',
  storm: '<path d="M6 14a4 4 0 010-8 6 6 0 0111 1 3.5 3.5 0 011 7H6zM12 14l-2 4h3l-2 4"/>',
  quake: '<path d="M2 12h4l2-6 3 12 3-9 2 5 2-2h4"/>',
  gavel: '<path d="M13 3l6 6M10 6l6 6M11.5 4.5l6 6M14 9l-9 9M3 21h9"/>',
  ballot: '<rect x="4" y="11" width="16" height="10" rx="1"/><path d="M8 11V4h8v7M10 7l1.5 1.5L14 6"/>',
  up: '<path d="M3 20h18M4 16l5-5 4 3 7-8M15 6h5v5"/>',
  down: '<path d="M3 20h18M4 6l5 5 4-3 7 8M15 16h5v-5"/>',
  plane: '<path d="M21 15l-8-4V5a1.5 1.5 0 00-3 0v6l-8 4v2l8-2v4l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4l8 2z"/>',
  ship: '<path d="M3 17l2 4h14l2-4H3zM6 17V11h12v6M9 11V7h6v4M12 7V3"/>',
  health: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 7v10M7 12h10"/>',
  rocket: '<path d="M12 2c3 3 4 7 3 12H9C8 9 9 5 12 2zM9 14l-3 3 1 3 3-2M15 14l3 3-1 3-3-2M11 18h2v3h-2z"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10zM12 7V3M16 10l4-1M14.5 15l2 4M9.5 15l-2 4M8 10L4 9"/>',
  talks: '<path d="M3 5h12v8H8l-4 3v-3H3zM17 9h4v8h-1v3l-4-3h-5v-2"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  crowd: '<circle cx="7" cy="8" r="2.5"/><circle cx="17" cy="8" r="2.5"/><circle cx="12" cy="6" r="2.5"/><path d="M2 20c0-4 2-7 5-7s5 3 5 7M12 20c0-4 2-7 5-7s5 3 5 7M8 13c1-2 2.5-3 4-3s3 1 4 3"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v6M18 9v6"/>',
  oil: '<path d="M12 3c3 5 6 8 6 12a6 6 0 01-12 0c0-4 3-7 6-12z"/>',
  car: '<path d="M3 16v-4l2-5h14l2 5v4H3zM3 12h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  chip: '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  strike: '<path d="M4 21V4M4 4h13l-3 4 3 4H4"/>',
  people: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8"/>',
  leaf: '<path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15zM5 19l8-8"/>',
  tower: '<path d="M6 21V8l6-5 6 5v13M6 21h12M10 21v-5h4v5M9 10h2M13 10h2M9 13h2M13 13h2"/>',
  cart: '<path d="M2 4h3l3 11h11l2-8H6.5"/><circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
};

export function glyph(name, size, colour, width = 1.9) {
  const body = P[name];
  if (!body) throw new Error(`no glyph called ${name}`);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

export const glyphNames = Object.keys(P);
