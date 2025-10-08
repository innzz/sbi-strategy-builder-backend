import path from "path";
import fs from "fs";
import { detectDeviceFromReq } from "../helpers/commonHelpers.js";
import { formatReadableTimestamp } from "../helpers/dateHelpers.js";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../utils/send-status.js";
import { writeUserLandingLogFileAsync } from "../helpers/logHelpers.js";
import { userLandingMessagesFormats } from "../helpers/logMessaagesHelpers.js";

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
  const formattedTimeString = formatReadableTimestamp();

  const { uid } = params;

  const {
    REQUEST_STARTED,
    LINE_SEPARATOR,
    CLIENT_DETAILS_HEADING,
    REQUEST_DETAILS,
  } = userLandingMessagesFormats;
  // writeUserLandingLogFileAsync({
  //   data: REQUEST_STARTED.replaceAll("<<uid>>", uid),
  //   newLines: [LINE_SEPARATOR,CLIENT_DETAILS_HEADING, REQUEST_DETAILS.replaceAll("<<device>>", device).replaceAll("<<formattedTimeString>>", formattedTimeString).replaceAll("<<uid>>", uid).replaceAll("<<hostHdr>>", hostHdr).replaceAll("<<hostname>>", hostname).replaceAll("<<original>>", original).replaceAll("<<clientIp>>", clientIp).replaceAll("<<origin>>", origin).replaceAll("<<referer>>", referer).replaceAll("<<url>>", url).replaceAll("<<params>>", JSON.stringify(params)), LINE_SEPARATOR],
  // });

  // build the lines
  // const lines = [
  //   `→ Incoming request:`,
  //   `   • Device: ${device}`,
  //   `   • Time: ${formattedTimeString}`,
  //   `   • UID: ${params.uid || ""}`,
  //   `   • Host header: ${hostHdr}`,
  //   `   • req.hostname: ${hostname}`,
  //   `   • req.originalUrl: ${original}`,
  //   `   • Client IP: ${clientIp}`,
  //   `   • Origin: ${origin}`,
  //   `   • Referer: ${referer}`,
  //   `   • URL: ${url}`,
  //   `   • Params: ${JSON.stringify(params)}
  //   ---------------------------------------------------
  //   `,
  //   "", // blank line between entries
  // ];
  // const logDir = path.join(process.cwd(), "logs");
  // const logPath = path.join(logDir, "user-entry.log");
  // // ensure folder exists
  // if (!fs.existsSync(logDir)) {
  //   fs.mkdirSync(logDir, { recursive: true });
  // }
  // let existing = "";
  // if (fs.existsSync(logPath)) {
  //   existing = fs.readFileSync(logPath, "utf-8");
  // }
  // fs.writeFileSync(logPath, lines.join("\n") + existing, "utf-8");
  // append to file
  // fs.appendFile(logPath, lines.join("\n"), (err) => {
  //   if (err) {
  //     console.error("Logging failed:", err);
  //     // return res.status(500).json({ success: false });
  //     //   return sendErrorResponse(res, "Unable to add log", 500);
  //     throw new Error("Unable to add log");
  //   }
  //   // console.log({ content: lines.join("\n") });
  //   // res.json({ success: true });
  //   return { success: true };
  // });
};

export const getClientDetailsFromReq = (req, res) => {
  const hostHdr = req.get("Host") || "";
  const hostname = req.hostname;
  const original = req.originalUrl;
  const clientIp = req.ip;
  const origin = req.get("Origin") || "";
  const referer = req.get("Referer") || "";
  const protocol = req.protocol;
  const device = detectDeviceFromReq(req);
  const url = `${protocol}://${hostHdr}${original}`;
  const formattedTimeString = formatReadableTimestamp();

  const { uid } = res.locals.params;

  const {
    LINE_SEPARATOR,
    CLIENT_DETAILS_HEADING,
    REQUEST_DETAILS,
  } = userLandingMessagesFormats;
  writeUserLandingLogFileAsync({
    data: CLIENT_DETAILS_HEADING,
    newLines: [
      REQUEST_DETAILS.replaceAll("<<device>>", device)
        .replaceAll("<<uid>>", uid)
        .replaceAll("<<hostHdr>>", hostHdr)
        .replaceAll("<<hostname>>", hostname)
        .replaceAll("<<original>>", original)
        .replaceAll("<<clientIp>>", clientIp)
        .replaceAll("<<origin>>", origin)
        .replaceAll("<<referer>>", referer)
        .replaceAll("<<url>>", url)
        .replaceAll("<<params>>", JSON.stringify(res.locals.params)),
      LINE_SEPARATOR,
    ],
  });
};

export const generateLogsForApiPayload = (req) => {
  const { apiRoute, payload, uid } = req.body;

  const formattedTimeString = formatReadableTimestamp();
  const formatted = `
 → Payload Captured:
 • Time:      ${formattedTimeString}
 • Api Route:      ${apiRoute}
 • UID:      ${uid}
 • Payload:
 ${JSON.stringify(payload) || "N/A"}
 ---------------------------------------------------
 `;

  const logDir = path.join(process.cwd(), "logs");
  const logFile = path.join(logDir, "api-payload.log");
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
    return { success: true };
  } catch (error) {
    console.log({ error });
    return { success: false };
    // return res.status(500).json({ success: false });
    // return sendErrorResponse(res, "Unable to add error log", 500);
  }
};

export const generateLogsMoengageInitialization = (req, res) => {
  const { aliasId, uid, appId, cluster } = req.body;

  const formattedTimeString = formatReadableTimestamp();
  const formatted = [
    `UID:${uid} || ALIAS-ID: ${aliasId} || APP-ID: ${appId} || CLUSTER: ${cluster} || DATE: ${formattedTimeString}
`,
  ];

  const logDir = path.join(process.cwd(), "logs");
  const logFile = path.join(logDir, "moengage-initialisation.log");

  try {
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    let existing = "";
    if (fs.existsSync(logFile)) {
      existing = fs.readFileSync(logFile, "utf-8");
    }
    fs.writeFileSync(logFile, formatted + existing, "utf-8");
    return sendSuccessResponse(
      res,
      { success: true },
      "Successfully Added Log!",
      200
    );
  } catch (error) {
    console.log({ error });
    return sendErrorResponse(res, "Unable to add error log", 500);
  }
};

export const generateUserLandingLogs = (req, res) => {
  const { uid } = req.body;

  const formattedTimeString = formatReadableTimestamp();
  const formatted = [
    `UID:${uid} || DATE: ${formattedTimeString}
`,
  ];

  const logDir = path.join(process.cwd(), "logs");
  const logFile = path.join(logDir, "user-landing.log");

  try {
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    let existing = "";
    if (fs.existsSync(logFile)) {
      existing = fs.readFileSync(logFile, "utf-8");
    }
    fs.writeFileSync(logFile, formatted + existing, "utf-8");
    return sendSuccessResponse(
      res,
      { success: true },
      "Successfully Added Log!",
      200
    );
  } catch (error) {
    console.log({ error });
    return sendErrorResponse(res, "Unable to add error log", 500);
  }
};
