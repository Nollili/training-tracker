import { requireUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/prisma";
import { SessionsClient } from "@/components/sessions/SessionsClient";

export default async function AppSessionsPage() {
  const user = await requireUser();

  const sessions = await prisma.session.findMany({
    where: { userId: user.id },
    orderBy: { date: "desc" },
    select: {
      id: true,
      type: true,
      performanceValue: true,
      date: true,
      notes: true
    }
  });

  return (
    <SessionsClient
      initialSessions={sessions.map((session) => ({
        ...session,
        date: session.date.toISOString()
      }))}
    />
  );
}
