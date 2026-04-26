import mongoose from "mongoose";
import { Company } from "../models/Company.js";
import { Lead } from "../models/Lead.js";

export async function createCompany(req, res) {
  const { name, industry, location } = req.body;
  if (!name || !industry || !location) {
    return res.status(400).json({ message: "All company fields are required" });
  }

  const company = await Company.create({ name, industry, location });
  res.status(201).json(company);
}

export async function listCompanies(req, res) {
  const companies = await Company.find().sort({ name: 1 });
  res.json(companies);
}

export async function getCompanyDetails(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid company id" });
  }

  const company = await Company.findById(id);
  if (!company) {
    return res.status(404).json({ message: "Company not found" });
  }

  const leads = await Lead.find({ company: id, deletedAt: null })
    .populate("assignedTo", "name email")
    .sort({ createdAt: -1 });

  res.json({ company, leads });
}
