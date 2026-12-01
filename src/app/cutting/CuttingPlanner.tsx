"use client";

import { useState } from "react";
import { FabricLayoutSvg } from "@/components/FabricLayoutSvg";
import {
  batikFabrics,
  KURUNG_MEASUREMENT_LABELS,
  kurungPieces,
  M_SIZE,
  plainFabric,
  TOP,
  type KurungMeasurements,
} from "@/lib/cutting/kurung";
import { pack } from "@/lib/cutting/pack";
import { formatBuy, formatLength, fromCm, toCm, type Unit } from "@/lib/cutting/units";

type FabricMode = "batik" | "plain";
type Field = keyof KurungMeasurements;
const FIELDS = Object.keys(M_SIZE) as Field[];

function toDisplay(cm: number, unit: Unit): string {
  const v = fromCm(cm, unit);
  return String(Math.round(v * 4) / 4);
}

function computePlan(
  values: Record<Field, string>,
  unit: Unit,
  mode: FabricMode,
  widthStr: string,
  selvedgeStr: string,
) {
  const m = {} as KurungMeasurements;
  for (const f of FIELDS) {
    const n = parseFloat(values[f]);
    if (!Number.isFinite(n) || n <= 0) return { invalid: KURUNG_MEASUREMENT_LABELS[f] };
    m[f] = toCm(n, unit);
  }
  const width = toCm(parseFloat(widthStr), unit);
  const selvedge = toCm(parseFloat(selvedgeStr) || 0, unit);
  if (!Number.isFinite(width) || width <= 2 * selvedge) return { invalid: "Fabric width" };

  const fabrics = mode === "batik" ? batikFabrics(width) : plainFabric(width);
  const cut = kurungPieces(m, mode === "plain" ? { skirtFabricId: TOP } : {});
  const packed = pack(fabrics, cut.pieces, { selvedge, gap: 0 });
  const totalUsed = packed.layouts.reduce((s, l) => s + l.lengthUsed, 0);
  return { cut, packed, selvedge, totalUsed };
}

export function CuttingPlanner() {
  const [unit, setUnit] = useState<Unit>("cm");
  const [values, setValues] = useState<Record<Field, string>>(
    () => Object.fromEntries(FIELDS.map((f) => [f, toDisplay(M_SIZE[f], "cm")])) as Record<Field, string>,
  );
  const [mode, setMode] = useState<FabricMode>("batik");
  const [widthStr, setWidthStr] = useState("114");
  const [selvedgeStr, setSelvedgeStr] = useState("1");

  function switchUnit(next: Unit) {
    if (next === unit) return;
    const conv = (s: string) => {
      const n = parseFloat(s);
      return Number.isFinite(n) ? toDisplay(toCm(n, unit), next) : s;
    };
    setValues((v) => Object.fromEntries(FIELDS.map((f) => [f, conv(v[f])])) as Record<Field, string>);
    setWidthStr(conv(widthStr));
    setSelvedgeStr(conv(selvedgeStr));
    setUnit(next);
  }

  function resetToM() {
    setValues(Object.fromEntries(FIELDS.map((f) => [f, toDisplay(M_SIZE[f], unit)])) as Record<Field, string>);
  }

  const result = computePlan(values, unit, mode, widthStr, selvedgeStr);

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-slate-700">Units</legend>
          <div className="inline-flex rounded-lg border border-slate-300 p-0.5">
            {(["cm", "in"] as Unit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => switchUnit(u)}
                className={`rounded-md px-4 py-1.5 text-sm ${unit === u ? "bg-slate-900 text-white" : "text-slate-700"}`}
              >
                {u === "cm" ? "cm" : "inches"}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <div className="flex items-baseline justify-between">
            <legend className="text-sm font-semibold text-slate-700">Measurements ({unit === "cm" ? "cm" : "in"})</legend>
            <button type="button" onClick={resetToM} className="text-xs text-slate-500 underline">
              Reset to M size
            </button>
          </div>
          {FIELDS.map((f) => (
            <label key={f} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-700">{KURUNG_MEASUREMENT_LABELS[f]}</span>
              <input
                inputMode="decimal"
                value={values[f]}
                onChange={(e) => setValues((v) => ({ ...v, [f]: e.target.value }))}
                className="w-24 rounded-md border border-slate-300 px-2 py-1.5 text-right tabular-nums"
              />
            </label>
          ))}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-700">Fabric</legend>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as FabricMode)}
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="batik">Batik 4 m (2 m baju + 2 m kain)</option>
            <option value="plain">Plain fabric, bought by the metre</option>
          </select>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-700">Width ({unit})</span>
            <input
              inputMode="decimal"
              value={widthStr}
              onChange={(e) => setWidthStr(e.target.value)}
              className="w-24 rounded-md border border-slate-300 px-2 py-1.5 text-right tabular-nums"
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-700">Selvedge, each side ({unit})</span>
            <input
              inputMode="decimal"
              value={selvedgeStr}
              onChange={(e) => setSelvedgeStr(e.target.value)}
              className="w-24 rounded-md border border-slate-300 px-2 py-1.5 text-right tabular-nums"
            />
          </label>
        </fieldset>
      </form>

      <section className="min-w-0 space-y-6">
        {"invalid" in result ? (
          <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">Check “{result.invalid}”: it needs a number above zero.</p>
        ) : (
          <>
            {result.cut.isEstimate && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">Estimate</p>
                <ul className="mt-1 list-disc pl-5">
                  {result.cut.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
            {result.packed.errors.length > 0 && (
              <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900">
                {result.packed.errors.map((e) => (
                  <p key={e.pieceId + e.message}>{e.message}</p>
                ))}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label={mode === "batik" ? "Fabric needed" : "Fabric to buy"} value={formatBuy(result.totalUsed, unit)} />
              {mode === "batik" ? (
                <Stat
                  label="Left over from a 4 m batik"
                  value={formatLength(Math.max(0, 400 - result.totalUsed), unit)}
                />
              ) : (
                <Stat label="Length used" value={formatLength(result.totalUsed, unit)} />
              )}
              <Stat
                label="Waste in the cut area"
                value={`${Math.round(
                  (1 -
                    result.packed.layouts.reduce((s, l) => s + (1 - l.waste) * l.usableWidth * l.lengthUsed, 0) /
                      Math.max(1, result.packed.layouts.reduce((s, l) => s + l.usableWidth * l.lengthUsed, 0))) *
                    100,
                )}%`}
              />
            </div>

            {result.packed.layouts.map((l) => (
              <figure key={l.fabric.id} className="space-y-2">
                <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span className="font-semibold text-slate-800">{l.fabric.name}</span>
                  <span className={l.fits === false ? "font-semibold text-red-700" : "text-slate-600"}>
                    Uses {formatLength(l.lengthUsed, unit)}
                    {l.fabric.length !== undefined &&
                      (l.fits ? ` of ${formatLength(l.fabric.length, unit)}` : ` — short by ${formatLength(l.lengthUsed - l.fabric.length, unit)}`)}
                    {" · "}waste {Math.round(l.waste * 100)}%
                  </span>
                </figcaption>
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-2">
                  <FabricLayoutSvg layout={l} selvedge={result.selvedge} unit={unit} />
                </div>
              </figure>
            ))}

            <table className="w-full text-sm">
              <caption className="mb-2 text-left font-semibold text-slate-800">Cut list (seam allowance included)</caption>
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-1.5 font-medium">Piece</th>
                  <th className="py-1.5 text-right font-medium">Qty</th>
                  <th className="py-1.5 text-right font-medium">Across width</th>
                  <th className="py-1.5 text-right font-medium">Along grain</th>
                </tr>
              </thead>
              <tbody>
                {result.cut.pieces.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="py-1.5">{p.name}</td>
                    <td className="py-1.5 text-right tabular-nums">{p.count}</td>
                    <td className="py-1.5 text-right tabular-nums">{formatLength(p.across, unit)}</td>
                    <td className="py-1.5 text-right tabular-nums">{formatLength(p.along, unit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}
