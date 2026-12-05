import type { NextFunction, Response } from "express";
import type { AuthRequest } from "../../middleware/auth.js";
import {
  changeAccountPassword,
  createAccountAddress,
  deleteAccountAddress,
  getAccountProfile,
  getActiveSessions,
  revokeAccountSession,
  revokeOtherAccountSessions,
  setDefaultAccountAddress,
  updateAccountAddress,
  updateAccountPreferences,
  updateAccountProfile,
} from "./account.service.js";
import {
  changePasswordSchema,
  createAddressSchema,
  updateAddressSchema,
  updatePreferencesSchema,
  updateProfileSchema,
} from "./account.schema.js";

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const account = await getAccountProfile(req.user!.userId);
    if (!account) {
      res.status(404).json({ error: "Account not found" });
      return;
    }
    const { addresses, ...user } = account;
    res.json({ user, addresses });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const input = updateProfileSchema.parse(req.body);
    const account = await updateAccountProfile(req.user!.userId, input);
    const { addresses, ...user } = account;
    res.json({ user, addresses });
  } catch (error) {
    next(error);
  }
}

export async function updatePreferences(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const input = updatePreferencesSchema.parse(req.body);
    const preferences = await updateAccountPreferences(req.user!.userId, input);
    res.json({ preferences });
  } catch (error) {
    next(error);
  }
}

export async function updatePassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const input = changePasswordSchema.parse(req.body);
    const result = await changeAccountPassword(
      req.user!.userId,
      req.user!.sessionId,
      input,
    );
    res.json({ message: "Password updated", ...result });
  } catch (error) {
    if (error instanceof Error && error.message === "CURRENT_PASSWORD_INVALID") {
      res.status(400).json({ error: "Your current password is incorrect" });
      return;
    }
    next(error);
  }
}

export async function listSessions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const sessions = await getActiveSessions(req.user!.userId);
    res.json({ sessions, currentSessionId: req.user!.sessionId });
  } catch (error) {
    next(error);
  }
}

export async function revokeSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const sessionId = req.params.sessionId;
    if (typeof sessionId !== "string" || !sessionId) {
      res.status(400).json({ error: "Session ID is required" });
      return;
    }
    if (sessionId === req.user!.sessionId) {
      res.status(400).json({ error: "Use Sign Out to end the current session" });
      return;
    }

    const revoked = await revokeAccountSession(
      req.user!.userId,
      sessionId,
      req.user!.sessionId,
    );
    if (!revoked) {
      res.status(404).json({ error: "Active session not found" });
      return;
    }
    res.json({ message: "Session signed out" });
  } catch (error) {
    next(error);
  }
}

export async function revokeOtherSessions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const count = await revokeOtherAccountSessions(
      req.user!.userId,
      req.user!.sessionId,
    );
    res.json({ message: "Other sessions signed out", revokedCount: count });
  } catch (error) {
    next(error);
  }
}

export async function listAddresses(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const account = await getAccountProfile(req.user!.userId);
    res.json({ addresses: account?.addresses ?? [] });
  } catch (error) {
    next(error);
  }
}

export async function createAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const input = createAddressSchema.parse(req.body);
    const address = await createAccountAddress(req.user!.userId, input);
    res.status(201).json({ address });
  } catch (error) {
    next(error);
  }
}

export async function updateAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const addressId = req.params.addressId;
    if (typeof addressId !== "string" || !addressId) {
      res.status(400).json({ error: "Address ID is required" });
      return;
    }

    const input = updateAddressSchema.parse(req.body);
    const address = await updateAccountAddress(req.user!.userId, addressId, input);
    if (!address) {
      res.status(404).json({ error: "Address not found" });
      return;
    }
    res.json({ address });
  } catch (error) {
    next(error);
  }
}

export async function setDefaultAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const addressId = req.params.addressId;
    if (typeof addressId !== "string" || !addressId) {
      res.status(400).json({ error: "Address ID is required" });
      return;
    }

    const address = await setDefaultAccountAddress(req.user!.userId, addressId);
    if (!address) {
      res.status(404).json({ error: "Address not found" });
      return;
    }
    res.json({ address });
  } catch (error) {
    next(error);
  }
}

export async function deleteAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const addressId = req.params.addressId;
    if (typeof addressId !== "string" || !addressId) {
      res.status(400).json({ error: "Address ID is required" });
      return;
    }

    const deleted = await deleteAccountAddress(req.user!.userId, addressId);
    if (!deleted) {
      res.status(404).json({ error: "Address not found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
