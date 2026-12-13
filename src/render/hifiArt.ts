/**
 * High-resolution stand-ins for the original bitmap set.
 * Drawn in the same anchor box the sprite would have occupied.
 */

export interface HifiSpriteBox {
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly anchorX: number;
  readonly anchorY: number;
  readonly integerScale: number;
}

export interface HifiSpriteOpts {
  readonly frame?: number;
  readonly flipX?: boolean;
  readonly useAnchor?: boolean;
  readonly scale?: number;
}

type PaintCtx = CanvasRenderingContext2D & {
  beginPath?: () => void;
  arc?: (x: number, y: number, r: number, a0: number, a1: number) => void;
  fill?: () => void;
  stroke?: () => void;
  fillText?: (text: string, x: number, y: number) => void;
  strokeRect?: (x: number, y: number, w: number, h: number) => void;
  createLinearGradient?: (x0: number, y0: number, x1: number, y1: number) => CanvasGradient;
};

const SPECIES: Readonly<Record<string, string>> = {
  terran: '#8ec8f0',
  chitin: '#e2b15a',
  basalt: '#d4764e',
  vexil: '#8fd18a',
  aether: '#7ee7ff',
  mycel: '#c9a6ff',
  ferric: '#e6c36a',
  prism: '#b9e4ff',
};

function speciesOf(key: string): string {
  for (const name of Object.keys(SPECIES)) {
    if (key.includes(name)) return SPECIES[name]!;
  }
  return '#9ad7e8';
}

function canPaint(ctx: CanvasRenderingContext2D): ctx is PaintCtx {
  const c = ctx as PaintCtx;
  return typeof c.beginPath === 'function' && typeof c.arc === 'function' && typeof c.fill === 'function';
}

function disc(ctx: PaintCtx, x: number, y: number, r: number, color: string): void {
  ctx.beginPath!();
  ctx.fillStyle = color;
  ctx.arc!(x, y, Math.max(1, r), 0, Math.PI * 2);
  ctx.fill!();
}

function ring(ctx: PaintCtx, x: number, y: number, r: number, color: string, width: number): void {
  if (typeof ctx.stroke !== 'function') return;
  ctx.beginPath!();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.arc!(x, y, Math.max(1, r), 0, Math.PI * 2);
  ctx.stroke();
}

function panel(ctx: PaintCtx, x: number, y: number, w: number, h: number, fill: string, edge: string): void {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (typeof ctx.strokeRect === 'function') {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));
  }
}

function paintCrew(ctx: PaintCtx, key: string, x: number, y: number, w: number, h: number, frame: number): void {
  const color = speciesOf(key);
  const portrait = key.startsWith('portrait_');
  const bob = frame % 2 === 0 ? 0 : 0.6;
  if (portrait) panel(ctx, x, y, w, h, '#102033', '#c9a15a');
  const cx = x + w / 2;
  const helmW = Math.max(5, w * (portrait ? 0.5 : 0.58));
  const helmH = Math.max(5, h * (portrait ? 0.46 : 0.34));
  const helmX = cx - helmW / 2;
  const helmY = y + (portrait ? h * 0.1 : 1) + bob;
  ctx.fillStyle = color;
  ctx.fillRect(helmX, helmY + helmH * 0.32, helmW, helmH * 0.7);
  disc(ctx, cx, helmY + helmH * 0.38, helmW * 0.52, color);
  ctx.fillStyle = '#071018';
  ctx.fillRect(helmX + 1, helmY + helmH * 0.4, helmW - 2, Math.max(1.6, helmH * 0.2));
  ctx.fillStyle = '#e9fbff';
  ctx.fillRect(helmX + 2, helmY + helmH * 0.44, Math.max(2, helmW * 0.32), Math.max(1, helmH * 0.08));
  const shoulderW = w * (portrait ? 0.72 : 0.78);
  const torsoTop = helmY + helmH * 0.78;
  const torsoH = portrait ? h * 0.28 : h * 0.26;
  ctx.fillStyle = color;
  ctx.fillRect(cx - shoulderW / 2, torsoTop, shoulderW, Math.max(3, torsoH));
  ctx.fillStyle = '#061018';
  ctx.fillRect(cx - shoulderW * 0.22, torsoTop + torsoH * 0.42, shoulderW * 0.44, Math.max(1, h * 0.06));
  if (portrait) return;
  ctx.fillStyle = color;
  ctx.fillRect(cx - w * 0.46, torsoTop + 1, w * 0.14, torsoH * 0.9);
  ctx.fillRect(cx + w * 0.32, torsoTop + 1, w * 0.14, torsoH * 0.9);
  const legY = torsoTop + torsoH - 0.5;
  const legH = Math.max(2, y + h - legY);
  ctx.fillRect(cx - w * 0.22, legY, w * 0.16, legH);
  ctx.fillRect(cx + w * 0.06, legY, w * 0.16, legH);
  ctx.fillStyle = '#d8fbff';
  ctx.fillRect(cx - w * 0.18, legY + legH - 1.2, w * 0.08, 1.2);
  ctx.fillRect(cx + w * 0.1, legY + legH - 1.2, w * 0.08, 1.2);
}

function paintTile(ctx: PaintCtx, x: number, y: number, w: number, h: number, frame: number): void {
  const shade = frame % 2 === 0 ? '#1a2c3c' : '#162836';
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(170, 214, 236, 0.28)';
  ctx.fillRect(x, y, w, 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(x, y + h - 1, w, 1);
  ctx.fillRect(x + w - 1, y, 1, h);
}

function paintWall(ctx: PaintCtx, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = '#070d16';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(180, 210, 230, 0.35)';
  ctx.fillRect(x, y, w, 1);
  ctx.fillRect(x, y, 1, h);
}

function paintHudIcon(ctx: PaintCtx, x: number, y: number, w: number, h: number, frame: number): void {
  const kind = ((frame % 32) + 32) % 32;
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (kind === 16) {
    disc(ctx, cx, cy + 1, Math.min(w, h) * 0.28, '#ffb15a');
    ctx.fillStyle = '#ffe0a8';
    ctx.fillRect(cx - 1, y + 2, 2, h * 0.28);
  } else if (kind === 17) {
    ctx.fillStyle = '#ff7a62';
    ctx.fillRect(cx - 1.2, y + 2, 2.4, h - 4);
    ctx.fillRect(x + 3, cy - 1.2, w - 6, 2.4);
  } else if (kind === 18) {
    ring(ctx, cx, cy, Math.min(w, h) * 0.28, '#7ee7ff', 1.2);
    disc(ctx, cx, cy, 1.4, '#d8fbff');
  } else if (kind === 19) {
    ctx.fillStyle = '#e6c36a';
    ctx.fillRect(x + 2, y + 3, w - 4, 2);
    ctx.fillRect(x + 3, cy - 1, w - 6, 2);
    ctx.fillRect(x + 2, y + h - 5, w - 4, 2);
  } else if (kind === 21) {
    ring(ctx, cx, cy, Math.min(w, h) * 0.3, '#7ee7ff', 1.3);
  } else {
    ctx.fillStyle = '#9ad7e8';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  }
}

/** Frame index follows SYSTEM_IDS order: shields, engines, weapons, oxygen, medbay, ... */
function paintIcon(ctx: PaintCtx, x: number, y: number, w: number, h: number, frame: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) * 0.34;
  const kind = ((frame % 16) + 16) % 16;
  if (kind === 0) {
    ring(ctx, cx, cy, r, '#7ee7ff', 1.6);
    ring(ctx, cx, cy, r * 0.55, '#d8f6ff', 1);
  } else if (kind === 1) {
    ctx.fillStyle = '#ffb15a';
    ctx.fillRect(cx - r, cy - 2, r * 1.4, 4);
    disc(ctx, cx + r * 0.55, cy, 2.2, '#fff1c4');
  } else if (kind === 2) {
    ctx.fillStyle = '#e6c36a';
    ctx.fillRect(cx - r, cy - 1.5, r * 2, 3);
    ctx.fillStyle = '#ff6a4a';
    ctx.fillRect(cx + r * 0.45, cy - 3, 3, 6);
  } else if (kind === 3) {
    disc(ctx, cx - r * 0.35, cy, r * 0.38, '#9ad7ff');
    disc(ctx, cx + r * 0.4, cy - r * 0.15, r * 0.28, '#d8f4ff');
    disc(ctx, cx + r * 0.05, cy + r * 0.4, r * 0.22, '#7ee7ff');
  } else if (kind === 4) {
    ctx.fillStyle = '#8fd18a';
    ctx.fillRect(cx - 1.4, cy - r, 2.8, r * 2);
    ctx.fillRect(cx - r, cy - 1.4, r * 2, 2.8);
  } else if (kind === 5) {
    ring(ctx, cx - r * 0.28, cy, r * 0.55, '#c9a6ff', 1.3);
    ring(ctx, cx + r * 0.28, cy, r * 0.55, '#7ee7ff', 1.3);
  } else if (kind === 12) {
    ring(ctx, cx, cy, r * 0.7, '#e6c36a', 1.4);
    ctx.fillStyle = '#e6c36a';
    ctx.fillRect(cx - 1, cy - r * 0.7, 2, r * 1.4);
  } else if (kind === 14) {
    ctx.strokeStyle = '#7ee7ff';
    ctx.lineWidth = 1.3;
    ctx.beginPath!();
    ctx.arc!(cx, cy, r, -0.4, 1.1);
    if (typeof ctx.stroke === 'function') ctx.stroke();
  } else if (kind === 15) {
    ctx.fillStyle = '#e6c36a';
    ctx.fillRect(cx - r * 0.45, cy - r, r * 0.9, r * 1.7);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(cx - r * 0.2, cy - r * 1.2, r * 0.4, r * 0.35);
  } else {
    ctx.fillStyle = kind === 6 ? '#9ad0ff' : kind === 8 ? '#e6c36a' : '#c9a6ff';
    ctx.fillRect(cx - r * 0.7, cy - 1.2, r * 1.4, 2.4);
    disc(ctx, cx, cy, r * 0.28, '#d8f6ff');
  }
}

function paintWeapon(ctx: PaintCtx, key: string, x: number, y: number, w: number, h: number): void {
  const beam = key.includes('beam');
  const missile = key.includes('torpedo') || key.includes('missile') || key.includes('flak');
  panel(ctx, x, y, w, h, '#101c2a', '#e6c36a');
  ctx.fillStyle = beam ? '#ffb15a' : missile ? '#ff7a62' : '#7ee7ff';
  ctx.fillRect(x + 2, y + h / 2 - 1, w - 4, beam ? 3 : 2);
  disc(ctx, x + w - 4, y + h / 2, 2.5, '#e6c36a');
}

function paintProjectile(ctx: PaintCtx, key: string, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const color = key.includes('missile') || key.includes('torpedo') ? '#ffb15a' : key.includes('ion') ? '#c9a6ff' : '#9af6ff';
  disc(ctx, cx, cy, Math.min(w, h) * 0.28, color);
  ring(ctx, cx, cy, Math.min(w, h) * 0.42, '#e6c36a', 1);
}

function paintDoor(ctx: PaintCtx, x: number, y: number, w: number, h: number): void {
  panel(ctx, x, y, w, h, '#e6c36a', '#7ee7ff');
}

function paintDrone(ctx: PaintCtx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ring(ctx, cx, cy, Math.min(w, h) * 0.36, '#7ee7ff', 1.5);
  disc(ctx, cx, cy, Math.min(w, h) * 0.16, '#e6c36a');
}

function paintVfx(ctx: PaintCtx, x: number, y: number, w: number, h: number, key: string): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const color = key.includes('fire') ? '#ff8a3c' : key.includes('ion') ? '#9ad0ff' : '#e6c36a';
  disc(ctx, cx, cy, Math.min(w, h) * 0.3, color);
  ring(ctx, cx, cy, Math.min(w, h) * 0.45, '#fff4d2', 1);
}

/** Returns true when the bitmap should be skipped. */
export function drawHifiSprite(
  ctx: CanvasRenderingContext2D,
  sprite: HifiSpriteBox,
  key: string,
  x: number,
  y: number,
  opts: HifiSpriteOpts,
): boolean {
  if (!canPaint(ctx)) return false;
  if (key.startsWith('hull_') || key.startsWith('bg_')) return false;
  const scale = opts.scale ?? sprite.integerScale;
  const dw = sprite.frameWidth * scale;
  const dh = sprite.frameHeight * scale;
  const useAnchor = opts.useAnchor !== false;
  const left = (Math.round(x) || 0) - (useAnchor ? sprite.anchorX * scale : 0);
  const top = (Math.round(y) || 0) - (useAnchor ? sprite.anchorY * scale : 0);
  const frame = Math.trunc(opts.frame ?? 0);
  ctx.save();
  if (opts.flipX) {
    ctx.translate(left + dw, top);
    ctx.scale(-1, 1);
    paintKey(ctx, key, 0, 0, dw, dh, frame);
  } else {
    paintKey(ctx, key, left, top, dw, dh, frame);
  }
  ctx.restore();
  return true;
}

function paintKey(ctx: PaintCtx, key: string, x: number, y: number, w: number, h: number, frame: number): void {
  if (key.startsWith('crew_') || key.startsWith('portrait_')) paintCrew(ctx, key, x, y, w, h, frame);
  else if (key.startsWith('console_')) {
    panel(ctx, x + 1, y + 1, w - 2, h - 2, '#101c28', '#3a6a84');
    disc(ctx, x + w * 0.3, y + h * 0.55, 1.6, '#7ee7ff');
    disc(ctx, x + w * 0.55, y + h * 0.55, 1.6, '#e6c36a');
    disc(ctx, x + w * 0.75, y + h * 0.55, 1.6, '#8fd18a');
  } else if (key.includes('medbay')) {
    ctx.fillStyle = 'rgba(80, 180, 110, 0.28)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#b6f0b0';
    ctx.fillRect(x + w / 2 - 1.5, y + 4, 3, h - 8);
    ctx.fillRect(x + 4, y + h / 2 - 1.5, w - 8, 3);
  }   else if (key.includes('teleporter')) {
    ctx.fillStyle = 'rgba(60, 170, 210, 0.22)';
    ctx.fillRect(x, y, w, h);
    ring(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.28, '#9af0ff', 1.4);
  } else if (key.includes('wall')) paintWall(ctx, x, y, w, h);
  else if (key.startsWith('tile_') || key.startsWith('room_')) paintTile(ctx, x, y, w, h, frame);
  else if (key.includes('hud')) paintHudIcon(ctx, x, y, w, h, frame);
  else if (key.startsWith('icons_') || key.includes('icon')) paintIcon(ctx, x, y, w, h, frame);
  else if (key.startsWith('wpn_')) paintWeapon(ctx, key, x, y, w, h);
  else if (key.startsWith('proj_')) paintProjectile(ctx, key, x, y, w, h);
  else if (key.includes('door')) paintDoor(ctx, x, y, w, h);
  else if (key.includes('drone')) paintDrone(ctx, x, y, w, h);
  else if (key.startsWith('vfx_')) paintVfx(ctx, x, y, w, h, key);
  else paintTile(ctx, x, y, w, h, frame);
}

const UI_FONT = '"Segoe UI", "Helvetica Neue", system-ui, sans-serif';

export function drawHifiLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  maxWidth?: number,
): boolean {
  const c = ctx as PaintCtx;
  if (typeof c.fillText !== 'function') return false;
  const label = text.toUpperCase();
  const budget = maxWidth !== undefined && maxWidth > 0 ? maxWidth : 240;
  ctx.save();
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  let size = 6;
  const canMeasure = typeof ctx.measureText === 'function';
  while (size > 4 && canMeasure) {
    ctx.font = `600 ${size}px ${UI_FONT}`;
    if (ctx.measureText(label).width <= budget) break;
    size -= 0.25;
  }
  ctx.font = `600 ${size}px ${UI_FONT}`;
  c.fillText(label, Math.round(x), Math.round(y));
  ctx.restore();
  return true;
}

/** Room-sized interior so each system reads as a place, not a repeated floor stamp. */
export function paintSystemInterior(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  systemId: string | null,
): void {
  if (!canPaint(ctx) || w < 10 || h < 10) return;
  const id = systemId ?? 'empty';
  const ix = x + 3;
  const iy = y + 3;
  const iw = w - 6;
  const ih = h - 6;
  ctx.save();
  const wash = (color: string): void => {
    ctx.fillStyle = color;
    ctx.fillRect(ix, iy, iw, ih);
  };
  const bar = (bx: number, by: number, bw: number, bh: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.fillRect(bx, by, bw, bh);
  };
  if (id === 'shields') {
    wash('rgba(16, 78, 128, 0.82)');
    ring(ctx, x + w / 2, y + h / 2, Math.min(iw, ih) * 0.28, '#9af6ff', 1.6);
    ring(ctx, x + w / 2, y + h / 2, Math.min(iw, ih) * 0.12, '#e7fbff', 1);
    bar(ix, iy + ih * 0.5, iw, 1, 'rgba(180, 240, 255, 0.45)');
    bar(ix + iw * 0.5, iy, 1, ih, 'rgba(180, 240, 255, 0.35)');
  } else if (id === 'engines') {
    wash('rgba(72, 32, 12, 0.82)');
    bar(ix, iy + ih * 0.28, iw * 0.72, Math.max(3, ih * 0.16), '#ffb15a');
    bar(ix, iy + ih * 0.58, iw * 0.72, Math.max(3, ih * 0.16), '#ff7a3c');
    disc(ctx, ix + 4, y + h / 2, Math.max(2, ih * 0.16), '#fff1c8');
  } else if (id === 'weapons') {
    wash('rgba(88, 32, 18, 0.8)');
    for (let i = 0; i < 3; i += 1) {
      const by = iy + 3 + i * (ih / 3);
      bar(ix + 2, by, iw - 4, Math.max(2, ih * 0.12), i === 1 ? '#ff6a4a' : '#e6c36a');
    }
  } else if (id === 'oxygen') {
    wash('rgba(14, 64, 96, 0.82)');
    disc(ctx, ix + iw * 0.3, y + h / 2, Math.min(iw, ih) * 0.22, '#7ec8ea');
    disc(ctx, ix + iw * 0.68, y + h / 2, Math.min(iw, ih) * 0.16, '#d7f4ff');
    bar(ix, iy + ih * 0.2, iw, 2, '#9ad7ff');
  } else if (id === 'medbay') {
    wash('rgba(16, 78, 48, 0.82)');
    bar(x + w / 2 - 2, iy + 2, 4, ih - 4, '#d8ffe4');
    bar(ix + 4, y + h / 2 - 2, iw - 8, 4, '#d8ffe4');
    bar(ix + 2, iy + ih - 5, iw * 0.35, 3, '#8fd18a');
    bar(ix + iw * 0.6, iy + 3, iw * 0.32, 3, '#8fd18a');
  } else if (id === 'clone_bay') {
    wash('rgba(48, 24, 72, 0.5)');
    ring(ctx, x + w / 2, y + h / 2, Math.min(iw, ih) * 0.28, '#d2b4ff', 1.5);
    ring(ctx, x + w / 2, y + h / 2, Math.min(iw, ih) * 0.12, '#7ee7ff', 1);
  } else if (id === 'cloaking') {
    wash('rgba(16, 20, 40, 0.55)');
    bar(ix, iy + 4, iw, 2, 'rgba(160, 190, 255, 0.7)');
    bar(ix + 6, iy + ih * 0.45, iw - 12, 2, 'rgba(160, 190, 255, 0.45)');
  } else if (id === 'teleporter') {
    wash('rgba(12, 48, 64, 0.5)');
    ring(ctx, x + w / 2, y + h / 2, Math.min(iw, ih) * 0.3, '#9af0ff', 1.5);
    disc(ctx, x + w / 2, y + h / 2, 2.2, '#e7fbff');
  } else if (id === 'drones') {
    wash('rgba(42, 36, 16, 0.48)');
    bar(ix + 3, iy + ih * 0.35, iw * 0.45, Math.max(3, ih * 0.22), '#e6c36a');
    disc(ctx, ix + iw * 0.72, y + h / 2, Math.min(iw, ih) * 0.14, '#fff1c4');
  } else if (id === 'hacking') {
    wash('rgba(36, 16, 48, 0.5)');
    bar(ix + 2, iy + 3, 2, ih - 6, '#c9a6ff');
    bar(ix + 2, iy + ih * 0.5, iw - 4, 2, '#c9a6ff');
    disc(ctx, ix + iw - 6, iy + 6, 2, '#e7d4ff');
  } else if (id === 'mind_control') {
    wash('rgba(56, 16, 40, 0.48)');
    ring(ctx, x + w / 2, y + h / 2, Math.min(iw, ih) * 0.22, '#f0a0d8', 1.4);
    disc(ctx, x + w / 2, y + h / 2, 2, '#ffd6f0');
  } else if (id === 'artillery') {
    wash('rgba(64, 20, 16, 0.5)');
    bar(ix + iw * 0.35, iy + 2, Math.max(4, iw * 0.18), ih - 4, '#ff8a62');
    bar(ix + 3, iy + ih * 0.62, iw - 6, 3, '#e6c36a');
  } else if (id === 'piloting') {
    wash('rgba(36, 48, 16, 0.78)');
    ring(ctx, x + w * 0.62, y + h / 2, Math.min(iw, ih) * 0.22, '#e6c36a', 1.5);
    bar(ix + 2, iy + ih * 0.3, iw * 0.28, 2, '#c9a15a');
    bar(ix + 2, iy + ih * 0.55, iw * 0.28, 2, '#7ee7ff');
  } else if (id === 'doors') {
    wash('rgba(36, 42, 32, 0.72)');
    bar(x + w / 2 - 2, iy, 4, ih, '#d7e2c8');
    bar(ix, iy, iw, 2, '#e6c36a');
  } else if (id === 'sensors') {
    wash('rgba(12, 48, 64, 0.78)');
    ring(ctx, ix + 6, iy + ih - 4, Math.min(iw, ih) * 0.45, '#7ee7ff', 1.2);
    bar(ix + iw * 0.55, iy + 3, 2, ih * 0.4, '#d8fbff');
  } else if (id === 'backup_battery') {
    wash('rgba(48, 36, 12, 0.48)');
    bar(ix + iw * 0.3, iy + 3, iw * 0.18, ih - 6, '#e6c36a');
    bar(ix + iw * 0.54, iy + 3, iw * 0.18, ih - 6, '#ffb15a');
    bar(ix + iw * 0.38, iy + 1, iw * 0.26, 2, '#fff1c4');
  } else {
    wash('rgba(12, 22, 32, 0.28)');
    bar(ix + 3, iy + 3, 2, 2, '#6a8494');
    bar(ix + iw - 5, iy + ih - 5, 2, 2, '#6a8494');
  }
  ctx.restore();
}

export function paintHifiChrome(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  edge: string,
): void {
  const c = ctx as PaintCtx;
  if (typeof c.createLinearGradient === 'function') {
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#1c3a52');
    g.addColorStop(1, fill);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = fill;
  }
  ctx.fillRect(x, y, w, h);
  if (typeof c.strokeRect === 'function') {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1;
    c.strokeRect(x + 0.5, y + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));
    if (h >= 16 && w >= 28) {
      ctx.strokeStyle = 'rgba(126, 231, 255, 0.35)';
      c.strokeRect(x + 2.5, y + 2.5, Math.max(0, w - 5), Math.max(0, h - 5));
    }
  }
}
