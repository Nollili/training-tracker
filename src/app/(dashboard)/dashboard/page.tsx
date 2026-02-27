import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { requireUser } from "@/lib/auth/current-user";

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Welcome, {user.email}</p>
      <p>Role: {user.role}</p>
      <p>
        <Link href="/app">Go to /app</Link>
      </p>
      {user.role === "admin" ? (
        <p>
          <Link href="/dashboard/admin">Go to admin panel</Link>
        </p>
      ) : null}
      <LogoutButton />
    </main>
  );
}
