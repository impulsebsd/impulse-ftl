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
  panel(ctx, x, y, w, h, '#102033', '#e6c36a');
  const cx = x + w / 2;
  const cy = y + h * (portrait ? 0.42 : 0.38);
  disc(ctx, cx, cy, Math.min(w, h) * (portrait ? 0.28 : 0.22), color);
  disc(ctx, cx, cy + h * 0.28, Math.min(w, h) * 0.18, '#16324a');
  ring(ctx, cx, cy, Math.min(w, h) * 0.34, frame % 2 === 0 ? '#e6c36a' : '#7ee7ff', 1);
}

function paintTile(ctx: PaintCtx, x: number, y: number, w: number, h: number): void {
  panel(ctx, x, y, w, h, '#142838', '#2f6d86');
  ring(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.22, '#e6c36a', 1);
  ctx.fillStyle = '#7ee7ff';
  ctx.fillRect(x + 2, y + 2, 2, 2);
  ctx.fillRect(x + w - 4, y + 2, 2, 2);
  ctx.fillRect(x + 2, y + h - 4, 2, 2);
  ctx.fillRect(x + w - 4, y + h - 4, 2, 2);
}

function paintIcon(ctx: PaintCtx, x: number, y: number, w: number, h: number, frame: number): void {
  panel(ctx, x, y, w, h, '#0e2436', '#7ee7ff');
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) * 0.28;
  if (frame % 5 === 0) disc(ctx, cx, cy, r, '#7ee7ff');
  else if (frame % 5 === 1) ring(ctx, cx, cy, r, '#e6c36a', 1.5);
  else if (frame % 5 === 2) {
    ctx.fillStyle = '#e6c36a';
    ctx.fillRect(cx - 1, cy - r, 2, r * 2);
    ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  } else if (frame % 5 === 3) {
    ctx.fillStyle = '#ff8a70';
    ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  } else disc(ctx, cx, cy, r * 0.6, '#c9a6ff');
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

function paintBackdrop(ctx: PaintCtx, x: number, y: number, w: number, h: number, key: string): void {
  if (typeof ctx.createLinearGradient === 'function') {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    if (key.includes('citadel')) {
      g.addColorStop(0, '#2a140e');
      g.addColorStop(1, '#12080c');
    } else if (key.includes('nebula')) {
      g.addColorStop(0, '#1a1030');
      g.addColorStop(1, '#070914');
    } else {
      g.addColorStop(0, '#12304a');
      g.addColorStop(1, '#070b12');
    }
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = '#0b1522';
  }
  ctx.fillRect(x, y, w, h);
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
  if (key.startsWith('hull_')) return true;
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
  if (key.startsWith('bg_')) paintBackdrop(ctx, x, y, w, h, key);
  else if (key.startsWith('crew_') || key.startsWith('portrait_')) paintCrew(ctx, key, x, y, w, h, frame);
  else if (key.startsWith('tile_') || key.startsWith('room_') || key.startsWith('console_')) paintTile(ctx, x, y, w, h);
  else if (key.startsWith('icons_') || key.includes('icon')) paintIcon(ctx, x, y, w, h, frame);
  else if (key.startsWith('wpn_')) paintWeapon(ctx, key, x, y, w, h);
  else if (key.startsWith('proj_')) paintProjectile(ctx, key, x, y, w, h);
  else if (key.includes('door')) paintDoor(ctx, x, y, w, h);
  else if (key.includes('drone')) paintDrone(ctx, x, y, w, h);
  else if (key.startsWith('vfx_')) paintVfx(ctx, x, y, w, h, key);
  else paintTile(ctx, x, y, w, h);
}

export function drawHifiLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
): boolean {
  const c = ctx as PaintCtx;
  if (typeof c.fillText !== 'function') return false;
  ctx.save();
  ctx.font = '600 9px "Segoe UI", "Helvetica Neue", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  c.fillText(text.toUpperCase(), Math.round(x), Math.round(y) - 2);
  ctx.restore();
  return true;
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
    ctx.strokeStyle = '#7ee7ff';
    c.strokeRect(x + 2.5, y + 2.5, Math.max(0, w - 5), Math.max(0, h - 5));
  }
}
