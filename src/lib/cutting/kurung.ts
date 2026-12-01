import type { Fabric, Piece } from "./types";

/**
 * Traditional women's baju kurung + kain, the 13-piece layout.
 *
 * Default sizes reproduce the M-size table in Che Ya, Shaari & Mansor (2023),
 * "Visual Observation of Women's Traditional Baju Kurung Pattern Grading Arrangement Layout
 * on Existing Batik Fabric", Journal of Creative Industry and Sustainable Culture, pp. 74–75.
 *
 * The paper gives finished M-size pieces, not the tailor's formulas, so other sizes are an
 * ESTIMATE: each body value is scaled by the customer's measurement ÷ the M measurement and the
 * paper's allowances are added unchanged. Replace `ESTIMATE_RULES` with the tailor's own rules.
 */

export interface KurungMeasurements {
  /** Bust circumference. */
  bust: number;
  /** Shirt length, shoulder to hem. */
  shirtLength: number;
  /** Arm circumference used for the sleeve width. */
  armCircumference: number;
  sleeveLength: number;
  /** Hip circumference, drives the kain wrap. */
  hip: number;
  /** Kain (skirt) length. */
  skirtLength: number;
}

/** Malaysian M size used in the paper (cm). Arm circumference 38 is read off its Table 1. */
export const M_SIZE: KurungMeasurements = {
  bust: 96,
  shirtLength: 89,
  armCircumference: 38,
  sleeveLength: 56,
  hip: 104,
  skirtLength: 99,
};

export const KURUNG_MEASUREMENT_LABELS: Record<keyof KurungMeasurements, string> = {
  bust: "Bust (lilit dada)",
  shirtLength: "Shirt length (labuh baju)",
  armCircumference: "Arm (lilit lengan)",
  sleeveLength: "Sleeve length (labuh lengan)",
  hip: "Hip (lilit punggung)",
  skirtLength: "Kain length (labuh kain)",
};

/** Fixed fabric ids for the standard batik split. */
export const TOP = "top";
export const SKIRT = "skirt";

/** A standard women's batik: 4 m × 45 in, cut as 2 m for the top and 2 m for the kain. */
export function batikFabrics(width = 114): Fabric[] {
  return [
    { id: TOP, name: "Baju (top half, 2 m)", width, length: 200 },
    { id: SKIRT, name: "Kain (skirt half, 2 m)", width, length: 200 },
  ];
}

/** One length of plain fabric bought by the metre: every piece on a single fabric. */
export function plainFabric(width = 114): Fabric[] {
  return [{ id: TOP, name: "Fabric", width }];
}

export interface KurungOptions {
  /** Put the kain on its own fabric (batik split) or on the same fabric as the top. */
  skirtFabricId?: string;
}

export interface KurungPieces {
  pieces: Piece[];
  /** True while the sizes come from scaling the M-size table rather than the tailor's rules. */
  isEstimate: boolean;
  warnings: string[];
}

export function kurungPieces(m: KurungMeasurements, opts: KurungOptions = {}): KurungPieces {
  const skirtFabric = opts.skirtFabricId ?? SKIRT;
  const r = ESTIMATE_RULES;
  const pieces: Piece[] = [
    { id: "body-front", name: "Body front", across: r.bodyAcross(m), along: r.bodyAlong(m), count: 1, fabricId: TOP },
    { id: "body-back", name: "Body back", across: r.bodyAcross(m), along: r.bodyAlong(m), count: 1, fabricId: TOP },
    { id: "sleeve", name: "Sleeve", across: r.sleeveAcross(m), along: r.sleeveAlong(m), count: 2, fabricId: TOP },
    { id: "kekek", name: "Kekek", across: 10.5, along: 10.5, count: 2, fabricId: TOP },
    { id: "neck-facing", name: "Neck facing", across: 28, along: 33, count: 1, fabricId: TOP },
    // The kain's length runs ACROSS the fabric width: its circumference (169 cm at M) is wider than a 45" bolt.
    { id: "kain", name: "Kain", across: r.skirtAcross(m), along: r.skirtAlong(m), count: 1, fabricId: skirtFabric },
  ];
  return {
    pieces: pieces.map((p) => ({ ...p, across: round1(p.across), along: round1(p.along) })),
    isEstimate: true,
    warnings: [
      "Pesak (4 side gussets) are not included yet: the source gives no sizes for them.",
      "Sizes are an estimate scaled from the Malaysian M size, not the tailor's own rules.",
    ],
  };
}

/** M-size table values: body part + allowance (hem). */
const ESTIMATE_RULES = {
  bodyAcross: (m: KurungMeasurements) => 54.5 * (m.bust / M_SIZE.bust) + 9,
  bodyAlong: (m: KurungMeasurements) => 89.5 * (m.shirtLength / M_SIZE.shirtLength) + 4.5,
  sleeveAcross: (m: KurungMeasurements) => 38 * (m.armCircumference / M_SIZE.armCircumference) + 3,
  sleeveAlong: (m: KurungMeasurements) => 56 * (m.sleeveLength / M_SIZE.sleeveLength) + 4.5,
  skirtAcross: (m: KurungMeasurements) => 99 * (m.skirtLength / M_SIZE.skirtLength) + 8,
  skirtAlong: (m: KurungMeasurements) => 166 * (m.hip / M_SIZE.hip) + 3,
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
