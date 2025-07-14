import path from "path";
import fs from "fs";
import { detectDeviceFromReq } from "../helpers/commonHelpers.js";

export const createUserEntryLog = ({ req, params }) => {
  const now = new Date().toLocaleDateString();
  const hostHdr = req.get("Host") || "";
  const hostname = req.hostname;
  const original = req.originalUrl;
  const clientIp = req.ip;
  const origin = req.get("Origin") || "";
  const referer = req.get("Referer") || "";
  const protocol = req.protocol;
  const device = detectDeviceFromReq(req);
  const url = `${protocol}://${hostHdr}${original}`;
  // build the lines
  const lines = [
    `→ Incoming request:`,
    `   • Device: ${device}`,
    `   • Date: ${now}`,
    `   • UID: ${params.uid || ""}`,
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
      // return res.status(500).json({ success: false });
      //   return sendErrorResponse(res, "Unable to add log", 500);
      throw new Error("Unable to add log");
    }
    // console.log({ content: lines.join("\n") });
    // res.json({ success: true });
    return { success: true };
  });
};
