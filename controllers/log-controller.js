import fs from "fs";
import path from "path";

// export const createLog = (req, res) => {
//   const { url, params } = req.body;
//   const logsDir = path.join(process.cwd(), "logs"); // <-- logs folder in project root
//   const logPath = path.join(logsDir, "user-entry.log");
//   // Ensure logs directory exists
//   if (!fs.existsSync(logsDir)) {
//     fs.mkdirSync(logsDir, { recursive: true });
//   }
//   const logEntry = `[${new Date().toISOString()}] URL: ${url}, Params: ${JSON.stringify(
//     params
//   )}\n`;
//   console.log({ logEntry });
//   fs.appendFile(logPath, logEntry, (err) => {
//     if (err) {
//       console.error("Logging failed:", err);
//       return res.status(500).json({ success: false });
//     }
//     res.json({ success: true });
//   });
// };

export const createLog = (req, res) => {
  // values you passed in the body
  const { url, params } = req.body;
  // gather everything you want to log
  const now = new Date().toISOString();
  const hostHdr = req.get("Host") || "";
  const hostname = req.hostname;
  const original = req.originalUrl;
  const clientIp = req.ip;
  const origin = req.get("Origin") || "";
  const referer = req.get("Referer") || "";
  // build the lines
  const lines = [
    `[${now}] → Incoming request:`,
    `   • Host header: ${hostHdr}`,
    `   • req.hostname: ${hostname}`,
    `   • req.originalUrl: ${original}`,
    `   • Client IP: ${clientIp}`,
    `   • Origin: ${origin}`,
    `   • Referer: ${referer}`,
    `   • URL: ${url}`,
    `   • Params: ${JSON.stringify(params)}`,
    "", // blank line between entries
  ];
  const logDir = path.join(process.cwd(), "logs");
  const logPath = path.join(logDir, "user-entry.log");
  // ensure folder exists
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  // append to file
  fs.appendFile(logPath, lines.join("\n"), (err) => {
    if (err) {
      console.error("Logging failed:", err);
      return res.status(500).json({ success: false });
    }
    // console.log({ content: lines.join("\n") });
    res.json({ success: true });
  });
};
