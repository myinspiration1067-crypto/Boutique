import type { Metadata } from "next";
import Link from "next/link";
import { CuttingPlanner } from "./CuttingPlanner";

export const metadata: Metadata = {
  title: "Cutting plan · Ukur",
};

export default function CuttingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/" className="text-sm text-slate-500 hover:underline">
        ← Ukur
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Cutting plan: baju kurung + kain</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">
        Enter the customer&apos;s measurements to see every piece laid out on the fabric, on grain, and how much
        fabric to buy.
      </p>
      <div className="mt-8">
        <CuttingPlanner />
      </div>
    </main>
  );
}
