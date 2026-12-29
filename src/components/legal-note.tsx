import { NOT_LEGAL_ADVICE } from "@/lib/vendor";

export function LegalNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm" role="note">
      {children ?? NOT_LEGAL_ADVICE}
    </p>
  );
}
