export type RestockItem = {
  product_name: string;
  current_stock: number;
  suggested_restock_qty: number;
  priority: "tinggi" | "sedang" | "rendah";
  reason: string;
};

export type BundleIdea = { title: string; items: string[]; rationale: string };

export type InsightData = {
  summary: string;
  restock_recommendations: RestockItem[];
  bundle_ideas: BundleIdea[];
};

export type InsightRecord = {
  id: number;
  source: string; // "gemini" | "rule-based-fallback"
  focus_note: string;
  summary: string;
  insight: InsightData | null;
  is_verified: boolean;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
};

async function parse(res: Response) {
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Sesi habis, silakan login lagi.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message ?? "Terjadi kesalahan pada server.");
  return data;
}

export async function fetchInsights(): Promise<InsightRecord[]> {
  const data = await parse(await fetch("/api/ai/insights", { credentials: "include" }));
  return data.insights as InsightRecord[];
}

export async function createInsight(focusNote: string): Promise<{
  id: number;
  source: string;
  is_verified: boolean;
  insight: InsightData;
}> {
  return await parse(
    await fetch("/api/ai/insights", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ focus_note: focusNote }),
    })
  );
}

export async function verifyInsight(id: number): Promise<void> {
  await parse(
    await fetch(`/api/ai/insights/${id}/verify`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })
  );
}
