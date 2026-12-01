import type {
  Fabric,
  FabricLayout,
  PackError,
  PackOptions,
  PackResult,
  Piece,
  Placement,
} from "./types";

/** One rectangle to place: a single copy of a piece. */
interface Item {
  piece: Piece;
  copy: number;
}

/** Skyline segment: from x to x + w the fabric is filled up to y. */
interface Segment {
  x: number;
  w: number;
  y: number;
}

const EPS = 1e-9;

/** Orderings to try. Each returns a sort key; larger goes first. */
const ORDERINGS: Array<(p: Piece) => number[]> = [
  (p) => [p.along, p.across],
  (p) => [p.across, p.along],
  (p) => [p.across * p.along, p.along],
  (p) => [p.across + p.along, p.along],
];

/**
 * Place rectangles on a strip of width `width` with skyline bottom-left:
 * each rectangle goes to the lowest position where it fits, leftmost on ties.
 * Returns null if any rectangle is wider than the strip.
 */
function skylinePlace(
  items: Array<{ item: Item; w: number; h: number; rotated: boolean }>,
  width: number,
  gap: number,
): Placement[] | null {
  let sky: Segment[] = [{ x: 0, w: width, y: 0 }];
  const out: Placement[] = [];

  for (const { item, w, h, rotated } of items) {
    // The gap is added to the footprint so neighbours stay apart; it may overhang the right edge.
    const fw = w + gap;
    const fh = h + gap;
    if (w > width + EPS) return null;

    let best: { x: number; y: number } | null = null;
    for (const seg of sky) {
      const x = seg.x;
      if (x + w > width + EPS) continue;
      // The rectangle rests on the highest segment it spans.
      let y = 0;
      for (const s of sky) {
        if (s.x < x + fw - EPS && s.x + s.w > x + EPS) y = Math.max(y, s.y);
      }
      if (!best || y < best.y - EPS || (Math.abs(y - best.y) < EPS && x < best.x)) {
        best = { x, y };
      }
    }
    if (!best) return null;

    out.push({
      pieceId: item.piece.id,
      name: item.piece.name,
      copy: item.copy,
      x: best.x,
      y: best.y,
      w,
      h,
      rotated,
    });
    sky = raise(sky, best.x, Math.min(fw, width - best.x), best.y + fh);
  }
  return out;
}

/** Set the skyline to height y over [x, x + w], merging equal neighbours. */
function raise(sky: Segment[], x: number, w: number, y: number): Segment[] {
  const end = x + w;
  const next: Segment[] = [];
  for (const s of sky) {
    const sEnd = s.x + s.w;
    if (sEnd <= x + EPS || s.x >= end - EPS) {
      next.push(s);
      continue;
    }
    if (s.x < x - EPS) next.push({ x: s.x, w: x - s.x, y: s.y });
    if (sEnd > end + EPS) next.push({ x: end, w: sEnd - end, y: s.y });
  }
  next.push({ x, w, y });
  next.sort((a, b) => a.x - b.x);
  const merged: Segment[] = [];
  for (const s of next) {
    const last = merged[merged.length - 1];
    if (last && Math.abs(last.y - s.y) < EPS && Math.abs(last.x + last.w - s.x) < EPS) {
      last.w += s.w;
    } else {
      merged.push({ ...s });
    }
  }
  return merged;
}

function compareKeys(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (b[i] ?? 0) - (a[i] ?? 0);
    if (Math.abs(d) > EPS) return d;
  }
  return 0;
}

function lengthOf(ps: Placement[]): number {
  return ps.reduce((m, p) => Math.max(m, p.y + p.h), 0);
}

/** Pack the pieces for one fabric, trying every ordering and every allowed rotation combination. */
export function packFabric(
  fabric: Fabric,
  pieces: Piece[],
  opts: PackOptions,
): { layout: FabricLayout | null; errors: PackError[] } {
  const usableWidth = fabric.width - 2 * opts.selvedge;
  const errors: PackError[] = [];

  for (const p of pieces) {
    const fitsUpright = p.across <= usableWidth + EPS;
    const fitsTurned = !!p.crossGrainOk && p.along <= usableWidth + EPS;
    if (!fitsUpright && !fitsTurned) {
      errors.push({
        pieceId: p.id,
        message: `${p.name} (${round1(p.across)} cm across) is wider than the usable fabric width (${round1(usableWidth)} cm).`,
      });
    }
  }
  if (errors.length) return { layout: null, errors };

  const items: Item[] = pieces.flatMap((piece) =>
    Array.from({ length: piece.count }, (_, i) => ({ piece, copy: i + 1 })),
  );
  const flexible = items.filter((it) => it.piece.crossGrainOk);
  // Cap the rotation search so it stays fast (2^10 = 1024 combinations per ordering).
  const combos = 1 << Math.min(flexible.length, 10);

  let best: Placement[] | null = null;
  for (const order of ORDERINGS) {
    for (let mask = 0; mask < combos; mask++) {
      const turned = new Set(flexible.filter((_, i) => (mask >> i) & 1));
      const sized = items.map((item) => {
        const rotated = turned.has(item);
        const w = rotated ? item.piece.along : item.piece.across;
        const h = rotated ? item.piece.across : item.piece.along;
        return { item, w, h, rotated };
      });
      sized.sort((a, b) =>
        compareKeys(order({ ...a.item.piece, across: a.w, along: a.h }), order({ ...b.item.piece, across: b.w, along: b.h })),
      );
      const placed = skylinePlace(sized, usableWidth, opts.gap);
      if (placed && (!best || lengthOf(placed) < lengthOf(best) - EPS)) best = placed;
    }
  }
  if (!best) return { layout: null, errors: [{ pieceId: "", message: "No layout found." }] };

  const lengthUsed = lengthOf(best);
  const area = best.reduce((s, p) => s + p.w * p.h, 0);
  const waste = lengthUsed > 0 ? 1 - area / (usableWidth * lengthUsed) : 0;
  return {
    layout: {
      fabric,
      usableWidth,
      placements: best,
      lengthUsed,
      waste,
      fits: fabric.length === undefined ? undefined : lengthUsed <= fabric.length + EPS,
    },
    errors: [],
  };
}

/** Pack every fabric with the pieces assigned to it. */
export function pack(fabrics: Fabric[], pieces: Piece[], opts: PackOptions): PackResult {
  const layouts: FabricLayout[] = [];
  const errors: PackError[] = [];
  for (const fabric of fabrics) {
    const mine = pieces.filter((p) => p.fabricId === fabric.id);
    if (!mine.length) continue;
    const r = packFabric(fabric, mine, opts);
    if (r.layout) layouts.push(r.layout);
    errors.push(...r.errors);
  }
  const known = new Set(fabrics.map((f) => f.id));
  for (const p of pieces) {
    if (!known.has(p.fabricId)) errors.push({ pieceId: p.id, message: `${p.name} has no fabric assigned.` });
  }
  return { layouts, errors };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
