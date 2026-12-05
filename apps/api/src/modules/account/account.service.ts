import { prisma } from "../../lib/prisma.js";
import { hashPassword, verifyPassword } from "../auth/auth.utils.js";
import type {
  ChangePasswordInput,
  CreateAddressInput,
  UpdateAddressInput,
  UpdatePreferencesInput,
  UpdateProfileInput,
} from "./account.schema.js";

const profileSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatarUrl: true,
  role: true,
  emailOrderUpdates: true,
  smsOrderUpdates: true,
  marketingEmails: true,
  createdAt: true,
  updatedAt: true,
  addresses: {
    orderBy: [{ isDefault: "desc" as const }, { createdAt: "desc" as const }],
  },
};

export async function getAccountProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: profileSelect,
  });
}

export async function updateAccountProfile(userId: string, input: UpdateProfileInput) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.email !== undefined ? { email: input.email?.trim().toLowerCase() || null } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl?.trim() || null } : {}),
    },
    select: profileSelect,
  });
}

export async function updateAccountPreferences(userId: string, input: UpdatePreferencesInput) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.emailOrderUpdates !== undefined
        ? { emailOrderUpdates: input.emailOrderUpdates }
        : {}),
      ...(input.smsOrderUpdates !== undefined
        ? { smsOrderUpdates: input.smsOrderUpdates }
        : {}),
      ...(input.marketingEmails !== undefined
        ? { marketingEmails: input.marketingEmails }
        : {}),
    },
    select: {
      emailOrderUpdates: true,
      smsOrderUpdates: true,
      marketingEmails: true,
    },
  });
}

export async function changeAccountPassword(
  userId: string,
  currentSessionId: string,
  input: ChangePasswordInput,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const validPassword = await verifyPassword(user.password, input.currentPassword);
  if (!validPassword) throw new Error("CURRENT_PASSWORD_INVALID");

  const passwordHash = await hashPassword(input.newPassword);
  const revokedAt = new Date();

  const result = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { password: passwordHash },
    });

    const revoked = await tx.userSession.updateMany({
      where: {
        userId,
        id: { not: currentSessionId },
        revokedAt: null,
      },
      data: { revokedAt },
    });

    return revoked.count;
  });

  return { revokedOtherSessions: result };
}

export async function getActiveSessions(userId: string) {
  return prisma.userSession.findMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      userAgent: true,
      ipAddress: true,
      lastActiveAt: true,
      createdAt: true,
      expiresAt: true,
    },
  });
}

export async function revokeAccountSession(
  userId: string,
  sessionId: string,
  currentSessionId: string,
) {
  if (sessionId === currentSessionId) return false;

  const result = await prisma.userSession.updateMany({
    where: { id: sessionId, userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  return result.count > 0;
}

export async function revokeOtherAccountSessions(userId: string, currentSessionId: string) {
  const result = await prisma.userSession.updateMany({
    where: {
      userId,
      id: { not: currentSessionId },
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });

  return result.count;
}

export async function createAccountAddress(userId: string, input: CreateAddressInput) {
  return prisma.$transaction(async (tx) => {
    const existingCount = await tx.userAddress.count({ where: { userId } });
    const makeDefault = input.isDefault ?? existingCount === 0;

    if (makeDefault) {
      await tx.userAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return tx.userAddress.create({
      data: {
        userId,
        fullName: input.fullName,
        phoneNumber: input.phoneNumber,
        district: input.district,
        thana: input.thana,
        streetAddress: input.streetAddress,
        isDefault: makeDefault,
      },
    });
  });
}

export async function updateAccountAddress(
  userId: string,
  addressId: string,
  input: UpdateAddressInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.userAddress.findFirst({
      where: { id: addressId, userId },
    });
    if (!existing) return null;

    if (input.isDefault === true) {
      await tx.userAddress.updateMany({
        where: { userId, id: { not: addressId } },
        data: { isDefault: false },
      });
    }

    const { isDefault } = input;
    return tx.userAddress.update({
      where: { id: addressId },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.phoneNumber !== undefined ? { phoneNumber: input.phoneNumber } : {}),
        ...(input.district !== undefined ? { district: input.district } : {}),
        ...(input.thana !== undefined ? { thana: input.thana } : {}),
        ...(input.streetAddress !== undefined ? { streetAddress: input.streetAddress } : {}),
        ...(isDefault !== undefined ? { isDefault } : {}),
      },
    });
  });
}

export async function setDefaultAccountAddress(userId: string, addressId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.userAddress.findFirst({
      where: { id: addressId, userId },
      select: { id: true },
    });
    if (!existing) return null;

    await tx.userAddress.updateMany({
      where: { userId },
      data: { isDefault: false },
    });

    return tx.userAddress.update({
      where: { id: addressId },
      data: { isDefault: true },
    });
  });
}

export async function deleteAccountAddress(userId: string, addressId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.userAddress.findFirst({
      where: { id: addressId, userId },
    });
    if (!existing) return false;

    await tx.userAddress.delete({ where: { id: addressId } });

    if (existing.isDefault) {
      const replacement = await tx.userAddress.findFirst({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        select: { id: true },
      });

      if (replacement) {
        await tx.userAddress.update({
          where: { id: replacement.id },
          data: { isDefault: true },
        });
      }
    }

    return true;
  });
}
