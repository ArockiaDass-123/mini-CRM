import bcrypt from "bcryptjs";
import { Company } from "../models/Company.js";
import { Lead } from "../models/Lead.js";
import { Task } from "../models/Task.js";
import { User } from "../models/User.js";

export async function populateDemoData({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Task.deleteMany({}),
      Lead.deleteMany({}),
      Company.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const existingUsers = await User.countDocuments();
  if (!reset && existingUsers > 0) {
    return false;
  }

  const password = await bcrypt.hash("password123", 10);

  const users = await User.insertMany([
    { name: "John Carter", email: "john@example.com", password },
    { name: "Priya Singh", email: "priya@example.com", password },
    { name: "Ravi Kumar", email: "ravi@example.com", password },
  ]);

  const companies = await Company.insertMany([
    { name: "ABC Corp", industry: "IT", location: "Chennai" },
    { name: "Northwind Health", industry: "Healthcare", location: "Bengaluru" },
    { name: "Sunrise Retail", industry: "Retail", location: "Mumbai" },
  ]);

  const leads = await Lead.insertMany([
    {
      name: "Ravi Shankar",
      email: "ravi.shankar@mail.com",
      phone: "9876543210",
      status: "New",
      assignedTo: users[0]._id,
      company: companies[0]._id,
    },
    {
      name: "Anita Rao",
      email: "anita.rao@mail.com",
      phone: "9876500001",
      status: "Qualified",
      assignedTo: users[1]._id,
      company: companies[1]._id,
    },
    {
      name: "Mohit Jain",
      email: "mohit.jain@mail.com",
      phone: "9898989898",
      status: "Contacted",
      assignedTo: users[2]._id,
      company: companies[2]._id,
    },
  ]);

  await Task.insertMany([
    {
      title: "Intro Call",
      dueDate: new Date(),
      status: "Pending",
      lead: leads[0]._id,
      assignedTo: users[0]._id,
    },
    {
      title: "Demo Follow-up",
      dueDate: new Date(),
      status: "Completed",
      lead: leads[1]._id,
      assignedTo: users[1]._id,
    },
    {
      title: "Pricing Discussion",
      dueDate: new Date(Date.now() + 86400000),
      status: "In Progress",
      lead: leads[2]._id,
      assignedTo: users[2]._id,
    },
  ]);

  return true;
}
