"use client";

import styles from "@/app/dashboard/dashboard.module.css";
import type { Order } from "@/types/order";
import { komponenList } from "@/lib/komponen-data";
import StatusBadge from "@/components/dashboard/StatusBadge";

type OrdersListTableProps = {
  list: Order[];
  onDetail: (o: Order) => void;
};

type CharmWithOptionalImage = {
  name: string;
  qty: number;
  image?: string;
  image_url?: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000";

function resolveImage(charm: CharmWithOptionalImage) {
  const raw = (charm.image_url || charm.image || "").trim();
  if (raw) {
    if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
      return raw;
    }
    return `${API_BASE}/uploads/${raw}`;
  }
  return komponenList.find((k) => k.name === charm.name)?.image;
}

function CharmThumbs({ order }: { order: Order }) {
  const charms = order.charms as CharmWithOptionalImage[];
  const thumbs = charms.flatMap((c) => {
    const resolvedSrc = resolveImage(c);
    return Array.from({ length: c.qty }, (_, i) => ({
      key: `${c.name}-${i}`,
      name: c.name,
      src: resolvedSrc,
    }));
  });

  return (
    <div className={styles.charmCell}>
      {thumbs.map((t) => (
        <span key={t.key} className={styles.charmThumb} title={t.name}>
          {t.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={t.src} alt={t.name} />
          ) : (
            t.name.charAt(0)
          )}
        </span>
      ))}
      <span className={styles.charmCount}>{order.item}</span>
    </div>
  );
}

export default function OrdersListTable({ list, onDetail }: OrdersListTableProps) {
  return (
    <div className={styles.tableWrap}>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Pelanggan</th>
            <th>Tanggal</th>
            <th>Charm</th>
            <th>Total</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.name}</td>
              <td>{o.date}</td>
              <td>
                <CharmThumbs order={o} />
              </td>
              <td>{o.total}</td>
              <td>
                <StatusBadge status={o.status} />
              </td>
              <td>
                <button
                  className={`${styles.detail} ${styles.linkBtn}`}
                  onClick={() => onDetail(o)}
                >
                  Detail
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

