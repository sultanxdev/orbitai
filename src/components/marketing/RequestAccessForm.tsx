"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, MessageCircle, Send } from "lucide-react";

export function RequestAccessForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    city: "",
    monthlyLeads: "100–500 / month",
    message: "",
    website: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ whatsappUrl: string | null } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not submit your request.");
        setSubmitting(false);
        return;
      }
      setDone({ whatsappUrl: json.whatsappUrl ?? null });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-3xl border border-[#E5E3DB] bg-white p-8 text-center shadow-[0_24px_60px_-32px_rgba(32,35,16,0.16)] sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE9DF] text-[#F45B2A]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[#202310]">
          Request Received
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#73756D]">
          Thank you, {form.name}. Your enquiry has been sent directly to Sultan Alam. We&apos;ll reach out to discuss a custom OrbitAI setup for {form.company}.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {done.whatsappUrl && (
            <a
              href={done.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-95"
            >
              <MessageCircle className="h-4 w-4" />
              Message on WhatsApp
            </a>
          )}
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
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Full name *</span>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Aarav Mehta"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Phone / WhatsApp *</span>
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
            placeholder="you@agency.com"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Real estate company *</span>
          <input
            type="text"
            required
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="Skyline Properties"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">City</span>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="Gurgaon / Mumbai / Bengaluru"
            className="orbit-input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[#202310]">Monthly Meta/Google leads</span>
          <select
            value={form.monthlyLeads}
            onChange={(e) => setForm({ ...form, monthlyLeads: e.target.value })}
            className="orbit-input mt-1.5"
          >
            <option value="Under 100 / month">Under 100 / month</option>
            <option value="100–500 / month">100–500 / month</option>
            <option value="500–2,000 / month">500–2,000 / month</option>
            <option value="2,000+ / month">2,000+ / month</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-[#202310]">Projects / requirement</span>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Tell us about your active projects, ad campaigns, or preferred languages (Hinglish / Hindi / English)..."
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
        {submitting ? "Sending request..." : "Request Private Demo / Custom Setup"}
      </button>

      <p className="mt-4 text-center text-[11.5px] text-[#73756D]">
        OrbitAI runs in private mode to protect live calling capacity. Every request goes directly to Sultan Alam.
      </p>
    </form>
  );
}
