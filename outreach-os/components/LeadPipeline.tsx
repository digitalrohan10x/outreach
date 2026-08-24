"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Lead, LeadStatus } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import { Inbox, Trash2, ChevronDown, Loader2 } from "lucide-react";

const STATUS_OPTIONS: LeadStatus[] = ["Pending", "Contacted", "Replied", "Converted"];

export default function LeadPipeline({
  userId,
  initialLeads,
}: {
  userId: string;
  initialLeads: Lead[];
}) {
  const supabase = createClient();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  // Live-sync the pipeline: any insert/update/delete on this user's leads
  // (from this tab, another tab, or the generator form above) reflects here.
  useEffect(() => {
    const channel = supabase
      .channel("leads-pipeline")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leads", filter: `user_id=eq.${userId}` },
        (payload) => {
          setLeads((current) => {
            if (payload.eventType === "INSERT") {
              const newLead = payload.new as Lead;
              if (current.some((l) => l.id === newLead.id)) return current;
              return [newLead, ...current];
            }
            if (payload.eventType === "UPDATE") {
              const updated = payload.new as Lead;
              return current.map((l) => (l.id === updated.id ? updated : l));
            }
            if (payload.eventType === "DELETE") {
              const removedId = (payload.old as Partial<Lead>).id;
              return current.filter((l) => l.id !== removedId);
            }
            return current;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  function markPending(id: string, on: boolean) {
    setPendingIds((current) => {
      const next = new Set(current);
      on ? next.add(id) : next.delete(id);
      return next;
    });
  }

  async function handleStatusChange(id: string, status: LeadStatus) {
    markPending(id, true);
    // Optimistic update — realtime event will confirm/reconcile shortly after.
    setLeads((current) => current.map((l) => (l.id === id ? { ...l, status } : l)));
    const { error } = await supabase.from("leads").update({ status }).eq("id", id);
    markPending(id, false);
    if (error) {
      console.error("Failed to update status:", error.message);
    }
  }

  async function handleDelete(id: string) {
    markPending(id, true);
    const previous = leads;
    setLeads((current) => current.filter((l) => l.id !== id));
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) {
      console.error("Failed to delete lead:", error.message);
      setLeads(previous);
    }
    markPending(id, false);
  }

  return (
    <div className="rounded-2xl border border-ink-700 bg-ink-900/80 shadow-panel">
      <div className="flex items-center justify-between border-b border-ink-700 px-6 py-4">
        <h2 className="font-display text-sm font-semibold text-mist-100">Lead Pipeline</h2>
        <span className="rounded-full bg-ink-800 px-2.5 py-0.5 text-xs font-mono text-mist-400">
          {leads.length} lead{leads.length !== 1 ? "s" : ""}
        </span>
      </div>

      {leads.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="divide-y divide-ink-700/80 max-h-[720px] overflow-y-auto scrollbar-thin">
          {leads.map((lead) => (
            <LeadRow
              key={lead.id}
              lead={lead}
              busy={pendingIds.has(lead.id)}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function LeadRow({
  lead,
  busy,
  onStatusChange,
  onDelete,
}: {
  lead: Lead;
  busy: boolean;
  onStatusChange: (id: string, status: LeadStatus) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className={`px-6 py-4 transition-opacity ${busy ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-medium text-mist-100">{lead.lead_name}</p>
            <span className="text-mist-500">·</span>
            <p className="truncate text-sm text-mist-300">{lead.company}</p>
          </div>
          {lead.industry && <p className="mt-0.5 text-xs text-mist-500">{lead.industry}</p>}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="relative">
            <select
              value={lead.status}
              disabled={busy}
              onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
              className="appearance-none rounded-full border border-ink-600 bg-ink-800 py-1 pl-2.5 pr-6 text-[11px] font-medium text-mist-200 outline-none focus:border-signal/50"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-mist-400" />
          </div>

          <button
            onClick={() => onDelete(lead.id)}
            disabled={busy}
            aria-label={`Delete lead ${lead.lead_name}`}
            className="rounded-md p-1.5 text-mist-500 transition-colors hover:bg-coral/10 hover:text-coral disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <StatusBadge status={lead.status} />
      </div>

      {lead.generated_pitch && (
        <p className="mt-2.5 line-clamp-2 rounded-lg bg-ink-950/50 px-3 py-2 font-mono text-[12px] leading-relaxed text-mist-400">
          {lead.generated_pitch}
        </p>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink-800 border border-ink-600">
        <Inbox className="h-5 w-5 text-mist-400" />
      </div>
      <p className="text-sm font-medium text-mist-200">No leads yet</p>
      <p className="mt-1 max-w-xs text-xs text-mist-500">
        Generate your first AI cold email on the left — it lands here automatically.
      </p>
    </div>
  );
}
