-- Add nullable first so existing rows can be backfilled safely.
ALTER TABLE "users"
ADD COLUMN "passwordHash" TEXT;

-- Backfill existing users with a temporary known dev password hash: ChangeMe123!
UPDATE "users"
SET "passwordHash" = '$2a$12$uAOtgyi7N1vlIMOk/YcMJOLgB/iYj2t9dSePNC.PH5Z/gv0u7KhdW'
WHERE "passwordHash" IS NULL;

-- Enforce non-null after backfill.
ALTER TABLE "users"
ALTER COLUMN "passwordHash" SET NOT NULL;

CREATE TABLE "auth_sessions" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "refreshTokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "auth_sessions_refreshTokenHash_key" ON "auth_sessions"("refreshTokenHash");
CREATE INDEX "auth_sessions_userId_idx" ON "auth_sessions"("userId");
CREATE INDEX "auth_sessions_expiresAt_idx" ON "auth_sessions"("expiresAt");

ALTER TABLE "auth_sessions"
ADD CONSTRAINT "auth_sessions_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
