"use client";

import { FormEvent, useEffect, useState } from "react";
import styles from "@/app/dashboard/dashboard.module.css";
import type { Order } from "@/types/order";
import Sidebar from "@/components/dashboard/Sidebar";
import Modal from "@/components/dashboard/Modal";
import OrderDetail from "@/components/dashboard/OrderDetail";
import OrdersListTable from "@/components/pesanan/OrderListTable";
import OrderStatusForm from "@/components/pesanan/OrderStatusForm";

const TABS = ["Semua", "Baru", "Diproses", "Selesai"];

const PILL_CLASS: Record<string, string> = {
  Semua: styles.pillAll,
  Baru: styles.pillBaru,
  Diproses: styles.pillProses,
  Selesai: styles.pillSelesai,
};

type ProductOption = {
  id: number;
  name: string;
  price: number;
  stock: number;
};

export default function PesananPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("Semua");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // State modal tambah pesanan
  const [showAdd, setShowAdd] = useState(false);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("Transfer BCA");
  const [productId, setProductId] = useState<string>("");
  const [qty, setQty] = useState<string>("1");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await fetch("/api/orders", { credentials: "include" });
      if (!res.ok) return;
      const json = await res.json();
      // Backend sudah mengirim data dalam bentuk yang siap dipakai tampilan
      // (id, name, date, item, total, status, phone, address, payment, charms),
      // jadi tidak perlu diubah lagi di sini.
      const list: Order[] = Array.isArray(json?.data) ? json.data : [];
      setOrders(list);
    } finally {
      setLoading(false);
    }
  }

  async function loadProducts() {
    try {
      const res = await fetch("/api/products?limit=100", {
        credentials: "include",
      });
      if (!res.ok) return;
      const json = await res.json();
      const list: ProductOption[] = Array.isArray(json?.data) ? json.data : [];
      setProducts(list);
      if (list.length > 0) {
        setProductId((prev) => prev || String(list[0].id));
      }
    } catch {
      // abaikan jika gagal ambil opsi produk
    }
  }

  useEffect(() => {
    loadOrders();
    loadProducts();
  }, []);

  const selected = orders.find((o) => o.id === selectedId) ?? null;

  const filtered = orders.filter((o) => {
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.name.toLowerCase().includes(q);
    const matchTab = tab === "Semua" || o.status === tab;
    return matchQuery && matchTab;
  });

  function countOf(t: string) {
    if (t === "Semua") return orders.length;
    return orders.filter((o) => o.status === t).length;
  }

  async function handleSaveStatus(status: string) {
    if (!selectedId) return;
    const res = await fetch(`/api/orders/${selectedId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      window.alert(err?.message ?? "Gagal mengubah status pesanan.");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === selectedId ? { ...o, status } : o))
    );
  }

  async function handleDeleteOrder() {
    if (!selectedId) return;
    if (!window.confirm(`Yakin ingin menghapus pesanan #${selectedId}?`)) return;

    const res = await fetch(`/api/orders/${selectedId}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      window.alert(data?.message ?? "Gagal menghapus pesanan.");
      return;
    }

    setOrders((prev) => prev.filter((o) => o.id !== selectedId));
    setSelectedId(null);
    await loadProducts();
  }

  async function handleCreateOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    const qtyNum = Number(qty);
    if (!customerName.trim()) {
      setFormError("Nama pelanggan wajib diisi.");
      return;
    }
    if (!productId) {
      setFormError("Pilih komponen terlebih dahulu.");
      return;
    }
    if (!Number.isInteger(qtyNum) || qtyNum <= 0) {
      setFormError("Jumlah minimal 1.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone: phone.trim() || undefined,
          address: address.trim() || undefined,
          payment,
          items: [{ product_id: Number(productId), qty: qtyNum }],
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setFormError(data?.message ?? "Gagal menambahkan pesanan.");
        return;
      }

      setCustomerName("");
      setPhone("");
      setAddress("");
      setQty("1");
      setShowAdd(false);
      await loadOrders();
      await loadProducts();
    } catch {
      setFormError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (selectedId) setSelectedId(null);
      else setShowAdd(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  return (
    <div className={styles.dash}>
      <Sidebar />
      <main className={styles.main}>
        <header className={`${styles.toolbar} ${styles.toolbarTight}`}>
          <h1>Manajemen Pesanan</h1>
          <div className={styles.toolbarActions}>
            <input
              className={`${styles.search} ${styles.searchWide}`}
              type="search"
              placeholder="Cari ID atau pelanggan"
              aria-label="Cari pesanan"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => {
                setFormError("");
                loadProducts();
                setShowAdd(true);
              }}
            >
              + Tambah pesanan
            </button>
          </div>
        </header>

        <div className={styles.pills}>
          {TABS.map((t) => (
            <button
              key={t}
              className={`${styles.pill} ${PILL_CLASS[t]} ${
                tab === t ? styles.pillActive : ""
              }`}
              onClick={() => setTab(t)}
            >
              {t} {countOf(t)}
            </button>
          ))}
        </div>

        <section className={styles.card}>
          {loading ? (
            <p className={styles.empty}>Memuat pesanan...</p>
          ) : filtered.length === 0 ? (
            <p className={styles.empty}>Pesanan tidak ditemukan.</p>
          ) : (
            <OrdersListTable
              list={filtered}
              onDetail={(o) => setSelectedId(o.id)}
            />
          )}
        </section>
      </main>

      {selected && (
        <Modal title={`Detail ${selected.id}`} onClose={() => setSelectedId(null)}>
          <OrderDetail order={selected} />
          <OrderStatusForm
            key={`${selected.id}-${selected.status}`}
            current={selected.status}
            onSave={handleSaveStatus}
          />
          <div className={styles.dActions}>
            <button
              type="button"
              className={styles.btnDanger}
              onClick={handleDeleteOrder}
            >
              Hapus Pesanan
            </button>
          </div>
        </Modal>
      )}

      {showAdd && (
        <Modal title="Tambah Pesanan Baru" onClose={() => setShowAdd(false)}>
          <form className={styles.fForm} onSubmit={handleCreateOrder} noValidate>
            <label className={styles.fLabel} htmlFor="oCustomer">
              Nama pelanggan
            </label>
            <input
              id="oCustomer"
              className={styles.fInput}
              placeholder="Contoh: Syafrina"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />

            <div className={styles.dGrid}>
              <div className={styles.dCol}>
                <label className={styles.fLabel} htmlFor="oPhone">
                  No. HP
                </label>
                <input
                  id="oPhone"
                  className={styles.fInput}
                  placeholder="0812..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className={styles.dCol}>
                <label className={styles.fLabel} htmlFor="oPayment">
                  Pembayaran
                </label>
                <select
                  id="oPayment"
                  className={styles.fInput}
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                >
                  <option>Transfer BCA</option>
                  <option>QRIS</option>
                  <option>COD</option>
                  <option>Transfer Mandiri</option>
                </select>
              </div>
            </div>

            <label className={styles.fLabel} htmlFor="oAddress">
              Alamat pengiriman
            </label>
            <input
              id="oAddress"
              className={styles.fInput}
              placeholder="Contoh: Jl. Soekarno Hatta, Malang"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <div className={styles.dGrid}>
              <div className={styles.dCol}>
                <label className={styles.fLabel} htmlFor="oProduct">
                  Komponen / Charm
                </label>
                <select
                  id="oProduct"
                  className={styles.fInput}
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stok: {p.stock})
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.dCol}>
                <label className={styles.fLabel} htmlFor="oQty">
                  Jumlah
                </label>
                <input
                  id="oQty"
                  type="number"
                  min="1"
                  className={styles.fInput}
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>
            </div>

            {formError && <p className={styles.fError}>{formError}</p>}

            <div className={styles.dActions}>
              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={submitting}
              >
                {submitting ? "Menyimpan..." : "Simpan Pesanan"}
              </button>
              <button
                type="button"
                className={styles.btnGhost}
                onClick={() => setShowAdd(false)}
              >
                Batal
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}