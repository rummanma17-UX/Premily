import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";
import { hashPassword, signToken, verifyPassword } from "./auth.utils.js";

async function createSession(userId: string, metadata?: { userAgent?: string; ipAddress?: string }) {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.userSession.create({ data: { id: sessionId, userId, userAgent: metadata?.userAgent ?? null, ipAddress: metadata?.ipAddress ?? null, expiresAt } });
  return sessionId;
}

export async function registerUser(data: RegisterInput, metadata?: { userAgent?: string; ipAddress?: string }) {
  const hashedPassword = await hashPassword(data.password);
  const email =
    data.email && data.email.trim().length > 0
      ? data.email.trim().toLowerCase()
      : null;

  const user = await prisma.user.create({
    data: {
      name: data.name.trim(),
      email,
      phone: data.phone.trim(),
      password: hashedPassword,
      role: data.role,
    },
  });

  const { password: _password, ...safeUser } = user;
  const sessionId = await createSession(user.id, metadata);
  const token = signToken({ userId: user.id, role: user.role, sessionId });
  return { user: safeUser, token };
}

export async function loginUser(data: LoginInput, metadata?: { userAgent?: string; ipAddress?: string }) {
  const rawIdentifier = data.identifier.trim();
  const isPhone = /^01[3-9]\d{8}$/.test(rawIdentifier);

  const user = await prisma.user.findFirst({
    where: isPhone
      ? { phone: rawIdentifier }
      : { email: rawIdentifier.toLowerCase() },
  });

  if (!user || !user.isActive) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const isValid = await verifyPassword(user.password, data.password);
  if (!isValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const sessionId = await createSession(user.id, metadata);
  const token = signToken({ userId: user.id, role: user.role, sessionId });
  const { password: _password, ...safeUser } = user;
  return { user: safeUser, token };
}
