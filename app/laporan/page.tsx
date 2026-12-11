"use client";

import { useEffect, useState } from "react";
import styles from "./laporan.module.css";
import dash from "../dashboard/dashboard.module.css";
import Sidebar from "@/components/dashboard/Sidebar";

type ChartPoint = { label: string; value: number };
type CategoryStat = { name: string; percent: number };
type TopCharm = { name: string; sold: number; icon: string; image?: string };

type ReportSummary = {
  period: string;
  dailyData: ChartPoint[];
  monthlyData: ChartPoint[];
  categories: CategoryStat[];
  topCharms: TopCharm[];
};

const EMPTY_REPORT: ReportSummary = {
  period: "-",
  dailyData: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(
    (label) => ({ label, value: 0 })
  ),
  monthlyData: [],
  categories: [],
  topCharms: [],
};

type BarChartProps = {
  data: ChartPoint[];
  maxHeight: number;
  chartClass: string;
  small?: boolean;
};

function BarChart({ data, maxHeight, chartClass, small }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <>
      <div className={`${styles.chart} ${chartClass}`}>
        {data.map((d, i) => (
          <div key={`${d.label}-${i}`} className={styles.col}>
            <div className={`${styles.val} ${small ? styles.valSmall : ""}`}>
              {d.value}
            </div>
            <div
              className={`${styles.bar} ${
                i === data.length - 1 ? styles.barHighlight : ""
              }`}
              style={{ height: (d.value / max) * maxHeight }}
            />
          </div>
        ))}
      </div>
      <div className={styles.labels}>
        {data.map((d, i) => (
          <span key={`${d.label}-${i}`}>{d.label}</span>
        ))}
      </div>
    </>
  );
}

function buildCsv(report: ReportSummary): string {
  const sep = ";";
  const rows: string[][] = [
    ["Laporan Penjualan Italian Bracelet"],
    ["Periode", report.period],
    [],
    ["Laporan Harian (jumlah pesanan)"],
    ["Hari", "Jumlah Pesanan"],
    ...report.dailyData.map((d) => [d.label, String(d.value)]),
    [],
    ["Laporan Bulanan (Rp juta)"],
    ["Bulan", "Penjualan (Rp juta)"],
    ...report.monthlyData.map((d) => [d.label, String(d.value)]),
    [],
    ["Laporan per Kategori Komponen"],
    ["Kategori", "Persentase (%)"],
    ...report.categories.map((c) => [c.name, String(c.percent)]),
    [],
    ["Charm Terlaris"],
    ["Nama Charm", "Terjual"],
    ...report.topCharms.map((c) => [c.name, String(c.sold)]),
  ];

  return rows
    .map((row) =>
      row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(sep)
    )
    .join("\r\n");
}

export default function LaporanPage() {
  const [report, setReport] = useState<ReportSummary>(EMPTY_REPORT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/reports/summary", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ReportSummary | null) => {
        if (!cancelled && data) setReport(data);
      })
      .catch((err) => console.error("Gagal memuat laporan:", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownload = () => {
    const blob = new Blob(["\uFEFF" + buildCsv(report)], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);

    const slug = report.period.toLowerCase().replace(/\s+/g, "-");
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-penjualan-${slug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className={dash.dash}>
      <Sidebar />
      <main className={dash.main}>
        <header className={dash.top}>
          <h1>Laporan Penjualan</h1>
          <div className={styles.actions}>
            <div className={styles.period}>{report.period}</div>
            <button className={styles.btn} onClick={handleDownload}>
              Unduh laporan
            </button>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.card}>
            <h3 className={styles.cardTitle}>
              Laporan Harian (jumlah pesanan) {loading ? "• Memuat..." : ""}
            </h3>
            <BarChart
              data={report.dailyData}
              maxHeight={200}
              chartClass={styles.chartDaily}
            />
          </section>

          <div className={styles.grid2}>
            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Laporan Bulanan (Rp juta)</h3>
              <BarChart
                data={report.monthlyData}
                maxHeight={165}
                chartClass={styles.chartMonthly}
                small
              />
            </section>

            <section className={styles.card}>
              <h3 className={styles.cardTitle}>
                Laporan per Kategori Komponen
              </h3>
              {report.categories.length === 0 ? (
                <p className={dash.empty}>Belum ada transaksi komponen.</p>
              ) : (
                report.categories.map((c) => (
                  <div key={c.name} className={styles.cat}>
                    <div className={styles.catRow}>
                      <span>{c.name}</span>
                      <span>{c.percent}%</span>
                    </div>
                    <div className={styles.track}>
                      <div
                        className={styles.fill}
                        style={{ width: `${c.percent}%` }}
                      />
                    </div>
                  </div>
                ))
              )}

              <div className={styles.sub}>Charm terlaris</div>
              {report.topCharms.length === 0 ? (
                <p className={dash.empty}>Belum ada data penjualan.</p>
              ) : (
                report.topCharms.map((c) => (
                  <div key={c.name} className={styles.item}>
                    <div className={styles.thumb}>
                      {c.image ? (
                        <img
                          src={c.image}
                          alt={c.name}
                          width={36}
                          height={36}
                          style={{ objectFit: "contain" }}
                        />
                      ) : (
                        c.icon
                      )}
                    </div>
                    <div>
                      <b>{c.name}</b>
                      <small>{c.sold} terjual</small>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}