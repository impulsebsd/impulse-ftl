/**
 * Sacred-geometry presentation layer.
 * Path drawing is skipped when the context has no arc/stroke (unit-test mocks),
 * so the simulation and pixel HUD keep working while the browser paints the lattice.
 */

import { isCompactPresentation } from '../assets/presentationMode';

type TraceCtx = CanvasRenderingContext2D & {
  beginPath?: () => void;
  arc?: (x: number, y: number, r: number, a0: number, a1: number) => void;
  ellipse?: (
    x: number,
    y: number,
    rx: number,
    ry: number,
    rotation: number,
    a0: number,
    a1: number,
  ) => void;
  moveTo?: (x: number, y: number) => void;
  lineTo?: (x: number, y: number) => void;
  closePath?: () => void;
  stroke?: () => void;
  fill?: () => void;
};

function canTrace(ctx: CanvasRenderingContext2D): ctx is TraceCtx {
  const c = ctx as TraceCtx;
  return typeof c.beginPath === 'function' && typeof c.arc === 'function' && typeof c.stroke === 'function';
}

function strokeCircle(
  ctx: TraceCtx,
  x: number,
  y: number,
  r: number,
  color: string,
  width: number,
): void {
  ctx.beginPath!();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.arc!(x, y, Math.max(1, r), 0, Math.PI * 2);
  ctx.stroke!();
}

/** Six circles around a seventh: the Seed of Life. */
export function drawSeedOfLife(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  width: number,
  rotation = 0,
): void {
  if (!canTrace(ctx)) return;
  strokeCircle(ctx, cx, cy, radius, color, width);
  for (let i = 0; i < 6; i += 1) {
    const a = rotation + (i * Math.PI) / 3;
    strokeCircle(ctx, cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, radius, color, width);
  }
}

/** Two further rings of circles: a Flower of Life. */
export function drawFlowerOfLife(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  width: number,
  rotation = 0,
): void {
  if (!canTrace(ctx)) return;
  drawSeedOfLife(ctx, cx, cy, radius, color, width, rotation);
  if (isCompactPresentation()) return;
  for (let i = 0; i < 6; i += 1) {
    const a = rotation + (i * Math.PI) / 3 + Math.PI / 6;
    const dist = radius * Math.sqrt(3);
    strokeCircle(ctx, cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, radius, color, width);
  }
}

/** Overlapping pair, the vesica piscis. */
export function drawVesica(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  width: number,
  rotation = 0,
): void {
  if (!canTrace(ctx)) return;
  const dx = Math.cos(rotation) * radius * 0.5;
  const dy = Math.sin(rotation) * radius * 0.5;
  strokeCircle(ctx, cx - dx, cy - dy, radius, color, width);
  strokeCircle(ctx, cx + dx, cy + dy, radius, color, width);
}

/** Logarithmic spiral in the golden-ratio growth constant. */
export function drawGoldenSpiral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color: string,
  width: number,
  rotation = 0,
): void {
  if (!canTrace(ctx) || typeof ctx.moveTo !== 'function' || typeof ctx.lineTo !== 'function') return;
  const growth = Math.log(1.618);
  ctx.beginPath!();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  for (let i = 0; i <= 220; i += 1) {
    const t = i / 18;
    const r = scale * Math.exp(growth * t * 0.22);
    const a = rotation + t;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke!();
}

/** Four interlocking triangles, a compact Sri Yantra echo. */
export function drawSriYantra(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  width: number,
  rotation = 0,
): void {
  if (!canTrace(ctx) || typeof ctx.moveTo !== 'function' || typeof ctx.lineTo !== 'function' || typeof ctx.closePath !== 'function') {
    return;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  const tris = [0, Math.PI, 0.42, Math.PI + 0.42];
  for (const base of tris) {
    ctx.beginPath!();
    for (let k = 0; k < 3; k += 1) {
      const a = rotation + base + (k * 2 * Math.PI) / 3 - Math.PI / 2;
      const x = cx + Math.cos(a) * size;
      const y = cy + Math.sin(a) * size * 0.86;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke!();
  }
  strokeCircle(ctx, cx, cy, size * 0.18, color, width);
}

/** Thirteen-circle fruit plus the connecting lines of Metatron's Cube. */
export function drawMetatron(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  width: number,
): void {
  if (!canTrace(ctx) || typeof ctx.moveTo !== 'function' || typeof ctx.lineTo !== 'function') return;
  const centers: { x: number; y: number }[] = [{ x: cx, y: cy }];
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    centers.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
  }
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    centers.push({ x: cx + Math.cos(a) * radius * Math.sqrt(3), y: cy + Math.sin(a) * radius * Math.sqrt(3) });
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath!();
  for (let i = 0; i < centers.length; i += 1) {
    for (let j = i + 1; j < centers.length; j += 1) {
      ctx.moveTo!(centers[i]!.x, centers[i]!.y);
      ctx.lineTo!(centers[j]!.x, centers[j]!.y);
    }
  }
  ctx.stroke!();
  for (const c of centers) strokeCircle(ctx, c.x, c.y, radius * 0.34, color, width);
}

export function drawPlatonicHint(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  width: number,
  spin: number,
): void {
  if (!canTrace(ctx) || typeof ctx.moveTo !== 'function' || typeof ctx.lineTo !== 'function' || typeof ctx.closePath !== 'function') {
    return;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath!();
  for (let i = 0; i < 6; i += 1) {
    const a = spin + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * size;
    const y = cy + Math.sin(a) * size * 0.62;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke!();
  ctx.beginPath!();
  ctx.moveTo(cx, cy - size * 0.7);
  ctx.lineTo(cx + size * 0.55, cy + size * 0.28);
  ctx.lineTo(cx - size * 0.55, cy + size * 0.28);
  ctx.closePath();
  ctx.stroke!();
}

/** Background lattice: a slow flower, a spiral, and a faint yantra. */
export function drawSacredField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  accent: string,
): void {
  if (!canTrace(ctx)) return;
  const rot = timeSec * 0.15;
  ctx.save();
  ctx.globalAlpha = 0.22;
  drawFlowerOfLife(ctx, width * 0.5, height * 0.46, Math.min(width, height) * 0.11, accent, 1, rot);
  ctx.globalAlpha = 0.35;
  drawGoldenSpiral(ctx, width * 0.18, height * 0.72, 4.2, accent, 1.25, -0.6);
  ctx.globalAlpha = 0.18;
  drawSriYantra(ctx, width * 0.82, height * 0.28, 36, accent, 1, rot * 0.5);
  ctx.restore();
}

export interface ImpulseHullSpec {
  readonly cx: number;
  readonly cy: number;
  readonly halfW: number;
  readonly halfH: number;
  readonly facing: 1 | -1;
  readonly side: 'player' | 'enemy';
  readonly boss: boolean;
  readonly timeSec: number;
}

/**
 * New hull silhouette: a vesica body, pointed bow, ringed plating, and a living engraving.
 * Drawn in place of the old bitmap armor so the deck rooms sit inside a new ship.
 */
export function drawImpulseHull(ctx: CanvasRenderingContext2D, hull: ImpulseHullSpec): void {
  if (!canTrace(ctx) || typeof ctx.fill !== 'function' || typeof ctx.ellipse !== 'function') return;
  const { cx, cy, halfW, halfH, facing, side, boss, timeSec } = hull;
  const player = side === 'player';
  const fill = player ? 'rgba(10, 22, 38, 0.92)' : boss ? 'rgba(42, 10, 16, 0.92)' : 'rgba(36, 14, 18, 0.9)';
  const edge = player ? '#7ee7ff' : '#ff7a62';
  const inlay = player ? '#e6c36a' : '#ffb15a';
  const len = halfW + (boss ? 36 : 22);
  const rad = halfH + (boss ? 18 : 12);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(facing, 1);

  ctx.beginPath!();
  ctx.fillStyle = fill;
  ctx.ellipse!(len * 0.08, 0, len, rad, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath!();
  ctx.moveTo!(len * 0.72, 0);
  ctx.lineTo!(len + 18, -rad * 0.18);
  ctx.lineTo!(len + 34, 0);
  ctx.lineTo!(len + 18, rad * 0.18);
  ctx.closePath!();
  ctx.fill();

  ctx.beginPath!();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.ellipse!(len * 0.08, 0, len, rad, 0, 0, Math.PI * 2);
  ctx.moveTo!(len * 0.72, 0);
  ctx.lineTo!(len + 34, 0);
  ctx.stroke!();

  ctx.strokeStyle = inlay;
  ctx.lineWidth = 1;
  ctx.beginPath!();
  ctx.ellipse!(len * 0.02, 0, len * 0.72, rad * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke!();

  const spin = timeSec * (player ? 0.6 : -0.45);
  ctx.globalAlpha = 0.85;
  drawSeedOfLife(ctx, len * 0.05, 0, Math.max(10, rad * 0.38), inlay, 1, spin);
  ctx.fillStyle = player ? '#bff6ff' : '#ffb08a';
  ctx.beginPath!();
  ctx.arc!(-len * 0.82, -rad * 0.42, 5, 0, Math.PI * 2);
  ctx.arc!(-len * 0.82, rad * 0.42, 5, 0, Math.PI * 2);
  ctx.fill!();
  drawVesica(ctx, -len * 0.35, 0, rad * 0.55, edge, 1, Math.PI / 2);
  if (boss) {
    drawSriYantra(ctx, len * 0.15, 0, rad * 0.7, '#ffd0a4', 1, spin);
  } else if (!player) {
    drawPlatonicHint(ctx, len * 0.2, 0, rad * 0.45, inlay, 1, spin);
  }
  ctx.restore();
}

/** Shield bubble as a rotating flower lattice inside the shield ellipse. */
export function drawGeometricShield(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  timeSec: number,
  bubbles: number,
): void {
  if (!canTrace(ctx) || bubbles <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath!();
  ctx.arc!(0, 0, rx, 0, Math.PI * 2);
  ctx.stroke!();
  drawFlowerOfLife(ctx, 0, 0, rx / 3.1, color, 1, timeSec * 0.8);
  ctx.restore();
}

/** Projectile: a tiny spinning seed. */
export function drawGeometricBolt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  timeSec: number,
  radius = 7,
): void {
  if (!canTrace(ctx)) return;
  drawSeedOfLife(ctx, x, y, radius, color, 1.25, timeSec * 4);
}

/** Impact: an expanding flower. */
export function drawGeometricBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  timeSec: number,
): void {
  if (!canTrace(ctx)) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0.15, 1 - radius / 48);
  drawFlowerOfLife(ctx, x, y, Math.max(4, radius * 0.45), color, 1.5, timeSec);
  drawSriYantra(ctx, x, y, radius * 0.7, color, 1, -timeSec * 2);
  ctx.restore();
}

/** High-resolution title word. Falls back silently on the unit-test mock. */
export function drawVectorWord(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  size: number,
  color: string,
  glow: string,
): void {
  const c = ctx as CanvasRenderingContext2D & { fillText?: (s: string, x: number, y: number) => void };
  if (typeof c.fillText !== 'function') return;
  ctx.save();
  ctx.font = `700 ${size}px "Segoe UI", "Helvetica Neue", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const glowCtx = ctx as CanvasRenderingContext2D & { shadowBlur?: number; shadowColor?: string };
  glowCtx.shadowColor = glow;
  glowCtx.shadowBlur = 18;
  ctx.fillStyle = color;
  c.fillText(text, cx, cy);
  ctx.restore();
}

/** Map node: circle, inner seed, and a vesica if it is the current beacon. */
export function drawGeometricNode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  current: boolean,
  timeSec: number,
): void {
  if (!canTrace(ctx)) return;
  strokeCircle(ctx, x, y, radius + 5, color, current ? 1.5 : 1);
  if (current) drawSeedOfLife(ctx, x, y, radius * 0.7, color, 1, timeSec);
}
