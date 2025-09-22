import { Router } from "express";
import {
  followUnfollowUser,
  getUserByUsername,
  sagestedUser,
  updateUserDetals,
} from "../controllers/user.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = Router();

router.put("/update", auth, updateUserDetals);
router.get("/sagest", auth, sagestedUser);
router.get("/:username", auth, getUserByUsername);
router.post("/folow/:id", auth, followUnfollowUser);

export default router;
