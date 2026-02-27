import { createHash } from "node:crypto";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { REFRESH_TOKEN_TTL_SECONDS } from "@/lib/auth/constants";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "@/lib/auth/tokens";

type SessionTokens = {
  accessToken: string;
  refreshToken: string;
};

function refreshExpiryDate(): Date {
  return new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueSessionTokens(userId: string, role: UserRole): Promise<SessionTokens> {
  const placeholderTokenHash = hashToken(`${userId}-${Date.now()}-${Math.random()}`);

  const session = await prisma.authSession.create({
    data: {
      userId,
      refreshTokenHash: placeholderTokenHash,
      expiresAt: refreshExpiryDate()
    }
  });

  const accessToken = await signAccessToken({ userId, role, sessionId: session.id });
  const refreshToken = await signRefreshToken({ userId, role, sessionId: session.id });

  await prisma.authSession.update({
    where: { id: session.id },
    data: { refreshTokenHash: hashToken(refreshToken) }
  });

  return { accessToken, refreshToken };
}

export async function rotateRefreshSession(refreshToken: string): Promise<SessionTokens | null> {
  const payload = await verifyRefreshToken(refreshToken);
  if (!payload) {
    return null;
  }

  const existingSession = await prisma.authSession.findUnique({
    where: { id: payload.sessionId },
    include: { user: true }
  });

  if (!existingSession) {
    return null;
  }

  const isInvalid =
    existingSession.revokedAt !== null ||
    existingSession.expiresAt <= new Date() ||
    existingSession.refreshTokenHash !== hashToken(refreshToken) ||
    existingSession.userId !== payload.sub;

  if (isInvalid) {
    return null;
  }

  await prisma.authSession.update({
    where: { id: existingSession.id },
    data: { revokedAt: new Date() }
  });

  return issueSessionTokens(existingSession.userId, existingSession.user.role);
}

export async function revokeSessionByRefreshToken(refreshToken: string): Promise<void> {
  const payload = await verifyRefreshToken(refreshToken);
  if (!payload) {
    return;
  }

  await prisma.authSession.updateMany({
    where: {
      id: payload.sessionId,
      userId: payload.sub,
      revokedAt: null
    },
    data: {
      revokedAt: new Date()
    }
  });
}
