export type LeadStatus = "Pending" | "Contacted" | "Replied" | "Converted";

export interface Lead {
  id: string;
  user_id: string;
  lead_name: string;
  company: string;
  industry: string | null;
  pain_point: string | null;
  generated_pitch: string | null;
  status: LeadStatus;
  created_at: string;
}
