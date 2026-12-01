import { describe, expect, it } from "vitest";
import { pack } from "./pack";
import { batikFabrics, kurungPieces, M_SIZE, plainFabric, SKIRT, TOP } from "./kurung";
import type { Placement } from "./types";
import { formatBuy } from "./units";

const opts = { selvedge: 1, gap: 0 };

function overlaps(a: Placement, b: Placement): boolean {
  return a.x < b.x + b.w - 1e-9 && b.x < a.x + a.w - 1e-9 && a.y < b.y + b.h - 1e-9 && b.y < a.y + a.h - 1e-9;
}

describe("kurung pieces", () => {
  it("reproduces the M-size table (Che Ya et al. 2023, Table 1)", () => {
    const { pieces } = kurungPieces(M_SIZE);
    const by = Object.fromEntries(pieces.map((p) => [p.id, p]));
    expect([by["body-front"].across, by["body-front"].along]).toEqual([63.5, 94]);
    expect([by["body-back"].across, by["body-back"].along]).toEqual([63.5, 94]);
    expect([by.sleeve.across, by.sleeve.along, by.sleeve.count]).toEqual([41, 60.5, 2]);
    expect([by["neck-facing"].across, by["neck-facing"].along]).toEqual([28, 33]);
    expect([by.kain.across, by.kain.along]).toEqual([107, 169]);
  });

  it("is flagged as an estimate until the tailor's rules are in", () => {
    expect(kurungPieces(M_SIZE).isEstimate).toBe(true);
  });

  it("grows with the customer", () => {
    const m = kurungPieces(M_SIZE).pieces.find((p) => p.id === "body-front")!;
    const xl = kurungPieces({ ...M_SIZE, bust: 110 }).pieces.find((p) => p.id === "body-front")!;
    expect(xl.across).toBeGreaterThan(m.across);
  });
});

describe("packing", () => {
  it("fits M size into a standard 4 m batik (2 m top + 2 m kain)", () => {
    const { layouts, errors } = pack(batikFabrics(), kurungPieces(M_SIZE).pieces, opts);
    expect(errors).toEqual([]);
    expect(layouts).toHaveLength(2);
    for (const l of layouts) expect(l.fits).toBe(true);
  });

  it("never overlaps and stays inside the usable width", () => {
    for (const bust of [80, 96, 120]) {
      const { layouts } = pack(plainFabric(150), kurungPieces({ ...M_SIZE, bust }).pieces, opts);
      for (const l of layouts) {
        for (const p of l.placements) {
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x + p.w).toBeLessThanOrEqual(l.usableWidth + 1e-9);
        }
        for (let i = 0; i < l.placements.length; i++)
          for (let j = i + 1; j < l.placements.length; j++)
            expect(overlaps(l.placements[i], l.placements[j])).toBe(false);
      }
    }
  });

  it("keeps every piece on grain unless it is allowed to turn", () => {
    const { pieces } = kurungPieces(M_SIZE);
    const { layouts } = pack(batikFabrics(), pieces, opts);
    for (const l of layouts)
      for (const p of l.placements) {
        const piece = pieces.find((x) => x.id === p.pieceId)!;
        expect(p.rotated).toBe(false);
        expect([p.w, p.h]).toEqual([piece.across, piece.along]);
      }
  });

  it("places every copy of every piece", () => {
    const { pieces } = kurungPieces(M_SIZE);
    const { layouts } = pack(batikFabrics(), pieces, opts);
    const placed = layouts.reduce((n, l) => n + l.placements.length, 0);
    expect(placed).toBe(pieces.reduce((n, p) => n + p.count, 0));
  });

  it("reports a piece wider than the fabric instead of drawing a broken layout", () => {
    const { layouts, errors } = pack(
      [{ id: TOP, name: "Narrow", width: 90 }, { id: SKIRT, name: "Narrow", width: 90 }],
      kurungPieces(M_SIZE).pieces,
      opts,
    );
    expect(errors.some((e) => e.pieceId === "kain")).toBe(true);
    expect(layouts.find((l) => l.fabric.id === SKIRT)).toBeUndefined();
  });

  it("uses a turn when a piece is allowed one and it helps", () => {
    const pieces = [{ id: "a", name: "A", across: 100, along: 20, count: 1, fabricId: TOP, crossGrainOk: true }];
    const { layouts } = pack([{ id: TOP, name: "F", width: 60 }], pieces, { selvedge: 0, gap: 0 });
    expect(layouts[0].placements[0].rotated).toBe(true);
    expect(layouts[0].lengthUsed).toBe(100);
  });

  it("computes waste against the used rectangle", () => {
    const pieces = [{ id: "a", name: "A", across: 50, along: 100, count: 1, fabricId: TOP }];
    const { layouts } = pack([{ id: TOP, name: "F", width: 100 }], pieces, { selvedge: 0, gap: 0 });
    expect(layouts[0].lengthUsed).toBe(100);
    expect(layouts[0].waste).toBeCloseTo(0.5);
  });
});

describe("units", () => {
  it("rounds fabric to buy up, never down", () => {
    expect(formatBuy(188, "cm")).toBe("1.9 m");
    expect(formatBuy(181, "cm")).toBe("1.9 m");
    expect(formatBuy(180, "cm")).toBe("1.8 m");
    expect(formatBuy(91.44, "in")).toBe("1 yd");
    expect(formatBuy(92, "in")).toBe("1.25 yd");
  });
});
