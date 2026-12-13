/**
 * Live presentation switch. Unit tests leave this on `raster` so the blitter
 * contract stays intact. The browser shell turns on `hifi` before the first frame.
 */

export type PresentationMode = 'raster' | 'hifi';

let mode: PresentationMode = 'raster';
let compact = false;

export function setPresentationMode(next: PresentationMode): void {
  mode = next;
}

export function isHifiPresentation(): boolean {
  return mode === 'hifi';
}

/** Fewer strokes and no large blurs on phones. */
export function setCompactPresentation(next: boolean): void {
  compact = next;
}

export function isCompactPresentation(): boolean {
  return compact;
}
