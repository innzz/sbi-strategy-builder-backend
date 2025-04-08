import express from "express";
import fs from "fs";
import path from "path";
const router = express.Router();
router.post("/", (req, res) => {
  console.log("yees");
  const { url, params } = req.body;
  const logsDir = path.join(process.cwd(), "logs"); // <-- logs folder in project root
  const logPath = path.join(logsDir, "user-entry.log");
  // Ensure logs directory exists
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
  const logEntry = `[${new Date().toISOString()}] URL: ${url}, Params: ${JSON.stringify(
    params
  )}\n`;
  console.log({ logEntry });
  fs.appendFile(logPath, logEntry, (err) => {
    if (err) {
      console.error("Logging failed:", err);
      return res.status(500).json({ success: false });
    }
    res.json({ success: true });
  });
});
export default router;
