import { startOfDay, endOfDay } from "../utils/date.js";
import { Lead } from "../models/Lead.js";
import { Task } from "../models/Task.js";

export async function getDashboardStats(req, res) {
  const today = new Date();

  const [leadStats, taskStats] = await Promise.all([
    Lead.aggregate([
      { $match: { deletedAt: null } },
      {
        $group: {
          _id: null,
          totalLeads: { $sum: 1 },
          qualifiedLeads: {
            $sum: {
              $cond: [{ $eq: ["$status", "Qualified"] }, 1, 0],
            },
          },
        },
      },
    ]),
    Task.aggregate([
      {
        $group: {
          _id: null,
          completedTasks: {
            $sum: {
              $cond: [{ $eq: ["$status", "Completed"] }, 1, 0],
            },
          },
          tasksDueToday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$dueDate", startOfDay(today)] },
                    { $lte: ["$dueDate", endOfDay(today)] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  res.json({
    totalLeads: leadStats[0]?.totalLeads || 0,
    qualifiedLeads: leadStats[0]?.qualifiedLeads || 0,
    tasksDueToday: taskStats[0]?.tasksDueToday || 0,
    completedTasks: taskStats[0]?.completedTasks || 0,
  });
}
