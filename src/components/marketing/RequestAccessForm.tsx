"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Lock, Send } from "lucide-react";

export function RequestAccessForm() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    companyName: "",
    city: "",
    monthlyLeadVolume: "100–500 / month",
    notes: "",
    website: "", // hidden honeypot field
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/access-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not submit your request. Please try again.");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-[#E5E3DB] bg-white p-8 text-center shadow-[0_24px_60px_-32px_rgba(32,35,16,0.16)] sm:p-11">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE9DF] text-[#F45B2A]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[#202310]">
          Thank you, {form.name}
        </h2>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#73756D]">
          Your onboarding request for <strong>{form.companyName}</strong> has been received. A member of our team will contact you at <strong>{form.email}</strong> within one business day to schedule your demo.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-6 py-2.5 text-sm font-semibold text-[#202310] transition hover:border-[#202310]/30"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#E5E3DB] bg-white p-7 shadow-[0_24px_60px_-32px_rgba(32,35,16,0.16)] sm:p-9"
    >
      <div className="mb-6 border-b border-[#E5E3DB] pb-5">
        <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#202310]">
          Tell us about your team
        </h2>
        <p className="mt-1 text-xs text-[#73756D]">
          Fields marked with * are required.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Full name *</span>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Rohan Sharma"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Phone number *</span>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98110 00000"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Work email *</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Company name *</span>
          <input
            type="text"
            required
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Skyline Properties"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Primary city</span>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="Gurugram / Mumbai / Bengaluru"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Monthly lead volume</span>
          <select
            value={form.monthlyLeadVolume}
            onChange={(e) => setForm({ ...form, monthlyLeadVolume: e.target.value })}
            className="orbit-input mt-1.5"
          >
            <option value="Under 100 / month">Under 100 / month</option>
            <option value="100–500 / month">100–500 / month</option>
            <option value="500–2,000 / month">500–2,000 / month</option>
            <option value="2,000+ / month">2,000+ / month</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-[#202310]">Active projects &amp; requirements</span>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Number of active projects, ad channels (Meta / Google Ads), CRM, and preferred languages (Hinglish / Hindi / English)..."
            className="orbit-input mt-1.5"
          />
        </label>

        {/* Honeypot anti-spam field */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
          className="hidden"
          aria-hidden="true"
        />
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] px-3.5 py-2.5 text-xs font-medium text-[#202310]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F45B2A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e04c1d] disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Submitting request..." : "Request a Demo"}
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#73756D]">
        <span className="inline-flex items-center gap-1">
          <Lock className="h-3 w-3 text-[#202310]/60" />
          Your information is kept strictly confidential
        </span>
        <Link href="/privacy" className="underline decoration-[#E5E3DB] underline-offset-2 hover:text-[#202310]">
          Privacy Policy
        </Link>
      </div>
    </form>
  );
}
