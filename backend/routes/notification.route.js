import { Router } from "express";
import { auth } from "../middlewares/auth.middleware.js";
import {
  deleteNotifications,
  getNotifications,
} from "../controllers/notification.contoller.js";

const router = Router();

router.get("/", auth, getNotifications);
router.delete("/", auth, deleteNotifications);

export default router;
