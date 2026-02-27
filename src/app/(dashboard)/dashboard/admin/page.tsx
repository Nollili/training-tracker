import { requireAdmin } from "@/lib/auth/current-user";

export default async function AdminPage() {
  const user = await requireAdmin();

  return (
    <main>
      <h1>Admin Panel</h1>
      <p>Admin access granted for {user.email}.</p>
    </main>
  );
}
