import { Router, type Router as RouterType } from "express";
import { requireAuth } from "../../middleware/auth.js";
import {
  createAddress,
  deleteAddress,
  getProfile,
  listAddresses,
  listSessions,
  revokeOtherSessions,
  revokeSession,
  setDefaultAddress,
  updateAddress,
  updatePassword,
  updatePreferences,
  updateProfile,
} from "./account.controller.js";

export const accountRouter: RouterType = Router();

accountRouter.use(requireAuth);

accountRouter.get("/profile", getProfile);
accountRouter.patch("/profile", updateProfile);
accountRouter.patch("/preferences", updatePreferences);
accountRouter.patch("/password", updatePassword);

accountRouter.get("/sessions", listSessions);
accountRouter.post("/sessions/revoke-others", revokeOtherSessions);
accountRouter.delete("/sessions/:sessionId", revokeSession);

accountRouter.get("/addresses", listAddresses);
accountRouter.post("/addresses", createAddress);
accountRouter.patch("/addresses/:addressId", updateAddress);
accountRouter.patch("/addresses/:addressId/default", setDefaultAddress);
accountRouter.delete("/addresses/:addressId", deleteAddress);
