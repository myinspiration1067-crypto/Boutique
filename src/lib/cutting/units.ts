export type Unit = "cm" | "in";

export const CM_PER_INCH = 2.54;

export function toCm(value: number, unit: Unit): number {
  return unit === "in" ? value * CM_PER_INCH : value;
}

export function fromCm(cm: number, unit: Unit): number {
  return unit === "in" ? cm / CM_PER_INCH : cm;
}

export function formatLength(cm: number, unit: Unit): string {
  const v = fromCm(cm, unit);
  return unit === "in" ? `${round(v, 0.25)}"` : `${round(v, 0.5)} cm`;
}

/** Fabric to buy: metres rounded UP to 0.1 m, or yards rounded UP to 1/4 yd. */
export function formatBuy(cm: number, unit: Unit): string {
  if (unit === "in") {
    const yards = Math.ceil((cm / CM_PER_INCH / 36) * 4 - 1e-9) / 4;
    return `${yards} yd`;
  }
  const metres = Math.ceil(cm / 10 - 1e-9) / 10;
  return `${metres.toFixed(1)} m`;
}

function round(v: number, step: number): number {
  return Math.round(v / step) * step;
}
