import {
  LEGAL_CONTENT,
  SITE_META,
  type LegalDocType,
} from "@/data/landing-content";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LegalDialogProps {
  activeDoc: LegalDocType | null;
  onClose: () => void;
}

export function LegalDialog({ activeDoc, onClose }: LegalDialogProps) {
  const doc = activeDoc ? LEGAL_CONTENT[activeDoc] : null;

  return (
    <Dialog open={activeDoc !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{doc?.title ?? "Legal Information"}</DialogTitle>
        </DialogHeader>
        <DialogDescription asChild>
          <div className="grid gap-3 text-[14.5px] leading-[1.55] text-[var(--muted)]">
            {doc?.paragraphs.map((p, idx) => (
              <p key={idx} className="m-0">
                {p.text}
                {p.includeEmailLink && (
                  <a
                    href={`mailto:${SITE_META.email}`}
                    className="text-[var(--ink)] underline"
                  >
                    {SITE_META.email}
                  </a>
                )}
                {p.includeEmailLink && "."}
              </p>
            ))}
          </div>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
