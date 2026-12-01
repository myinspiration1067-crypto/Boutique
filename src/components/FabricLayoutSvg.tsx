import type { FabricLayout } from "@/lib/cutting/types";
import { formatLength, type Unit } from "@/lib/cutting/units";

const PALETTE = ["#fde68a", "#bfdbfe", "#bbf7d0", "#fbcfe8", "#ddd6fe", "#fed7aa", "#a5f3fc"];

/**
 * Draws one fabric to scale. The fabric's length runs left → right (the grain),
 * its width runs top → bottom with the selvedge bands shaded.
 */
export function FabricLayoutSvg({
  layout,
  selvedge,
  unit,
}: {
  layout: FabricLayout;
  selvedge: number;
  unit: Unit;
}) {
  const { fabric, placements, usableWidth } = layout;
  const length = Math.max(fabric.length ?? 0, layout.lengthUsed) || 100;
  const width = fabric.width;
  const pad = 8;
  const colorOf = new Map<string, string>();
  for (const p of placements) {
    if (!colorOf.has(p.pieceId)) colorOf.set(p.pieceId, PALETTE[colorOf.size % PALETTE.length]);
  }

  return (
    <svg
      viewBox={`${-pad} ${-pad - 6} ${length + pad * 2} ${width + pad * 2 + 12}`}
      className="w-full h-auto"
      role="img"
      aria-label={`Cutting layout on ${fabric.name}`}
    >
      {/* fabric */}
      <rect x={0} y={0} width={length} height={width} fill="#f8fafc" stroke="#94a3b8" strokeWidth={0.4} />
      {/* selvedges */}
      <rect x={0} y={0} width={length} height={selvedge} fill="#e2e8f0" />
      <rect x={0} y={width - selvedge} width={length} height={selvedge} fill="#e2e8f0" />
      {/* unused tail beyond the layout */}
      {fabric.length !== undefined && layout.lengthUsed < fabric.length && (
        <rect
          x={layout.lengthUsed}
          y={0}
          width={fabric.length - layout.lengthUsed}
          height={width}
          fill="url(#hatch)"
          opacity={0.6}
        />
      )}
      <defs>
        <pattern id="hatch" width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={4} stroke="#cbd5e1" strokeWidth={1} />
        </pattern>
        <marker id="arrow" viewBox="0 0 6 6" refX={5} refY={3} markerWidth={4} markerHeight={4} orient="auto">
          <path d="M0,0 L6,3 L0,6 z" fill="#475569" />
        </marker>
      </defs>

      {/* pieces: placement x is across (→ svg y), y is along (→ svg x) */}
      {placements.map((p) => {
        const sx = p.y;
        const sy = selvedge + p.x;
        const sw = p.h;
        const sh = p.w;
        const fs = Math.max(2.2, Math.min(6.5, sw / 7, sh / 3.5));
        const showSize = sw > 18 && sh > 12;
        return (
          <g key={`${p.pieceId}-${p.copy}`}>
            <rect
              x={sx}
              y={sy}
              width={sw}
              height={sh}
              fill={colorOf.get(p.pieceId)}
              stroke="#334155"
              strokeWidth={0.35}
            />
            <text x={sx + sw / 2} y={sy + sh / 2 - fs * 0.3} fontSize={fs} textAnchor="middle" fill="#0f172a" fontWeight={600}>
              {p.name}
            </text>
            {showSize && (
              <text x={sx + sw / 2} y={sy + sh / 2 + fs * 0.9} fontSize={fs * 0.8} textAnchor="middle" fill="#334155">
                {formatLength(p.w, unit)} × {formatLength(p.h, unit)}
              </text>
            )}
            {/* grain arrow, parallel to the selvedge */}
            {sw > 14 && sh > 10 && (
              <line
                x1={sx + sw * 0.2}
                y1={sy + sh - 3}
                x2={sx + sw * 0.8}
                y2={sy + sh - 3}
                stroke="#475569"
                strokeWidth={0.3}
                markerEnd="url(#arrow)"
              />
            )}
          </g>
        );
      })}

      {/* end of layout */}
      <line x1={layout.lengthUsed} y1={-2} x2={layout.lengthUsed} y2={width + 2} stroke="#dc2626" strokeWidth={0.5} strokeDasharray="2 1" />

      {/* ruler every 10 cm, labelled every 50 cm */}
      {Array.from({ length: Math.floor(length / 10) + 1 }, (_, i) => i * 10).map((x) => (
        <g key={x}>
          <line x1={x} y1={width} x2={x} y2={width + (x % 50 === 0 ? 3 : 1.5)} stroke="#64748b" strokeWidth={0.25} />
          {x % 50 === 0 && (
            <text x={x} y={width + 9} fontSize={4.5} textAnchor="middle" fill="#64748b">
              {x / 100} m
            </text>
          )}
        </g>
      ))}
      <text x={0} y={-3} fontSize={4.5} fill="#64748b">
        Selvedge · usable width {formatLength(usableWidth, unit)} · grain runs →
      </text>
    </svg>
  );
}
