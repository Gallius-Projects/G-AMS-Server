import cron from "node-cron";
import { runDBBackup, updateLeaveBalances } from "./cronjobs.js";

// --- Monthly Leave Balance Update ---
// cron.schedule("0 0 1 * *", () => {
//   console.log("Running leave balance increase...");
//   updateLeaveBalances();
//   console.log("Running database backup...");
//   runDBBackup();
// });
