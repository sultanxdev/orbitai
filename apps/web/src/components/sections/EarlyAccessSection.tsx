import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import {
  EARLY_ACCESS_CONTENT,
  SITE_META,
  type LegalDocType,
} from "@/data/landing-content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CopyButton, RevealBlock, SectionHeading, SectionLead } from "./SectionFrame";

interface FormValues {
  name: string;
  biz: string;
  contact: string;
  city: string;
  type: string;
  vol: string;
  crm: string;
  consent: boolean;
}

type RequiredField = "name" | "biz" | "contact" | "city" | "consent";

const INITIAL_VALUES: FormValues = {
  name: "",
  biz: "",
  contact: "",
  city: "",
  type: EARLY_ACCESS_CONTENT.businessTypes[0] ?? "Residential developer",
  vol: "",
  crm: "",
  consent: false,
};

function isFieldValid(field: RequiredField, values: FormValues): boolean {
  if (field === "consent") return values.consent;
  const val = values[field].trim();
  if (!val) return false;
  if (field === "contact") {
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const isPhone = /[\d]{7,}/.test(val.replace(/[\s\-()+]/g, ""));
    return isEmail || isPhone;
  }
  return true;
}

export function EarlyAccessSection({
  onOpenLegal,
}: {
  onOpenLegal: (doc: LegalDocType) => void;
}) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<RequiredField, boolean>>>({});
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    biz: string;
  } | null>(null);

  const updateField = <K extends keyof FormValues>(
    field: K,
    val: FormValues[K]
  ) => {
    const next = { ...values, [field]: val };
    setValues(next);
    if (
      field === "name" ||
      field === "biz" ||
      field === "contact" ||
      field === "city" ||
      field === "consent"
    ) {
      setErrors((prev) => ({
        ...prev,
        [field]: !isFieldValid(field, next),
      }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const required: RequiredField[] = ["name", "biz", "contact", "city", "consent"];
    const nextErrors: Partial<Record<RequiredField, boolean>> = {};
    let firstInvalid: RequiredField | null = null;

    for (const field of required) {
      const valid = isFieldValid(field, values);
      nextErrors[field] = !valid;
      if (!valid && !firstInvalid) firstInvalid = field;
    }

    setErrors(nextErrors);

    if (firstInvalid) {
      const el = document.getElementById(`f-${firstInvalid}`);
      el?.focus();
      return;
    }

    setSubmittedInfo({
      name: values.name.trim(),
      biz: values.biz.trim(),
    });
    setValues(INITIAL_VALUES);
    setErrors({});
  };

  return (
    <section id="access" className="swiss-dark swiss-dark-cta">
      <div className="swiss-frame grid grid-cols-[1fr_1.08fr] items-start gap-14 px-10 py-[88px] max-[960px]:grid-cols-1 max-[960px]:px-6 max-[960px]:py-16">
        <div>
          <Badge variant="darkOutline" className="mb-[22px]">
            <span className="pulse-dot" aria-hidden="true" />
            {EARLY_ACCESS_CONTENT.pillLabel}
          </Badge>

          <SectionHeading>{EARLY_ACCESS_CONTENT.title}</SectionHeading>
          <SectionLead>{EARLY_ACCESS_CONTENT.lead}</SectionLead>

          <ul className="m-0 mt-8 grid list-none gap-3.5 p-0">
            {EARLY_ACCESS_CONTENT.expectations.map((item) => (
              <li
                key={item.number}
                className="flex items-start gap-3.5 rounded-[12px] border border-[rgba(242,242,242,0.1)] bg-[rgba(255,255,255,0.03)] px-4 py-3.5"
              >
                <span className="mt-0.5 shrink-0 rounded-[6px] border border-[rgba(255,90,31,0.28)] bg-[rgba(255,90,31,0.12)] px-[7px] py-[5px] font-mono text-[11px] leading-none font-semibold text-[var(--or)]">
                  {item.number}
                </span>
                <div>
                  <strong className="block text-[14.5px] font-semibold text-[#f2f2f2]">
                    {item.title}
                  </strong>
                  <span className="mt-0.5 block text-[13.5px] text-[var(--muted)]">
                    {item.description}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-x-3.5 gap-y-2.5 border-t border-[var(--line)] pt-[22px] text-[13.5px] text-[var(--muted)]">
            <span>Prefer direct outreach?</span>
            <span className="font-mono text-[#f2f2f2]">{SITE_META.email}</span>
            <CopyButton value={SITE_META.email} />
          </div>
        </div>

        <RevealBlock className="rounded-[18px] border border-[rgba(242,242,242,0.14)] bg-[rgba(255,255,255,0.035)] p-8 shadow-[inset_0_1px_0_rgba(242,242,242,0.08),0_24px_60px_-24px_rgba(0,0,0,0.45)] max-sm:px-[18px] max-sm:py-[22px]">
          <div className="mb-[22px] flex items-center justify-between gap-3 border-b border-[rgba(242,242,242,0.1)] pb-4">
            <h3 className="m-0 text-[1.05rem] leading-[1.25] font-semibold tracking-[-0.015em] text-[#f2f2f2]">
              {EARLY_ACCESS_CONTENT.formTitle}
            </h3>
            <Badge variant="cohort">{EARLY_ACCESS_CONTENT.formBadge}</Badge>
          </div>

          {!submittedInfo ? (
            <form id="f" noValidate onSubmit={handleSubmit} className="grid gap-3.5">
              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                <div className="grid gap-1.5">
                  <label
                    htmlFor="f-name"
                    className="font-mono text-[11px] font-medium tracking-[0.05em] text-[var(--muted)] uppercase"
                  >
                    Full name
                  </label>
                  <Input
                    id="f-name"
                    name="name"
                    required
                    autoComplete="name"
                    placeholder="Aarav Sharma"
                    value={values.name}
                    invalid={errors.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                  {errors.name && (
                    <span className="text-[12px] leading-[1.35] text-[var(--err)]">
                      Please enter your full name.
                    </span>
                  )}
                </div>

                <div className="grid gap-1.5">
                  <label
                    htmlFor="f-biz"
                    className="font-mono text-[11px] font-medium tracking-[0.05em] text-[var(--muted)] uppercase"
                  >
                    Business name
                  </label>
                  <Input
                    id="f-biz"
                    name="biz"
                    required
                    autoComplete="organization"
                    placeholder="Horizon Developers"
                    value={values.biz}
                    invalid={errors.biz}
                    onChange={(e) => updateField("biz", e.target.value)}
                  />
                  {errors.biz && (
                    <span className="text-[12px] leading-[1.35] text-[var(--err)]">
                      Please enter your business name.
                    </span>
                  )}
                </div>
              </div>

              <div className="grid gap-1.5">
                <label
                  htmlFor="f-contact"
                  className="font-mono text-[11px] font-medium tracking-[0.05em] text-[var(--muted)] uppercase"
                >
                  Work email or phone
                </label>
                <Input
                  id="f-contact"
                  name="contact"
                  required
                  placeholder="aarav@horizondevelopers.in or +91 98XXX XXXXX"
                  value={values.contact}
                  invalid={errors.contact}
                  onChange={(e) => updateField("contact", e.target.value)}
                />
                {errors.contact && (
                  <span className="text-[12px] leading-[1.35] text-[var(--err)]">
                    Please enter a valid work email or phone number.
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                <div className="grid gap-1.5">
                  <label
                    htmlFor="f-city"
                    className="font-mono text-[11px] font-medium tracking-[0.05em] text-[var(--muted)] uppercase"
                  >
                    City
                  </label>
                  <Input
                    id="f-city"
                    name="city"
                    required
                    placeholder="Indore / Pune / Bengaluru"
                    value={values.city}
                    invalid={errors.city}
                    onChange={(e) => updateField("city", e.target.value)}
                  />
                  {errors.city && (
                    <span className="text-[12px] leading-[1.35] text-[var(--err)]">
                      Please enter your city.
                    </span>
                  )}
                </div>

                <div className="grid gap-1.5">
                  <label
                    htmlFor="f-type"
                    className="font-mono text-[11px] font-medium tracking-[0.05em] text-[var(--muted)] uppercase"
                  >
                    Business type
                  </label>
                  <Select
                    name="type"
                    value={values.type}
                    onValueChange={(val) => updateField("type", val)}
                  >
                    <SelectTrigger id="f-type" aria-label="Business type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EARLY_ACCESS_CONTENT.businessTypes.map((bt) => (
                        <SelectItem key={bt} value={bt}>
                          {bt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                <div className="grid gap-1.5">
                  <label
                    htmlFor="f-vol"
                    className="font-mono text-[11px] font-medium tracking-[0.05em] text-[var(--muted)] uppercase"
                  >
                    Monthly inbound calls (optional)
                  </label>
                  <Input
                    id="f-vol"
                    name="vol"
                    inputMode="numeric"
                    placeholder="e.g. 400"
                    value={values.vol}
                    onChange={(e) => updateField("vol", e.target.value)}
                  />
                </div>

                <div className="grid gap-1.5">
                  <label
                    htmlFor="f-crm"
                    className="font-mono text-[11px] font-medium tracking-[0.05em] text-[var(--muted)] uppercase"
                  >
                    Current CRM (optional)
                  </label>
                  <Input
                    id="f-crm"
                    name="crm"
                    placeholder="e.g. LeadSquared / Sell.Do"
                    value={values.crm}
                    onChange={(e) => updateField("crm", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <div className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-[var(--muted)]">
                  <Checkbox
                    id="f-consent"
                    name="consent"
                    checked={values.consent}
                    onCheckedChange={(checked) =>
                      updateField("consent", checked === true)
                    }
                  />
                  <label htmlFor="f-consent" className="cursor-pointer select-none">
                    I agree to be contacted about OrbitAI. See the{" "}
                    <button
                      type="button"
                      onClick={() => onOpenLegal("privacy")}
                      className="cursor-pointer border-0 bg-transparent p-0 font-inherit text-[#f2f2f2] underline"
                    >
                      Privacy Policy
                    </button>
                    .
                  </label>
                </div>
                {errors.consent && (
                  <span className="text-[12px] leading-[1.35] text-[var(--err)]">
                    Please confirm consent so we can contact you.
                  </span>
                )}
              </div>

              <Button type="submit" variant="inverted">
                Request early access
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
                >
                  →
                </span>
              </Button>
            </form>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="grid justify-items-center gap-3.5 px-3 pt-6 pb-3 text-center"
            >
              <div
                aria-hidden="true"
                className="grid size-[52px] place-items-center rounded-[14px] border border-[rgba(255,90,31,0.4)] bg-[rgba(255,90,31,0.14)] text-[var(--or)]"
              >
                <Check className="size-6 stroke-[2.4]" />
              </div>
              <h4 className="m-0 font-display text-[1.35rem] text-[#f2f2f2]">
                Pilot request received
              </h4>
              <p className="m-0 max-w-[380px] text-[14.5px] text-[var(--muted)]">
                Thank you, {submittedInfo.name}. We’ve noted your pilot request
                for {submittedInfo.biz} and will reach out shortly to schedule your
                workflow walkthrough.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setSubmittedInfo(null)}
              >
                Submit another enquiry
              </Button>
            </div>
          )}
        </RevealBlock>
      </div>
    </section>
  );
}
