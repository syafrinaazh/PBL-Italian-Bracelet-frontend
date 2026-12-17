"use client";

import { useEffect, useState } from "react";

export default function InsightPage() {
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/ai/insights");
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    setItem(data.insights[0] ?? null);
  }

  async function run(url?: string, method?: string) {
    setLoading(true);
    setMessage("");
    try {
      if (url) {
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        if (!res.ok) throw new Error((await res.json()).message);
      }
      await load();
    } catch {
      setMessage("Gagal memproses. Cek terminal backend, lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    run();
  }, []);

  const insight = item?.insight;
  const button = { padding: "8px 16px", border: "1px solid", borderRadius: 8, marginRight: 8, cursor: "pointer" };

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 24, lineHeight: 1.6 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700 }}>Insight Stok (AI)</h1>
      <button style={button} disabled={loading} onClick={() => run("/api/ai/insights", "POST")}>
        {loading ? "Memproses..." : "Buat Insight"}
      </button>
      {message && <p>{message}</p>}

      {insight && (
        <>
          <p>Sumber: {item.source} | {item.is_verified ? "Sudah diverifikasi" : "Belum diverifikasi"}</p>
          <p>{insight.summary}</p>

          <h2 style={{ fontWeight: 700 }}>Rekomendasi restok</h2>
          {insight.restock_recommendations.map((r: any, i: number) => (
            <p key={i}>
              <b>{r.product_name}</b>: stok {r.current_stock}, tambah {r.suggested_restock_qty} ({r.priority}). {r.reason}
            </p>
          ))}

          <h2 style={{ fontWeight: 700 }}>Ide bundle</h2>
          {insight.bundle_ideas.map((b: any, i: number) => (
            <p key={i}>
              <b>{b.title}</b>: {b.items.join(", ")}. {b.rationale}
            </p>
          ))}

          {!item.is_verified && (
            <button style={button} disabled={loading} onClick={() => run(`/api/ai/insights/${item.id}/verify`, "PATCH")}>
              Verifikasi
            </button>
          )}
        </>
      )}
    </main>
  );
}