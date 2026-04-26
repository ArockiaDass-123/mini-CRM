import { Router } from "express";
import {
  createCompany,
  getCompanyDetails,
  listCompanies,
} from "../controllers/companyController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.route("/").get(listCompanies).post(createCompany);
router.get("/:id", getCompanyDetails);

export default router;
