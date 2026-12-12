import { Mail, MessageCircle, Phone } from "lucide-react";
import {
  FOOTER_CONTENT,
  SITE_META,
  type LegalDocType,
} from "@/data/landing-content";
import { CopyButton, OrbitLogo, SectionDivider } from "./SectionFrame";

function FooterLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      className="relative inline-block font-sans text-[15px] text-[rgba(242,242,242,0.76)] transition-colors duration-150 after:absolute after:bottom-[-2px] after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--tag)] after:transition-transform after:duration-220 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-white hover:after:scale-x-100"
    >
      {label}
    </a>
  );
}

export function SiteFooter({
  onOpenLegal,
}: {
  onOpenLegal: (doc: LegalDocType) => void;
}) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="relative overflow-hidden bg-[#121208] text-[#f2f2f2]">
      <SectionDivider light />
      <div className="swiss-frame border-inline-[rgba(242,242,242,0.12)] px-10 pt-[72px] pb-0 max-sm:px-5 max-sm:pt-12">
        <div className="grid grid-cols-[1.65fr_1fr_1fr_1fr] gap-10 max-[960px]:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-[30px]">
          <div>
            <OrbitLogo dark />
            <p className="mt-[18px] mb-4 text-[16.5px] text-[rgba(242,242,242,0.9)]">
              {SITE_META.tagline}
            </p>
            <span className="mb-[22px] inline-flex items-center gap-2 rounded-full border border-[rgba(242,242,242,0.12)] bg-[rgba(242,242,242,0.05)] px-3 py-1.5 font-mono text-[11px] leading-none font-medium tracking-[0.04em] text-[var(--tag)]">
              <span className="pulse-dot" aria-hidden="true" />
              {FOOTER_CONTENT.pilotPill}
            </span>

            <ul className="m-0 grid list-none gap-[11px] p-0 font-mono text-[13px] text-[rgba(242,242,242,0.82)]">
              <li className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`mailto:${SITE_META.email}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-[var(--tag)]"
                >
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  {SITE_META.email}
                </a>
                <CopyButton value={SITE_META.email} compact />
              </li>
              <li className="flex flex-wrap items-center gap-2.5">
                <a
                  href={SITE_META.phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-[var(--tag)]"
                >
                  <Phone className="size-4 shrink-0" aria-hidden="true" />
                  {SITE_META.phoneDisplay}
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-2.5">
                <a
                  href={SITE_META.phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-[var(--tag)]"
                >
                  <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                  {SITE_META.whatsappDisplay}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="m-0 mb-5 font-mono text-[11.5px] font-medium tracking-[0.07em] text-[rgba(242,242,242,0.52)] uppercase">
              Product
            </h4>
            <ul className="m-0 grid list-none gap-[13px] p-0">
              {FOOTER_CONTENT.productLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink label={link.label} href={link.href} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="m-0 mb-5 font-mono text-[11.5px] font-medium tracking-[0.07em] text-[rgba(242,242,242,0.52)] uppercase">
              Best For
            </h4>
            <ul className="m-0 grid list-none gap-[13px] p-0">
              {FOOTER_CONTENT.bestForLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink label={link.label} href={link.href} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="m-0 mb-5 font-mono text-[11.5px] font-medium tracking-[0.07em] text-[rgba(242,242,242,0.52)] uppercase">
              Company
            </h4>
            <ul className="m-0 grid list-none gap-[13px] p-0">
              {FOOTER_CONTENT.companyLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink label={link.label} href={link.href} />
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal("privacy")}
                  className="relative inline-block cursor-pointer border-0 bg-transparent p-0 font-sans text-[15px] text-[rgba(242,242,242,0.76)] transition-colors duration-150 after:absolute after:bottom-[-2px] after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--tag)] after:transition-transform after:duration-220 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-white hover:after:scale-x-100"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal("terms")}
                  className="relative inline-block cursor-pointer border-0 bg-transparent p-0 font-sans text-[15px] text-[rgba(242,242,242,0.76)] transition-colors duration-150 after:absolute after:bottom-[-2px] after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--tag)] after:transition-transform after:duration-220 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-white hover:after:scale-x-100"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(242,242,242,0.12)] pt-6 font-mono text-[12.5px] text-[rgba(242,242,242,0.56)] max-sm:mt-10">
          <span>{SITE_META.copyright}</span>
          <span>{SITE_META.regionLabel}</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="cursor-pointer border-0 bg-transparent py-1 font-mono text-[12.5px] font-medium text-[rgba(242,242,242,0.78)] transition-colors hover:text-[var(--or)]"
          >
            Back to top ↑
          </button>
        </div>

        <div
          aria-hidden="true"
          className="mt-12 h-[0.62em] overflow-hidden bg-gradient-to-b from-[rgba(242,242,242,0.14)] to-[rgba(242,242,242,0.02)] bg-clip-text text-center font-display text-[clamp(4.2rem,20.5vw,18.5rem)] leading-none font-bold tracking-[-0.045em] text-transparent select-none"
        >
          {SITE_META.brandName}
        </div>
      </div>
    </footer>
  );
}
