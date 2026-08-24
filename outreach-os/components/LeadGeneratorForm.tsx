"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Sparkles, Loader2, Copy, Check, AlertCircle, Save } from "lucide-react";

export default function LeadGeneratorForm() {
  const supabase = createClient();

  const [leadName, setLeadName] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [painPoint, setPainPoint] = useState("");

  const [pitch, setPitch] = useState("");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetResultState() {
    setPitch("");
    setSaved(false);
    setCopied(false);
    setError(null);
  }

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    resetResultState();
    setGenerating(true);

    try {
      const res = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadName, company, industry, painPoint }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate email.");
      }

      setPitch(data.pitch);

      // Auto-save the new lead once we have a pitch.
      setSaving(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Session expired. Please log in again.");

      const { error: insertError } = await supabase.from("leads").insert({
        user_id: user.id,
        lead_name: leadName.trim(),
        company: company.trim(),
        industry: industry.trim() || null,
        pain_point: painPoint.trim() || null,
        generated_pitch: data.pitch,
        status: "Pending",
      });

      if (insertError) throw insertError;
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setGenerating(false);
      setSaving(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(pitch);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleNewLead() {
    setLeadName("");
    setCompany("");
    setIndustry("");
    setPainPoint("");
    resetResultState();
  }

  const canSubmit = leadName.trim() && company.trim() && !generating;

  return (
    <div className="rounded-2xl border border-ink-700 bg-ink-900/80 shadow-panel">
      <div className="flex items-center gap-2 border-b border-ink-700 px-6 py-4">
        <Sparkles className="h-4 w-4 text-signal" />
        <h2 className="font-display text-sm font-semibold text-mist-100">AI Email Generator</h2>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4 px-6 py-5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Lead name" required>
            <input
              required
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder="Priya Sharma"
              className={inputClass}
            />
          </Field>
          <Field label="Company" required>
            <input
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Acme Corp"
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Industry">
          <input
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="B2B SaaS, D2C, Healthcare..."
            className={inputClass}
          />
        </Field>

        <Field label="Pain point">
          <textarea
            value={painPoint}
            onChange={(e) => setPainPoint(e.target.value)}
            placeholder="Struggling to book qualified sales calls from cold outbound"
            rows={3}
            className={`${inputClass} resize-none`}
          />
        </Field>

        <button
          type="submit"
          disabled={!canSubmit}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-2.5 text-sm font-semibold text-ink-950 transition-all hover:bg-signal/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {saving ? "Saving lead..." : "Writing pitch..."}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate cold email
            </>
          )}
        </button>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-coral/30 bg-coral/10 px-3 py-2.5 text-sm text-coral">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {pitch && (
          <div className="space-y-2 border-t border-ink-700 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-mist-400">Generated pitch</span>
              <div className="flex items-center gap-2">
                {saved && (
                  <span className="flex items-center gap-1 text-xs text-signal">
                    <Save className="h-3 w-3" /> Saved to pipeline
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded-md border border-ink-600 px-2 py-1 text-xs text-mist-300 transition-colors hover:border-signal/40 hover:text-signal"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={pitch}
              rows={9}
              className="w-full resize-none rounded-lg border border-ink-600 bg-ink-950/60 p-3 font-mono text-[13px] leading-relaxed text-mist-200 outline-none scrollbar-thin"
            />
            <button
              type="button"
              onClick={handleNewLead}
              className="text-xs text-mist-400 underline underline-offset-2 hover:text-mist-200"
            >
              Start a new lead
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-ink-600 bg-ink-950/60 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500 outline-none transition-colors focus:border-signal/60";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-mono uppercase tracking-wider text-mist-400">
        {label} {required && <span className="text-coral">*</span>}
      </span>
      {children}
    </label>
  );
}
