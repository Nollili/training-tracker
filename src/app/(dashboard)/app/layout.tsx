import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth/current-user";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import styles from "@/app/(dashboard)/app/app-layout.module.css";

type AppLayoutProps = {
  children: ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
  const user = await requireUser();

  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.content}>
        <Topbar email={user.email} role={user.role} />
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
