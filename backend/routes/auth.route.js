import { Router } from "express";

import {
  getLogedInUser,
  logout,
  signin,
  signup,
} from "../controllers/auth.controller.js";

import { auth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/signout", auth, logout);
router.get("/me", auth, getLogedInUser);

export default router;
