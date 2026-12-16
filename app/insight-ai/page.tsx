"use client";

import { useEffect, useState } from "react";
import styles from "./insight.module.css";
import dash from "../dashboard/dashboard.module.css";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  InsightRecord,
  createInsight,
  fetchInsights,
  verifyInsight,
} from "@/lib/ai-api";

function sourceLabel(source: string) {
  return source === "gemini" ? "Gemini" : "Analisis lokal (tanpa API key)";
}

function InsightCard({
  rec,
  onVerify,
}: {
  rec: InsightRecord;
  onVerify: (id: number) => void;
}) {
  const data = rec.insight;
  return (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.meta}>
          #{rec.id} • {new Date(rec.created_at).toLocaleString("id-ID")} • {sourceLabel(rec.source)}
          {rec.focus_note ? ` • Fokus: ${rec.focus_note}` : ""}
        </span>
        {rec.is_verified ? (
          <span className={`${styles.badge} ${styles.badgeOk}`}>
            Terverifikasi{rec.verified_by ? ` oleh ${rec.verified_by}` : ""}
          </span>
        ) : (
          <span>
            <span className={`${styles.badge} ${styles.badgeWarn}`}>Belum diverifikasi</span>{" "}
            <button type="button" className={styles.btnGhost} onClick={() => onVerify(rec.id)}>
              Tandai sudah saya cek
            </button>
          </span>
        )}
      </div>

      <p className={styles.summary}>{data?.summary ?? rec.summary}</p>

      {data && data.restock_recommendations.length > 0 && (
        <>
          <h4 className={styles.h4}>Rekomendasi restock</h4>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Komponen</th>
                  <th>Stok</th>
                  <th>Saran tambah</th>
                  <th>Prioritas</th>
                  <th>Alasan</th>
                </tr>
              </thead>
              <tbody>
                {data.restock_recommendations.map((r, i) => (
                  <tr key={`${r.product_name}-${i}`}>
                    <td>{r.product_name}</td>
                    <td>{r.current_stock}</td>
                    <td>+{r.suggested_restock_qty}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[r.priority]}`}>{r.priority}</span>
                    </td>
                    <td>{r.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {data && data.bundle_ideas.length > 0 && (
        <>
          <h4 className={styles.h4}>Ide paket</h4>
          <div className={styles.bundles}>
            {data.bundle_ideas.map((b, i) => (
              <div key={`${b.title}-${i}`} className={styles.bundle}>
                <strong>{b.title}</strong>
                {b.items.join(" + ")}
                <p>{b.rationale}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <p className={styles.note}>
        Saran ini dibuat AI dan hanya bersifat usulan. Cek dulu sebelum dipakai mengambil keputusan.
      </p>
    </section>
  );
}

export default function InsightAiPage() {
  const [items, setItems] = useState<InsightRecord[]>([]);
  const [focus, setFocus] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setItems(await fetchInsights());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat riwayat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      await createInsight(focus.trim());
      setFocus("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membuat insight.");
    } finally {
      setGenerating(false);
    }
  };

  const handleVerify = async (id: number) => {
    try {
      await verifyInsight(id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memverifikasi.");
    }
  };

  return (
    <div className={dash.dash}>
      <Sidebar />
      <main className={dash.main}>
        <header className={dash.top}>
          <h1>Insight AI</h1>
        </header>
        <div className={styles.content}>
          <div className={styles.form}>
            <input
              className={styles.input}
              value={focus}
              maxLength={200}
              onChange={(e) => setFocus(e.target.value)}
              placeholder="Fokus analisis (opsional), mis. persiapan promo akhir tahun"
            />
            <button type="button" className={styles.btn} onClick={handleGenerate} disabled={generating}>
              {generating ? "Menganalisis..." : "Buat insight baru"}
            </button>
          </div>

          {error && <p className={styles.error}>{error}</p>}
          {loading && <p className={dash.empty}>Memuat...</p>}
          {!loading && items.length === 0 && (
            <p className={dash.empty}>Belum ada insight. Klik &quot;Buat insight baru&quot; untuk memulai.</p>
          )}
          {items.map((rec) => (
            <InsightCard key={rec.id} rec={rec} onVerify={handleVerify} />
          ))}
        </div>
      </main>
    </div>
  );
}
