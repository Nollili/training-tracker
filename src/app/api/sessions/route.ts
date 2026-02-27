import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_COOKIE_NAME } from "@/lib/auth/constants";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { prisma } from "@/lib/prisma";
import { createSessionServerSchema } from "@/lib/validation/session";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const auth = await verifyAccessToken(token);
  if (!auth) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = createSessionServerSchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid request payload",
        fieldErrors: parsed.error.flatten().fieldErrors
      },
      { status: 400 },
    );
  }

  const created = await prisma.session.create({
    data: {
      userId: auth.sub,
      date: parsed.data.date,
      type: parsed.data.type,
      performanceValue: parsed.data.performanceValue,
      notes: parsed.data.notes
    },
    select: {
      id: true,
      userId: true,
      type: true,
      performanceValue: true,
      date: true,
      notes: true
    }
  });

  return NextResponse.json(
    {
      session: {
        ...created,
        date: created.date.toISOString()
      }
    },
    { status: 201 },
  );
}
