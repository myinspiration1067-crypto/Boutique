import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-16">
      <h1 className="text-4xl font-semibold text-slate-900">Ukur</h1>
      <p className="mt-3 max-w-xl text-lg text-slate-600">
        A tailor&apos;s assistant for baju kurung: customer measurements, orders, invoices and a cutting plan that
        shows exactly how much fabric to buy.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/cutting" className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white">
          Try the cutting plan
        </Link>
      </div>
      <p className="mt-12 text-sm text-slate-500">Customers, orders and invoices are being built this week.</p>
    </main>
  );
}
