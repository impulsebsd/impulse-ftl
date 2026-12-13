/**
 * Rich space vista, ship lighting, and hull damage.
 * Integer fillRects only. Soft bloom is a canvas shadow the pixel grid still snaps.
 */

export interface VistaField {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface VistaPalette {
  readonly cloudA: string;
  readonly cloudB: string;
  readonly cloudC: string;
  readonly planet: readonly [string, string, string, string];
  readonly atmos: string;
  readonly star: string;
  readonly glow: string;
}

const PALETTES: readonly VistaPalette[] = [
  {
    cloudA: 'rgba(36, 78, 150, 0.28)',
    cloudB: 'rgba(120, 48, 140, 0.22)',
    cloudC: 'rgba(40, 160, 170, 0.16)',
    planet: ['#14242e', '#1e4d62', '#3d9ec4', '#d8f6ff'],
    atmos: 'rgba(140, 220, 255, 0.55)',
    star: '#d7f4ff',
    glow: '#49e7ff',
  },
  {
    cloudA: 'rgba(140, 48, 36, 0.26)',
    cloudB: 'rgba(90, 30, 70, 0.22)',
    cloudC: 'rgba(200, 120, 40, 0.14)',
    planet: ['#2a140e', '#6a3020', '#c46a3a', '#ffe0b0'],
    atmos: 'rgba(255, 170, 90, 0.5)',
    star: '#ffe7c4',
    glow: '#ffb15a',
  },
  {
    cloudA: 'rgba(70, 36, 130, 0.3)',
    cloudB: 'rgba(30, 50, 120, 0.22)',
    cloudC: 'rgba(160, 80, 200, 0.16)',
    planet: ['#1a1428', '#3a2868', '#7a58c0', '#e4d4ff'],
    atmos: 'rgba(190, 150, 255, 0.5)',
    star: '#efe4ff',
    glow: '#c49bff',
  },
  {
    cloudA: 'rgba(120, 40, 28, 0.3)',
    cloudB: 'rgba(60, 20, 24, 0.24)',
    cloudC: 'rgba(180, 90, 30, 0.16)',
    planet: ['#24140e', '#5a2818', '#c45a32', '#ffd0a4'],
    atmos: 'rgba(255, 140, 80, 0.5)',
    star: '#ffe0c8',
    glow: '#ff7a4a',
  },
];

function hashInt(seed: number): number {
  let x = seed | 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return x >>> 0;
}

function paletteFor(sectorIndex: number, hazard: string): VistaPalette {
  if (hazard === 'solar_flare' || hazard === 'asteroids') return PALETTES[1]!;
  if (hazard === 'nebula' || hazard === 'ion_storm' || hazard === 'pulsar') return PALETTES[2]!;
  if (sectorIndex >= 6) return PALETTES[3]!;
  if (sectorIndex >= 3) return PALETTES[2]!;
  if (sectorIndex >= 1) return PALETTES[1]!;
  return PALETTES[0]!;
}

function shadeAt(x: number, y: number, radius: number): 0 | 1 | 2 | 3 {
  const light = Math.max(0, 0.22 - (x / radius) * 0.78 - (y / radius) * 0.48);
  if (light > 0.68) return 3;
  if (light > 0.4) return 2;
  if (light > 0.16) return 1;
  return 0;
}

/** Lit sphere made of horizontal color runs. Light comes from the upper left. */
export function fillLitDisk(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  colors: readonly [string, string, string, string],
): void {
  const r = Math.max(3, Math.round(radius));
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  for (let y = -r; y <= r; y += 1) {
    const span = Math.floor(Math.sqrt(r * r - y * y));
    if (span < 0) continue;
    let runStart = -span;
    let runShade = shadeAt(-span, y, r);
    for (let x = -span + 1; x <= span; x += 1) {
      const shade = shadeAt(x, y, r);
      if (shade === runShade) continue;
      ctx.fillStyle = colors[runShade]!;
      ctx.fillRect(icx + runStart, icy + y, x - runStart, 1);
      runStart = x;
      runShade = shade;
    }
    ctx.fillStyle = colors[runShade]!;
    ctx.fillRect(icx + runStart, icy + y, span - runStart + 1, 1);
  }
}

function fillCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  ctx.fillStyle = color;
  const irx = Math.max(4, Math.round(rx));
  const iry = Math.max(3, Math.round(ry));
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  for (let y = -iry; y <= iry; y += 2) {
    const t = 1 - (y * y) / (iry * iry);
    const half = Math.max(2, Math.round(irx * Math.sqrt(Math.max(0, t))));
    ctx.fillRect(icx - half, icy + y, half * 2, 2);
  }
}

function drawAtmosphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
): void {
  const r = Math.round(radius);
  ctx.fillStyle = color;
  for (let y = -r - 4; y <= r + 4; y += 1) {
    const dist = Math.sqrt((r + 2) * (r + 2) - Math.min((r + 2) * (r + 2), y * y));
    const inner = Math.sqrt(Math.max(0, r * r - y * y));
    const outer = Math.floor(dist);
    const start = Math.ceil(inner);
    if (outer <= start) continue;
    if (((Math.round(cx) + y) & 1) === 0) {
      ctx.fillRect(Math.round(cx) + start, Math.round(cy) + y, outer - start, 1);
      ctx.fillRect(Math.round(cx) - outer, Math.round(cy) + y, outer - start, 1);
    }
  }
}

/**
 * Assigns a soft shadow around the pixels `draw` fills, then clears it.
 * The mock used in unit tests ignores the shadow and still records integer rects.
 */
export function paintGlow(
  ctx: CanvasRenderingContext2D,
  color: string,
  blur: number,
  draw: () => void,
): void {
  const glow = ctx as CanvasRenderingContext2D & { shadowBlur?: number; shadowColor?: string };
  const prevBlur = glow.shadowBlur ?? 0;
  const prevColor = glow.shadowColor;
  glow.shadowColor = color;
  glow.shadowBlur = blur;
  draw();
  glow.shadowBlur = prevBlur;
  if (prevColor !== undefined) glow.shadowColor = prevColor;
}

export function drawRichSpaceVista(
  ctx: CanvasRenderingContext2D,
  tick: number,
  sectorIndex: number,
  hazard: string,
  mode: string,
  width: number,
  height: number,
  field?: VistaField,
): void {
  const pal = paletteFor(sectorIndex, hazard);
  const box = field ?? { x: 0, y: 0, w: width, h: height };
  const drift = Math.floor(tick / 18);
  const menu = mode === 'title' || mode === 'hangar';
  if (paintLushNebula(ctx, box, pal, tick, menu, width, height)) return;

  ctx.save();
  fillCloud(ctx, box.x + box.w * 0.28 - (drift % 80), box.y + box.h * 0.38, menu ? 150 : 110, menu ? 46 : 34, pal.cloudA);
  fillCloud(ctx, box.x + box.w * 0.72 + ((drift * 2) % 60), box.y + box.h * 0.62, menu ? 130 : 90, menu ? 36 : 26, pal.cloudB);
  fillCloud(ctx, box.x + box.w * 0.5, box.y + box.h * 0.22 + (drift % 24), menu ? 80 : 54, 18, pal.cloudC);

  const planetR = menu ? (width >= 768 ? 46 : 34) : width >= 768 ? 28 : 20;
  const planetX = menu ? width - planetR - 36 : box.x + 28 + planetR;
  const planetY = menu ? height - planetR - 28 : box.y + box.h - planetR - 8;
  drawAtmosphere(ctx, planetX, planetY, planetR, pal.atmos);
  fillLitDisk(ctx, planetX, planetY, planetR, pal.planet);

  const moonR = Math.max(5, Math.round(planetR * 0.28));
  const moonX = planetX - planetR - moonR - 6;
  const moonY = planetY - Math.round(planetR * 0.45);
  fillLitDisk(ctx, moonX, moonY, moonR, ['#1a1c22', '#3a3e48', '#8a909c', '#f2f4f8']);

  paintGlow(ctx, pal.glow, menu ? 16 : 10, () => {
    ctx.fillStyle = pal.star;
    const sx = menu ? 48 : box.x + box.w - 36;
    const sy = menu ? 88 : box.y + 16;
    ctx.fillRect(sx, sy, 2, 2);
    ctx.fillRect(sx - 4, sy, 10, 1);
    ctx.fillRect(sx, sy - 4, 1, 10);
  });

  // Corner falloff so the playfield reads as a lit scene rather than a flat plate.
  ctx.fillStyle = 'rgba(2, 4, 10, 0.28)';
  ctx.fillRect(box.x, box.y, box.w, 10);
  ctx.fillRect(box.x, box.y + box.h - 10, box.w, 10);
  ctx.restore();
}

/** Scorch and spark pixels over a damaged room. */
export function drawRoomDamage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  severity: number,
  seed: number,
): void {
  const cracks = 2 + Math.round(Math.min(1, Math.max(0, severity)) * 5);
  for (let i = 0; i < cracks; i += 1) {
    const hsh = hashInt(seed * 97 + i * 13);
    const px = x + 2 + (hsh % Math.max(1, w - 4));
    const py = y + 2 + ((hsh >>> 8) % Math.max(1, h - 4));
    ctx.fillStyle = i % 3 === 0 ? '#ff6a32' : '#1a100e';
    ctx.fillRect(px, py, i % 2 === 0 ? 3 : 2, 1);
    ctx.fillRect(px + 1, py, 1, 2);
  }
}

function paintLushNebula(
  ctx: CanvasRenderingContext2D,
  box: VistaField,
  pal: VistaPalette,
  tick: number,
  menu: boolean,
  width: number,
  height: number,
): boolean {
  const gctx = ctx as CanvasRenderingContext2D & {
    createRadialGradient?: (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => CanvasGradient;
    beginPath?: () => void;
    arc?: (x: number, y: number, r: number, a0: number, a1: number) => void;
    fill?: () => void;
  };
  if (typeof gctx.createRadialGradient !== 'function') return false;
  const drift = (tick % 240) / 240;
  const warm = pal.glow === '#ff7a4a' || pal.glow === '#ffb15a';
  const violet = pal.glow === '#c49bff';
  const cores = warm
    ? ['rgba(190, 60, 30, 0.62)', 'rgba(140, 30, 80, 0.5)', 'rgba(230, 130, 40, 0.42)', 'rgba(90, 24, 36, 0.55)']
    : violet
      ? ['rgba(110, 40, 180, 0.6)', 'rgba(36, 48, 160, 0.52)', 'rgba(180, 60, 170, 0.46)', 'rgba(30, 120, 160, 0.4)']
      : ['rgba(36, 78, 190, 0.55)', 'rgba(120, 36, 150, 0.52)', 'rgba(20, 140, 160, 0.44)', 'rgba(70, 40, 130, 0.48)'];
  const blobs: readonly { x: number; y: number; r: number; core: string }[] = [
    { x: width * (0.18 + drift * 0.05), y: height * 0.38, r: width * 0.48, core: cores[0]! },
    { x: width * 0.78, y: height * (0.62 - drift * 0.04), r: width * 0.4, core: cores[1]! },
    { x: width * 0.5, y: height * 0.18, r: width * 0.32, core: cores[2]! },
    { x: width * 0.12, y: height * 0.82, r: width * 0.28, core: cores[3]! },
  ];
  ctx.save();
  ctx.fillStyle = cores[3]!;
  ctx.fillRect(0, 0, width, height);
  for (const b of blobs) {
    const g = gctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, b.core);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
  const planetR = menu ? (width >= 768 ? 54 : 36) : width >= 768 ? 40 : 26;
  const planetX = menu ? width - planetR - 28 : box.x + planetR + 18;
  const planetY = menu ? height - planetR - 18 : box.y + box.h - planetR - 6;
  if (typeof gctx.beginPath === 'function' && typeof gctx.arc === 'function' && typeof gctx.fill === 'function') {
    const atmos = gctx.createRadialGradient(planetX, planetY, planetR * 0.8, planetX, planetY, planetR * 1.35);
    atmos.addColorStop(0, pal.atmos);
    atmos.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = atmos;
    gctx.beginPath();
    gctx.arc(planetX, planetY, planetR * 1.35, 0, Math.PI * 2);
    gctx.fill();
    const body = gctx.createRadialGradient(planetX - planetR * 0.35, planetY - planetR * 0.4, planetR * 0.1, planetX, planetY, planetR);
    body.addColorStop(0, pal.planet[3]);
    body.addColorStop(0.35, pal.planet[2]);
    body.addColorStop(0.72, pal.planet[1]);
    body.addColorStop(1, pal.planet[0]);
    ctx.fillStyle = body;
    gctx.beginPath();
    gctx.arc(planetX, planetY, planetR, 0, Math.PI * 2);
    gctx.fill();
    const moonR = Math.max(6, Math.round(planetR * 0.26));
    const moonX = planetX - planetR - moonR - 8;
    const moonY = planetY - Math.round(planetR * 0.4);
    const moon = gctx.createRadialGradient(moonX - moonR * 0.3, moonY - moonR * 0.3, 1, moonX, moonY, moonR);
    moon.addColorStop(0, '#f4f6f8');
    moon.addColorStop(0.55, '#8a909c');
    moon.addColorStop(1, '#1a1c22');
    ctx.fillStyle = moon;
    gctx.beginPath();
    gctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    gctx.fill();
  } else {
    drawAtmosphere(ctx, planetX, planetY, planetR, pal.atmos);
    fillLitDisk(ctx, planetX, planetY, planetR, pal.planet);
  }
  ctx.fillStyle = pal.star;
  for (let i = 0; i < 28; i += 1) {
    const h = hashInt(i * 97 + (menu ? 3 : 11));
    const sx = box.x + (h % Math.max(1, Math.floor(box.w)));
    const sy = box.y + ((h >>> 8) % Math.max(1, Math.floor(box.h)));
    ctx.fillRect(sx, sy, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1);
  }
  ctx.restore();
  return true;
}

/** Rim light along the hull so the sprite separates from the nebula. */
export function drawHullRim(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  side: 'player' | 'enemy',
): void {
  const color = side === 'player' ? 'rgba(120, 220, 255, 0.55)' : 'rgba(255, 120, 90, 0.5)';
  paintGlow(ctx, color, 10, () => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(cx - halfW), Math.round(cy - 1), 2, 3);
    ctx.fillRect(Math.round(cx + halfW - 2), Math.round(cy - 1), 2, 3);
    ctx.fillRect(Math.round(cx - 1), Math.round(cy - halfH), 3, 2);
  });
}
