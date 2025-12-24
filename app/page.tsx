// app/page.tsx
"use client";

import { useMemo, useState } from "react";

const PRICE_PER_LITER = 106.5;

type Bill = {
  id: string;
  amount: number;
  liters: number;
  timestamp: number;
};

function formatDate(ts: number) {
  return new Date(ts).toLocaleString();
}

export default function Page() {
  const [amount, setAmount] = useState<string>("");
  const [bills, setBills] = useState<Bill[]>([
    {
      id: "seed-1",
      amount: 532,
      liters: Number((532 / PRICE_PER_LITER).toFixed(2)),
      timestamp: Date.now() - 1000 * 60 * 60 * 8,
    },
    {
      id: "seed-2",
      amount: 1200,
      liters: Number((1200 / PRICE_PER_LITER).toFixed(2)),
      timestamp: Date.now() - 1000 * 60 * 60 * 30,
    },
  ]);

  const litersPreview = useMemo(() => {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return null;
    return (n / PRICE_PER_LITER).toFixed(2);
  }, [amount]);

  const totalAmount = useMemo(() => bills.reduce((acc, b) => acc + b.amount, 0), [bills]);
  const totalLiters = useMemo(() => bills.reduce((acc, b) => acc + b.liters, 0), [bills]);

  const addBill = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return;

    const ts = Date.now();
    const liters = Number((n / PRICE_PER_LITER).toFixed(2));

    setBills((prev) => [{ id: `${ts}`, amount: n, liters, timestamp: ts }, ...prev]);
    setAmount("");
  };

  return (
    <div className="space-y-5">
      <section className="neon-card rounded-3xl p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-white/60">Today’s fuel price</div>
            <div className="mt-1 text-2xl font-semibold tracking-tight">
              ₹{PRICE_PER_LITER} <span className="text-sm text-white/50">/ L</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right">
            <div className="text-[11px] text-white/50">Totals</div>
            <div className="text-sm text-white/90">₹{totalAmount.toFixed(0)}</div>
            <div className="text-xs text-white/50">{totalLiters.toFixed(2)} L</div>
          </div>
        </div>

        <form onSubmit={addBill} className="mt-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <label className="text-xs text-white/60">Amount (₹)</label>
                <span className="text-[11px] text-white/45">
                  {litersPreview ? `≈ ${litersPreview} L` : "Enter amount"}
                </span>
              </div>

              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 500"
                className="mt-2 w-full bg-transparent text-lg outline-none placeholder:text-white/25"
              />
            </div>

            <button
              type="submit"
              className="neon-btn rounded-2xl px-5 py-4 text-sm font-semibold text-black"
            >
              Add bill
            </button>
          </div>

          <div className="text-xs text-white/45">
            Date is auto-captured from timestamp when you add the bill.
          </div>
        </form>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white/80">Recent bills</h2>
          <span className="text-xs text-white/45">{bills.length} entries</span>
        </div>

        <div className="space-y-3">
          {bills.map((b) => (
            <div key={b.id} className="neon-card rounded-2xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-white/50">Amount</div>
                  <div className="text-lg font-semibold">₹{b.amount.toFixed(0)}</div>
                  <div className="mt-1 text-xs text-white/50">{b.liters.toFixed(2)} L</div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-white/50">Date</div>
                  <div className="text-sm text-white/85">{formatDate(b.timestamp)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
