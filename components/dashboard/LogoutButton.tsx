"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import styles from "@/app/dashboard/dashboard.module.css";
import Modal from "./Modal";

export default function LogoutButton() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);

 const handleLogout = async () => {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } finally {
    document.cookie = "token=; path=/; max-age=0";
    window.location.href = "/login";
  }
};

  return (
    <>
      <button
        type="button"
        className={styles.logout}
        onClick={() => setShowConfirm(true)}
      >
        Logout
      </button>

      {showConfirm &&
        createPortal(
          <Modal title="Logout" onClose={() => setShowConfirm(false)}>
            <p>Anda Yakin Untuk Logout?</p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 12,
                marginTop: 16,
              }}
            >
              <button
                type="button"
                className={styles.btnGhost}
                onClick={() => setShowConfirm(false)}
              >
                Tidak
              </button>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={handleLogout}
              >
                Iya
              </button>
            </div>
          </Modal>,
          document.body
        )}
    </>
  );
}