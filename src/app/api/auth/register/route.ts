import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setAuthCookies } from "@/lib/auth/cookies";
import { issueSessionTokens } from "@/lib/auth/session";
import { isUserRole, validateEmail, validatePassword } from "@/lib/auth/validation";

type RegisterBody = {
  email?: string;
  password?: string;
  role?: string;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as RegisterBody | null;

  if (!body?.email || !body.password || !body.role) {
    return NextResponse.json({ error: "Email, password, and role are required." }, { status: 400 });
  }

  const email = body.email.toLowerCase().trim();
  if (!validateEmail(email)) {
    return NextResponse.json({ error: "Invalid email format." }, { status: 400 });
  }

  if (!validatePassword(body.password)) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  if (!isUserRole(body.role)) {
    return NextResponse.json({ error: "Role must be admin or athlete." }, { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hash(body.password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: body.role
    },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  const tokens = await issueSessionTokens(user.id, user.role);
  const response = NextResponse.json({ user }, { status: 201 });
  setAuthCookies(response, tokens);

  return response;
}
