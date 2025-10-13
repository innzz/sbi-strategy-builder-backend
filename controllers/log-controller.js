import fs from "fs";
import path from "path";

import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../utils/send-status.js";
import {
  createUserEntryLog,
  generateLogsForApiPayload,
} from "../handlers/log-handler.js";
import { formatReadableTimestamp } from "../helpers/dateHelpers.js";
import { HealthVar } from "../store/HealthVar.js";
import { latencyTracker } from "../utils/latencyTracker.js";
import { error } from "console";
import { getProcessUsage } from "../helpers/logHelpers.js";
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
  const { params } = req.body;
  try {
    const logCreated = createUserEntryLog({ req, params });
    if (logCreated?.success) {
      return sendSuccessResponse(
        res,
        { success: true },
        "Successfully Added Log!",
        200
      );
    }
    return sendErrorResponse(res, "Unable to add log", 500);
  } catch (error) {
    return sendErrorResponse(res, "Unable to add log", 500);
  }
  // gather everything you want to log
  // const now = new Date().toISOString();
  // const hostHdr = req.get("Host") || "";
  // const hostname = req.hostname;
  // const original = req.originalUrl;
  // const clientIp = req.ip;
  // const origin = req.get("Origin") || "";
  // const referer = req.get("Referer") || "";
  // // build the lines
  // const lines = [
  //   `[${now}] → Incoming request:`,
  //   `   • Host header: ${hostHdr}`,
  //   `   • req.hostname: ${hostname}`,
  //   `   • req.originalUrl: ${original}`,
  //   `   • Client IP: ${clientIp}`,
  //   `   • Origin: ${origin}`,
  //   `   • Referer: ${referer}`,
  //   `   • URL: ${url}`,
  //   `   • Params: ${JSON.stringify(params)}`,
  //   "", // blank line between entries
  // ];
  // const logDir = path.join(process.cwd(), "logs");
  // const logPath = path.join(logDir, "user-entry.log");
  // // ensure folder exists
  // if (!fs.existsSync(logDir)) {
  //   fs.mkdirSync(logDir, { recursive: true });
  // }
  // // append to file
  // fs.appendFile(logPath, lines.join("\n"), (err) => {
  //   if (err) {
  //     console.error("Logging failed:", err);
  //     // return res.status(500).json({ success: false });
  //     return sendErrorResponse(res, "Unable to add log", 500);
  //   }
  //   // console.log({ content: lines.join("\n") });
  //   // res.json({ success: true });
  //   return sendSuccessResponse(
  //     res,
  //     { success: true },
  //     "Successfully Added Log!",
  //     200
  //   );
  // });
};

export const createApiPayloadLogs = (req, res) => {
  try {
    const logCreated = generateLogsForApiPayload(req);
    if (logCreated?.success) {
      return sendSuccessResponse(
        res,
        { success: true },
        "Successfully Added Log!",
        200
      );
    }
    return sendErrorResponse(res, "Unable to add log", 500);
  } catch (error) {
    console.log({ error });
    return sendErrorResponse(res, "Unable to add log", 500);
  }
  // gather everything you want to log
  // const now = new Date().toISOString();
  // const hostHdr = req.get("Host") || "";
  // const hostname = req.hostname;
  // const original = req.originalUrl;
  // const clientIp = req.ip;
  // const origin = req.get("Origin") || "";
  // const referer = req.get("Referer") || "";
  // // build the lines
  // const lines = [
  //   `[${now}] → Incoming request:`,
  //   `   • Host header: ${hostHdr}`,
  //   `   • req.hostname: ${hostname}`,
  //   `   • req.originalUrl: ${original}`,
  //   `   • Client IP: ${clientIp}`,
  //   `   • Origin: ${origin}`,
  //   `   • Referer: ${referer}`,
  //   `   • URL: ${url}`,
  //   `   • Params: ${JSON.stringify(params)}`,
  //   "", // blank line between entries
  // ];
  // const logDir = path.join(process.cwd(), "logs");
  // const logPath = path.join(logDir, "user-entry.log");
  // // ensure folder exists
  // if (!fs.existsSync(logDir)) {
  //   fs.mkdirSync(logDir, { recursive: true });
  // }
  // // append to file
  // fs.appendFile(logPath, lines.join("\n"), (err) => {
  //   if (err) {
  //     console.error("Logging failed:", err);
  //     // return res.status(500).json({ success: false });
  //     return sendErrorResponse(res, "Unable to add log", 500);
  //   }
  //   // console.log({ content: lines.join("\n") });
  //   // res.json({ success: true });
  //   return sendSuccessResponse(
  //     res,
  //     { success: true },
  //     "Successfully Added Log!",
  //     200
  //   );
  // });
};

export const createUiErrorLogs = (req, res) => {
  const { message, sourcePage, stack } = req.body;

  const formattedTimeString = formatReadableTimestamp();
  const formatted = `
→ UI Error Captured:
• Time:      ${formattedTimeString}
• Page:      ${sourcePage}
• Message:   ${message}
• Stack:
${stack?.trim() || "N/A"}
---------------------------------------------------
`;

  const logDir = path.join(process.cwd(), "logs");
  const logFile = path.join(logDir, "ui-errors.log");
  // if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);
  // fs.appendFile(logFile, formatted, (err) => {
  //   if (err) {
  //     console.error("Failed to write UI error log:", err);
  //     return res.status(500).json({ success: false });
  //   }
  //   res.json({ success: true });
  // });

  try {
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    let existing = "";
    if (fs.existsSync(logFile)) {
      existing = fs.readFileSync(logFile, "utf-8");
    }
    fs.writeFileSync(logFile, formatted + existing, "utf-8");
    // res.status(200).json({ success: true });
    return sendSuccessResponse(
      res,
      { success: true },
      "Successfully Added Error Log!",
      200
    );
  } catch (error) {
    console.log({ error });
    // return res.status(500).json({ success: false });
    return sendErrorResponse(res, "Unable to add error log", 500);
  }
};

export const getHealth = async (req, res) => {
  try {
    // HealthVar.APIDetails = {};
    const usage = await getProcessUsage(); // this gives us ram and cpu usage in this format (  { cpuUsage: 0, ramUsage: 3, rawMemoryMB: '470.55' }  )
    // console.log("PID", process.pid);
    return sendSuccessResponse(
      res,
      {
        ...HealthVar.SERVER_CONFIG,
        success: true,
        CONTRACT_FILES_META_DATA: HealthVar.HealthStats,
        // API_MONITORING: HealthVar.APIDetails,
        API_MONITORING: latencyTracker.trackers,
        SERVER_CONFIG: HealthVar.SERVER_CONFIG,
        APP_USAGE: usage,
        // ROUTES_MAP: HealthVar.AllAPIEndPoints,
        // LOG_FILES_META_DATA: HealthVar.AllLogFilesDetails,
      },
      "Successfully Fetched Health",
      200
    );
  } catch (err) {
    return sendErrorResponse(res, err.message, 500);
  }
};
