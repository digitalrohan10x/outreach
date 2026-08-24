import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardHeader from "@/components/DashboardHeader";
import LeadGeneratorForm from "@/components/LeadGeneratorForm";
import LeadPipeline from "@/components/LeadPipeline";
import type { Lead } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-ink-950">
      <DashboardHeader email={user.email ?? ""} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <LeadGeneratorForm />
          </div>
          <div className="lg:col-span-3">
            <LeadPipeline userId={user.id} initialLeads={(leads as Lead[]) ?? []} />
          </div>
        </div>
      </div>
    </main>
  );
}
