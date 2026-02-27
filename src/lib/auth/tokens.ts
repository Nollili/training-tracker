import { SignJWT, jwtVerify } from "jose";
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS } from "@/lib/auth/constants";

type AuthRole = "admin" | "athlete";

type AuthTokenPayload = {
  sub: string;
  role: AuthRole;
  sessionId: string;
  type: "access" | "refresh";
};

const encoder = new TextEncoder();

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required for authentication.`);
  }
  return value;
}

function getAccessSecret(): Uint8Array {
  return encoder.encode(requiredEnv("ACCESS_TOKEN_SECRET"));
}

function getRefreshSecret(): Uint8Array {
  return encoder.encode(requiredEnv("REFRESH_TOKEN_SECRET"));
}

export async function signAccessToken(payload: { userId: string; role: AuthRole; sessionId: string }): Promise<string> {
  return new SignJWT({ role: payload.role, sessionId: payload.sessionId, type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_SECONDS}s`)
    .sign(getAccessSecret());
}

export async function signRefreshToken(payload: { userId: string; role: AuthRole; sessionId: string }): Promise<string> {
  return new SignJWT({ role: payload.role, sessionId: payload.sessionId, type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TOKEN_TTL_SECONDS}s`)
    .sign(getRefreshSecret());
}

export async function verifyAccessToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAccessSecret());
    if (payload.type !== "access") {
      return null;
    }
    if (!payload.sub || !payload.role || !payload.sessionId) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role as AuthRole,
      sessionId: payload.sessionId as string,
      type: "access"
    };
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecret());
    if (payload.type !== "refresh") {
      return null;
    }
    if (!payload.sub || !payload.role || !payload.sessionId) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role as AuthRole,
      sessionId: payload.sessionId as string,
      type: "refresh"
    };
  } catch {
    return null;
  }
}
