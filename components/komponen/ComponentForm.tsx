"use client";

import { useRef, useState, FormEvent } from "react";
import styles from "@/app/dashboard/dashboard.module.css";
import type { Komponen } from "@/types/komponen";
import ImageEnhancer from "./ImageEnhancer";

type ComponentFormProps = {
  onSubmit: (
    data: Omit<Komponen, "id">,
    imageFile: File | null
  ) => void | Promise<void>;
  onCancel: () => void;
};

export default function ComponentForm({ onSubmit, onCancel }: ComponentFormProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Charm");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false); // penjaga instan: klik kedua langsung ditolak

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (savingRef.current) return;

    const priceNum = Number(price);
    const stockNum = Number(stock);

    if (!name.trim()) {
      setError("Nama komponen wajib diisi.");
      return;
    }
    if (!price || Number.isNaN(priceNum) || priceNum <= 0) {
      setError("Harga harus berupa angka lebih dari 0.");
      return;
    }
    if (stock === "" || Number.isNaN(stockNum) || stockNum < 0) {
      setError("Stok harus berupa angka 0 atau lebih.");
      return;
    }

    setError("");
    savingRef.current = true;
    setSaving(true);
    try {
      await onSubmit(
        { name: name.trim(), category, price: priceNum, stock: stockNum },
        imageFile
      );
    } catch (err) {
      console.error(err);
      setError("Gagal menyimpan komponen. Coba lagi.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <form className={styles.fForm} onSubmit={handleSubmit} noValidate>
      <label className={styles.fLabel} htmlFor="kName">Nama komponen</label>
      <input
        id="kName"
        className={styles.fInput}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Contoh: Bunga Matahari"
        disabled={saving}
      />

      <label className={styles.fLabel} htmlFor="kCat">Kategori</label>
      <select
        id="kCat"
        className={styles.fInput}
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        disabled={saving}
      >
        <option>Charm</option>
        <option>Tali</option>
        <option>Pengait</option>
      </select>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label className={styles.fLabel} htmlFor="kPrice">Harga (Rp)</label>
          <input
            id="kPrice"
            type="number"
            min="0"
            className={styles.fInput}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="25000"
            disabled={saving}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label className={styles.fLabel} htmlFor="kStock">Stok</label>
          <input
            id="kStock"
            type="number"
            min="0"
            className={styles.fInput}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="40"
            disabled={saving}
          />
        </div>
      </div>

      <span className={styles.fLabel}>Foto (opsional)</span>
      <ImageEnhancer onChange={setImageFile} />

      {error && <p className={styles.fError}>{error}</p>}

      <div className={styles.fActions}>
        <button
          type="button"
          className={styles.btnGhost}
          onClick={onCancel}
          disabled={saving}
        >
          Batal
        </button>
        <button type="submit" className={styles.btnPrimary} disabled={saving}>
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  );
}