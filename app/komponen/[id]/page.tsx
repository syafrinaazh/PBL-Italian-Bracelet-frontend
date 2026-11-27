"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import styles from "@/app/dashboard/dashboard.module.css";
import type { Komponen } from "@/types/komponen";
import Sidebar from "@/components/dashboard/Sidebar";
import ComponentDetailForm from "@/components/komponen/ComponentDetailForm";

function mapProductToKomponen(raw: Record<string, unknown>): Komponen {
  const rawImg = typeof raw.image_url === "string" ? raw.image_url : "";
  const image =
    rawImg && rawImg.startsWith("/uploads/")
      ? `http://localhost:4000${rawImg}`
      : rawImg || undefined;

  return {
    id: String(raw.id),
    name: String(raw.name ?? ""),
    category: String(raw.category_name ?? raw.category ?? "Charm"),
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    description: String(raw.description ?? ""),
    image,
    images: image ? [image] : [],
  };
}

export default function DetailKomponenPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<Komponen | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!params?.id) return;
    let cancelled = false;

    async function loadDetail() {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetch(`/api/products/${params.id}`, {
          credentials: "include",
        });
        if (!res.ok) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setItem(mapProductToKomponen(data));
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [params?.id]);

  async function handleSave(updated: Komponen) {
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("name", updated.name);
      formData.append("category", updated.category);
      formData.append("price", String(updated.price));
      formData.append("stock", String(updated.stock));
      formData.append("description", updated.description ?? "");

      if (updated.image && updated.image.startsWith("blob:")) {
        const blobRes = await fetch(updated.image);
        const blob = await blobRes.blob();
        formData.append("image", blob, "upload.jpg");
      }

      const res = await fetch(`/api/products/${params.id}`, {
        method: "PUT",
        credentials: "include",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        window.alert(data?.message ?? "Gagal menyimpan perubahan.");
        return;
      }

      setItem(mapProductToKomponen(data));
      setNotice("Perubahan berhasil disimpan ke database.");
    } catch {
      window.alert("Tidak bisa terhubung ke server.");
    }
  }

  return (
    <div className={styles.dash}>
      <Sidebar />
      <main className={styles.main}>
        <header className={styles.top}>
          <div>
            <Link href="/komponen" className={styles.crumb}>
              ← Manajemen Komponen
            </Link>
            <h1>Detail Komponen</h1>
          </div>
          <div className={styles.admin}>
            <span>Admin Toko</span>
            <div className={styles.avatar}>A</div>
          </div>
        </header>

        {loading ? (
          <section className={styles.card}>
            <p className={styles.empty}>Memuat detail komponen...</p>
          </section>
        ) : notFound || !item ? (
          <section className={styles.card}>
            <p className={styles.empty}>Komponen tidak ditemukan.</p>
          </section>
        ) : (
          <section className={`${styles.card} ${styles.detailCard}`}>
            {notice && <p className={styles.notice}>{notice}</p>}
            <ComponentDetailForm
              item={item}
              onSave={handleSave}
              onCancel={() => router.push("/komponen")}
            />
          </section>
        )}
      </main>
    </div>
  );
}