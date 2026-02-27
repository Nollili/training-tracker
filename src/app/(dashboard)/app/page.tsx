import styles from "@/app/(dashboard)/app/app-layout.module.css";

export default function AppDashboardPage() {
  return (
    <section className={styles.pageCard}>
      <h1>Dashboard Overview</h1>
      <p>Overview widgets and performance trends will be rendered here.</p>
    </section>
  );
}
