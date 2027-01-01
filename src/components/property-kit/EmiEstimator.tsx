"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { calculateHomeLoanEmi } from "@/lib/domain/emi";

export function EmiEstimator({ defaultPriceLakhs = 100 }: { defaultPriceLakhs?: number }) {
  const [priceLakhs, setPriceLakhs] = useState(defaultPriceLakhs);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(8.75);
  const [years, setYears] = useState(20);

  const emi = useMemo(
    () =>
      calculateHomeLoanEmi({
        propertyPriceLakhs: priceLakhs,
        downPaymentPercent: downPct,
        annualInterestRate: rate,
        tenureYears: years,
      }),
    [priceLakhs, downPct, rate, years]
  );

  const formatInr = (num: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);

  return (
    <div className="rounded-2xl border border-[#E5E3DB] bg-white p-6">
      <div className="flex items-center gap-2 text-sm font-bold text-[#202310]">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FCE9DF] text-[#F45B2A]">
          <Calculator className="h-4 w-4" />
        </span>
        Interactive EMI Estimator
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium text-[#73756D]">
          Property Price (Lakhs): <strong className="text-[#202310]">₹{priceLakhs} L</strong>
          <input
            type="range"
            min={25}
            max={500}
            step={5}
            value={priceLakhs}
            onChange={(e) => setPriceLakhs(Number(e.target.value))}
            className="mt-2 w-full accent-[#F45B2A]"
          />
        </label>
        <label className="block text-xs font-medium text-[#73756D]">
          Down Payment: <strong className="text-[#202310]">{downPct}%</strong>
          <input
            type="range"
            min={10}
            max={60}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
            className="mt-2 w-full accent-[#F45B2A]"
          />
        </label>
        <label className="block text-xs font-medium text-[#73756D]">
          Interest Rate: <strong className="text-[#202310]">{rate}% p.a.</strong>
          <input
            type="range"
            min={7}
            max={12}
            step={0.25}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="mt-2 w-full accent-[#F45B2A]"
          />
        </label>
        <label className="block text-xs font-medium text-[#73756D]">
          Loan Tenure: <strong className="text-[#202310]">{years} years</strong>
          <input
            type="range"
            min={5}
            max={30}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="mt-2 w-full accent-[#F45B2A]"
          />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#202310] p-4 text-[#F7F6F2]">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#E5E3DB]/70">
            Estimated Monthly EMI
          </div>
          <div className="mt-0.5 font-display text-2xl font-extrabold text-white tabular-nums">
            {formatInr(emi.monthlyEmiInr)}
            <span className="text-xs font-normal text-[#E5E3DB]/70"> / mo</span>
          </div>
        </div>
        <div className="text-right text-xs text-[#E5E3DB]/80">
          <div>Loan: ₹{emi.loanAmountLakhs} L</div>
          <div>Down Payment: ₹{emi.downPaymentLakhs} L</div>
        </div>
      </div>
      <p className="mt-2.5 text-[11px] text-[#73756D]">
        Indicative calculation only. Final interest rate and eligibility are confirmed by your lending bank.
      </p>
    </div>
  );
}
