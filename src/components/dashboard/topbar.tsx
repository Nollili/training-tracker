"use client";

import { useState } from "react";
import styles from "@/components/dashboard/topbar.module.css";

type TopbarProps = {
  email: string;
  role: string;
};

export function Topbar({ email, role }: TopbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button className={styles.control} type="button">
          Org: PerformanceLab (placeholder)
        </button>
      </div>

      <div className={styles.right}>
        <button className={styles.control} type="button" aria-label="Notifications">
          Notifications
        </button>

        <div className={styles.profileMenu}>
          <button className={styles.control} type="button" onClick={() => setOpen((value) => !value)}>
            Profile
          </button>

          {open ? (
            <div className={styles.dropdown}>
              <p className={styles.email}>{email}</p>
              <p className={styles.muted}>Role: {role}</p>
              <p className={styles.muted}>Profile menu placeholder</p>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
