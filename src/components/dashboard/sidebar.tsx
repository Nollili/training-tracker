"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import styles from "@/components/dashboard/sidebar.module.css";

const LINKS = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/sessions", label: "Sessions" },
  { href: "/app/settings", label: "Settings" }
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/app") {
    return pathname === "/app";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const sidebarClassName = useMemo(() => {
    return collapsed ? `${styles.sidebar} ${styles.collapsed}` : styles.sidebar;
  }, [collapsed]);

  return (
    <aside className={sidebarClassName}>
      <button
        className={styles.toggle}
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        aria-label="Toggle sidebar"
      >
        {collapsed ? "Expand" : "Collapse"}
      </button>

      <p className={styles.brand}>{collapsed ? "PL" : "PerformanceLab"}</p>

      <nav className={styles.nav} aria-label="App navigation">
        {LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.link} ${isActive(pathname, item.href) ? styles.active : ""}`}
          >
            <span className={styles.label}>{collapsed ? item.label.charAt(0) : item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
