"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/app/dashboard/dashboard.module.css";
import { menu } from "@/lib/data";
import LogoutButton from "./LogoutButton";

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
      <div className={styles.mobileTopbar}>
        <div className={styles.brand}>ITALIAN BRACELET</div>
        <button
          type="button"
          className={styles.menuToggle}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      <div
        className={styles.drawerBody}
        style={open ? { display: "flex" } : undefined}
      >
        <nav className={styles.nav}>
          {menu.map((m) => {
            const isActive =
              pathname === m.href || pathname.startsWith(m.href + "/");
            return (
              <Link
                key={m.href}
                href={m.href}
                className={isActive ? styles.active : ""}
                style={{ color: isActive ? undefined : "#ffffff" }}
                onClick={() => setOpen(false)}
              >
                {m.label}
              </Link>
            );
          })}
        </nav>
        <LogoutButton />
      </div>
    </aside>
  );
}