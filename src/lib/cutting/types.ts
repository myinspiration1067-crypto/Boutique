// All lengths are in centimetres. Units are converted only at the UI edge.

/** A piece to cut. `across` runs along the fabric width, `along` runs parallel to the selvedge (the grain). */
export interface Piece {
  id: string;
  name: string;
  across: number;
  along: number;
  /** How many identical copies to cut. */
  count: number;
  /** Which fabric this piece is cut from. */
  fabricId: string;
  /** If true the piece may also be turned 90° (cross-grain). Default: false. */
  crossGrainOk?: boolean;
}

export interface Fabric {
  id: string;
  name: string;
  /** Full width including selvedges. */
  width: number;
  /** Available length, if the fabric is a fixed piece (e.g. half of a 4 m batik). */
  length?: number;
}

export interface PackOptions {
  /** cm lost at EACH selvedge edge. */
  selvedge: number;
  /** Gap between pieces, cm. Seam allowance is already inside each piece. */
  gap: number;
}

export interface Placement {
  pieceId: string;
  name: string;
  /** Copy number, 1-based. */
  copy: number;
  /** Position measured from the inner selvedge edge (x) and the cut start (y). */
  x: number;
  y: number;
  /** Footprint on the fabric: w across, h along. */
  w: number;
  h: number;
  rotated: boolean;
}

export interface FabricLayout {
  fabric: Fabric;
  usableWidth: number;
  placements: Placement[];
  /** Length of fabric the layout uses, cm. */
  lengthUsed: number;
  /** Fraction of the used rectangle (usableWidth × lengthUsed) not covered by pieces. */
  waste: number;
  /** Only when the fabric has a fixed length: does the layout fit? */
  fits?: boolean;
}

export interface PackError {
  pieceId: string;
  message: string;
}

export interface PackResult {
  layouts: FabricLayout[];
  errors: PackError[];
}
