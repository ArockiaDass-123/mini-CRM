import { Router } from "express";
import {
  createLead,
  listLeads,
  softDeleteLead,
  updateLead,
} from "../controllers/leadController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.route("/").get(listLeads).post(createLead);
router.route("/:id").put(updateLead).delete(softDeleteLead);

export default router;
