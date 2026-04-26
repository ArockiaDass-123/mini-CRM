import mongoose from "mongoose";
import { Lead, leadStatuses } from "../models/Lead.js";

function buildLeadFilter(query) {
  const filter = { deletedAt: null };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { email: { $regex: query.search, $options: "i" } },
      { phone: { $regex: query.search, $options: "i" } },
    ];
  }

  return filter;
}

export async function listLeads(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.max(Number(req.query.limit) || 10, 1);
  const filter = buildLeadFilter(req.query);

  const [items, total] = await Promise.all([
    Lead.find(filter)
      .populate("assignedTo", "name email")
      .populate("company", "name industry location")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  res.json({
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
    statuses: leadStatuses,
  });
}

export async function createLead(req, res) {
  const { name, email, phone, status, assignedTo, company } = req.body;
  if (!name || !email || !phone || !assignedTo || !company) {
    return res.status(400).json({ message: "All lead fields are required" });
  }

  const lead = await Lead.create({
    name,
    email,
    phone,
    status,
    assignedTo,
    company,
  });

  const populated = await Lead.findById(lead._id)
    .populate("assignedTo", "name email")
    .populate("company", "name industry location");

  res.status(201).json(populated);
}

export async function updateLead(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid lead id" });
  }

  const lead = await Lead.findOne({ _id: id, deletedAt: null });
  if (!lead) {
    return res.status(404).json({ message: "Lead not found" });
  }

  const allowedFields = ["name", "email", "phone", "status", "assignedTo", "company"];
  for (const field of allowedFields) {
    if (field in req.body) {
      lead[field] = req.body[field];
    }
  }

  await lead.save();

  const populated = await Lead.findById(lead._id)
    .populate("assignedTo", "name email")
    .populate("company", "name industry location");

  res.json(populated);
}

export async function softDeleteLead(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid lead id" });
  }

  const lead = await Lead.findOne({ _id: id, deletedAt: null });
  if (!lead) {
    return res.status(404).json({ message: "Lead not found" });
  }

  lead.deletedAt = new Date();
  await lead.save();

  res.json({ message: "Lead deleted" });
}
