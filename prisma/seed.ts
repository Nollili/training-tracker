import { PrismaClient, SessionType, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const USER_SEEDS: Array<{ email: string; role: UserRole }> = [
  { email: "admin@performancelab.local", role: UserRole.admin },
  { email: "ops-admin@performancelab.local", role: UserRole.admin },
  { email: "ava.athlete@performancelab.local", role: UserRole.athlete },
  { email: "liam.athlete@performancelab.local", role: UserRole.athlete },
  { email: "maya.athlete@performancelab.local", role: UserRole.athlete },
  { email: "noah.athlete@performancelab.local", role: UserRole.athlete }
];

const SESSION_TYPES: SessionType[] = [
  SessionType.STA,
  SessionType.DNF,
  SessionType.DYNB,
  SessionType.RUN,
  SessionType.GYM
];

const SESSION_COUNT = 60;
const DAYS_BACK = 90;

const SESSION_NOTES: Record<SessionType, string[]> = {
  STA: ["Clean turns", "Strong finish", "Relaxed pacing", "Good breath control", "Consistent form"],
  DNF: ["Equalization felt smooth", "Good bottom phase", "Steady descent", "Comfortable depth", "Controlled ascent"],
  DYNB: ["Long glide phase", "Efficient kick cadence", "Improved streamlining", "Good lane turns", "Balanced effort"],
  RUN: ["Tempo effort", "Negative split", "Easy aerobic day", "Interval set", "Hill-focused session"],
  GYM: ["Lower body strength", "Core stability work", "Upper body focus", "Mobility and control", "Power session"]
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 1): number {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}

function randomItem<T>(values: T[]): T {
  return values[randomInt(0, values.length - 1)];
}

function randomDateInLastDays(days: number): Date {
  const now = Date.now();
  const start = now - days * 24 * 60 * 60 * 1000;
  const timestamp = randomInt(start, now);
  return new Date(timestamp);
}

function performanceByType(type: SessionType): number {
  switch (type) {
    case SessionType.STA:
      return randomInt(60, 300);
    case SessionType.DNF:
      return randomFloat(20, 150, 1);
    case SessionType.DYNB:
      return randomFloat(20, 150, 1);
    case SessionType.RUN:
      return randomInt(100, 10000);
    case SessionType.GYM:
      return randomFloat(1, 10, 1);
    default:
      return 0;
  }
}

async function main() {
  const passwordHash = await hash("ChangeMe123!", 12);

  const users = await Promise.all(
    USER_SEEDS.map((user) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: { role: user.role, passwordHash },
        create: {
          email: user.email,
          role: user.role,
          passwordHash
        }
      }),
    ),
  );

  const userIds = users.map((user) => user.id);
  await prisma.session.deleteMany({
    where: { userId: { in: userIds } }
  });

  const sessions = Array.from({ length: SESSION_COUNT }, () => {
    const type = randomItem(SESSION_TYPES);
    return {
      userId: randomItem(userIds),
      type,
      performanceValue: performanceByType(type),
      date: randomDateInLastDays(DAYS_BACK),
      notes: randomItem(SESSION_NOTES[type])
    };
  });

  await prisma.session.createMany({
    data: sessions
  });

  console.log(`Seeded ${users.length} users and ${sessions.length} sessions.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
