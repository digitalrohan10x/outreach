import type { LeadStatus } from "@/lib/types";

const STYLES: Record<LeadStatus, string> = {
  Pending: "bg-amber/15 text-amber border-amber/30",
  Contacted: "bg-mist-400/15 text-mist-200 border-mist-400/30",
  Replied: "bg-signal/15 text-signal border-signal/30",
  Converted: "bg-coral/15 text-coral border-coral/30",
};

export default function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
