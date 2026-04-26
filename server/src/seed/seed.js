import "../config/env.js";
import { connectDb, disconnectDb } from "../config/db.js";
import { populateDemoData } from "./populateDemoData.js";

async function seed() {
  await connectDb();
  await populateDemoData({ reset: true });

  console.log("Seed complete");
  console.log("Login: john@example.com / password123");
  await disconnectDb();
}

seed().catch(async (error) => {
  console.error(error);
  await disconnectDb();
  process.exit(1);
});
