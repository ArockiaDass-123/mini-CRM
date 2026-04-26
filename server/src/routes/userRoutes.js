import { Router } from "express";
import { listUsers } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", protect, listUsers);

export default router;
