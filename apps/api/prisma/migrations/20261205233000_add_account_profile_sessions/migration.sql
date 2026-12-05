ALTER TABLE "users"
  ADD COLUMN "avatarUrl" TEXT,
  ADD COLUMN "emailOrderUpdates" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "smsOrderUpdates" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "marketingEmails" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "user_sessions" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "userAgent" TEXT,
  "ipAddress" TEXT,
  "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "user_sessions_userId_revokedAt_expiresAt_idx"
  ON "user_sessions"("userId", "revokedAt", "expiresAt");

ALTER TABLE "user_sessions"
  ADD CONSTRAINT "user_sessions_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
