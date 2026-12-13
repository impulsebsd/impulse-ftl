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

/** Quiet corner ornament. The playfield itself stays a painted vista. */
export function drawSacredField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  accent: string,
): void {
  if (!canTrace(ctx)) return;
  ctx.save();
  ctx.globalAlpha = 0.22;
  drawGoldenSpiral(ctx, width * 0.08, height * 0.86, 3.2, accent, 1, timeSec * 0.05);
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

  const paintBody = (): void => {
    ctx.beginPath!();
    ctx.ellipse!(len * 0.06, 0, len, rad, 0, 0, Math.PI * 2);
    ctx.moveTo!(len * 0.55, -rad * 0.22);
    ctx.lineTo!(len + 28, 0);
    ctx.lineTo!(len * 0.55, rad * 0.22);
    ctx.closePath!();
  };
  paintBody();
  if (typeof ctx.clip === 'function') ctx.clip();

  const gradCtx = ctx as CanvasRenderingContext2D & {
    createLinearGradient?: (x0: number, y0: number, x1: number, y1: number) => CanvasGradient;
  };
  if (typeof gradCtx.createLinearGradient === 'function') {
    const g = gradCtx.createLinearGradient(0, -rad, 0, rad);
    if (player) {
      g.addColorStop(0, '#8fd4ee');
      g.addColorStop(0.18, '#2f6280');
      g.addColorStop(0.55, '#163044');
      g.addColorStop(1, '#070f18');
    } else {
      g.addColorStop(0, '#f0a090');
      g.addColorStop(0.2, '#7a3030');
      g.addColorStop(0.55, '#3a1418');
      g.addColorStop(1, '#14080c');
    }
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = fill;
  }
  ctx.fillRect(-len - 8, -rad - 8, len * 2 + 48, rad * 2 + 16);

  ctx.strokeStyle = inlay;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath!();
    ctx.moveTo!(-len * 0.72, i * rad * 0.38);
    ctx.lineTo!(len * 0.42, i * rad * 0.28);
    ctx.stroke!();
  }
  ctx.globalAlpha = 0.22;
  const rose = Math.max(7, rad * 0.16);
  for (let i = 0; i < 6; i += 1) {
    const a0 = timeSec * (player ? 0.25 : -0.2) + (i * Math.PI) / 3;
    ctx.beginPath!();
    ctx.arc!(len * 0.02, 0, rose, a0, a0 + 0.55);
    ctx.stroke!();
  }
  if (typeof ctx.ellipse === 'function') {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = player ? 'rgba(220, 248, 255, 0.55)' : 'rgba(255, 220, 200, 0.4)';
    ctx.beginPath!();
    ctx.ellipse!(len * 0.15, -rad * 0.62, len * 0.42, rad * 0.16, 0, 0, Math.PI * 2);
    ctx.fill!();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(facing, 1);
  const glow = ctx as CanvasRenderingContext2D & { shadowBlur?: number; shadowColor?: string };
  glow.shadowColor = edge;
  glow.shadowBlur = 16;
  ctx.beginPath!();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2.25;
  ctx.ellipse!(len * 0.06, 0, len, rad, 0, 0, Math.PI * 2);
  ctx.stroke!();
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1;
  ctx.beginPath!();
  ctx.ellipse!(len * 0.06, -rad * 0.15, len * 0.86, rad * 0.62, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke!();
  const nacelle = (ny: number): void => {
    glow.shadowBlur = 18;
    ctx.globalAlpha = 1;
    ctx.fillStyle = player ? '#163044' : '#3a1418';
    ctx.beginPath!();
    ctx.ellipse!(-len * 0.78, ny, 16, 6.5, 0, 0, Math.PI * 2);
    ctx.fill!();
    glow.shadowBlur = 22;
    ctx.fillStyle = player ? '#d8fbff' : '#ffd0b0';
    ctx.beginPath!();
    ctx.ellipse!(-len * 0.98, ny, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fill!();
    ctx.fillStyle = '#fffef8';
    ctx.beginPath!();
    ctx.ellipse!(-len * 1.02, ny, 3, 1.6, 0, 0, Math.PI * 2);
    ctx.fill!();
  };
  nacelle(-rad * 0.42);
  nacelle(rad * 0.42);
  glow.shadowBlur = 0;
  ctx.restore();
}

/** Shield as one luminous lattice clipped to the bubble, plus a bright rim. */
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
  if (!canTrace(ctx) || bubbles <= 0 || typeof ctx.ellipse !== 'function' || typeof ctx.fill !== 'function') return;
  ctx.save();
  const glow = ctx as CanvasRenderingContext2D & {
    shadowBlur?: number;
    shadowColor?: string;
    createRadialGradient?: (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => CanvasGradient;
    clip?: () => void;
  };
  ctx.beginPath!();
  ctx.ellipse!(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (typeof glow.createRadialGradient === 'function') {
    const g = glow.createRadialGradient(cx, cy, rx * 0.15, cx, cy, rx);
    g.addColorStop(0, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.55, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = g;
  } else {
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = color;
  }
  ctx.fill!();
  if (typeof glow.clip === 'function' && typeof ctx.moveTo === 'function' && typeof ctx.lineTo === 'function') {
    ctx.save();
    ctx.beginPath!();
    ctx.ellipse!(cx, cy, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
    glow.clip();
    ctx.translate(cx, cy);
    ctx.rotate(timeSec * 0.08);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 1;
    const step = Math.max(22, rx / 3.4);
    const reach = rx * 1.35;
    for (const ang of [0, Math.PI / 3, (Math.PI * 2) / 3]) {
      ctx.save();
      ctx.rotate(ang);
      for (let i = -3; i <= 3; i += 1) {
        ctx.beginPath!();
        ctx.moveTo!(-reach, i * step);
        ctx.lineTo!(reach, i * step);
        ctx.stroke!();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  glow.shadowColor = color;
  glow.shadowBlur = 14;
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath!();
  ctx.ellipse!(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke!();
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1;
  for (let layer = 1; layer < bubbles; layer += 1) {
    ctx.beginPath!();
    ctx.ellipse!(cx, cy, Math.max(8, rx - layer * 8), Math.max(6, ry - layer * 6), 0, 0, Math.PI * 2);
    ctx.stroke!();
  }
  glow.shadowBlur = 0;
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
  ctx.save();
  const glow = ctx as CanvasRenderingContext2D & { shadowBlur?: number; shadowColor?: string };
  glow.shadowColor = color;
  glow.shadowBlur = 6;
  ctx.fillStyle = color;
  ctx.beginPath!();
  ctx.arc!(x, y, Math.max(2, radius * (0.42 + Math.sin(timeSec * 8) * 0.04)), 0, Math.PI * 2);
  ctx.fill!();
  glow.shadowBlur = 0;
  ctx.restore();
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
  ctx.globalAlpha = Math.max(0.2, 1 - radius / 40);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath!();
  ctx.arc!(x, y, Math.max(3, radius * 0.55), 0, Math.PI * 2);
  ctx.stroke!();
  ctx.beginPath!();
  ctx.arc!(x, y, Math.max(5, radius), timeSec, timeSec + Math.PI * 1.2);
  ctx.stroke!();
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
