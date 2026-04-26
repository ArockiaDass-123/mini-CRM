import mongoose from "mongoose";
import { Task, taskStatuses } from "../models/Task.js";

export async function listTasks(req, res) {
  const tasks = await Task.find()
    .populate({
      path: "lead",
      match: { deletedAt: null },
      select: "name status",
    })
    .populate("assignedTo", "name email")
    .sort({ dueDate: 1, createdAt: -1 });

  res.json({
    items: tasks.filter((task) => task.lead),
    statuses: taskStatuses,
  });
}

export async function createTask(req, res) {
  const { title, dueDate, lead, assignedTo } = req.body;
  if (!title || !dueDate || !lead || !assignedTo) {
    return res.status(400).json({ message: "All task fields are required" });
  }

  const task = await Task.create({ title, dueDate, lead, assignedTo });
  const populated = await Task.findById(task._id)
    .populate("lead", "name status")
    .populate("assignedTo", "name email");

  res.status(201).json(populated);
}

export async function updateTaskStatus(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid task id" });
  }

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  if (String(task.assignedTo) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only the assigned user can update this task" });
  }

  task.status = req.body.status;
  await task.save();

  const populated = await Task.findById(task._id)
    .populate("lead", "name status")
    .populate("assignedTo", "name email");

  res.json(populated);
}
