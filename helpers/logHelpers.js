import * as fs from "fs";
import { getFormattedTime } from "./dateHelpers.js";
import { ServerIntializeLogFilePath } from "./ServerIntializeMessages.js";
import { ConfigureEnvInFile } from "./configHelpers.js";
import path from "node:path";
import os from "os";
import pidusage from "pidusage";
import { getServerUpTime } from "../store/GlobalVar.js";

ConfigureEnvInFile();

export const getLogDirectoryPath = () => {
  const baseLogDirectoryPath = process.env.LOGS_DIRECTORY_PATH;

  //YYYY-MM-DD
  let today = new Date().toISOString().split("T")[0];
  if (getServerUpTime()) {
    today = getServerUpTime().toISOString().split("T")[0];
  }

  const dailyDirectoryPath = path.join(baseLogDirectoryPath, today);

  if (!fs.existsSync(baseLogDirectoryPath)) {
    fs.mkdirSync(baseLogDirectoryPath);
  }
  if (!fs.existsSync(dailyDirectoryPath)) {
    fs.mkdirSync(dailyDirectoryPath);
  }

  return dailyDirectoryPath;
};

export const getLogFilePath = (filename) => {
  const baseLogDirectoryPath = getLogDirectoryPath();
  return path.join(baseLogDirectoryPath, filename);
};

export function writeServerIntializeLogFileAsync(
  data = "",
  currentTime = new Date(),
  // directoryPath = process.env.LOGS_DIRECTORY_PATH,
  fileName = "/serverIntializeLogs.log"
) {
  const filePath = getLogFilePath(fileName);
  const formattedTime = getFormattedTime(currentTime);
  const content = [`[${formattedTime}] => ${data}\n`];
  try {
    fs.appendFileSync(filePath, content.join(""), "utf8");
    // console.log(`✅ Log written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

export function writeUserLandingLogFileAsync({
  data = "",
  currentTime = new Date(),
  // directoryPath = process.env.LOGS_DIRECTORY_PATH,
  fileName = "/user-landing.log",
  newLines = [],
  prevLines = [],
}) {
  const filePath = getLogFilePath(fileName);
  const formattedTime = getFormattedTime(currentTime);
  const content = [
    ...prevLines,
    `[${formattedTime}] => ${data}\n`,
    ...newLines,
  ];
  try {
    fs.appendFileSync(filePath, content.join(""), "utf8");
    // console.log(`✅ Log written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

export function writeMoenagegInitialisationLogFile({
  data = "",
  currentTime = new Date(),
  // directoryPath = process.env.LOGS_DIRECTORY_PATH,
  fileName = "/moenagage-initialisation.log",
  newLines = [],
  prevLines = [],
}) {
  const filePath = getLogFilePath(fileName);
  const formattedTime = getFormattedTime(currentTime);
  const content = [
    ...prevLines,
    `[${formattedTime}] => ${data}\n`,
    ...newLines,
  ];
  try {
    fs.appendFileSync(filePath, content.join(""), "utf8");
    // console.log(`✅ Log written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

export function writeUserEntryLogFile({
  data = "",
  currentTime = new Date(),
  // directoryPath = process.env.LOGS_DIRECTORY_PATH,
  fileName = "/user-entry.log",
  newLines = [],
  prevLines = [],
}) {
  const filePath = getLogFilePath(fileName);
  const formattedTime = getFormattedTime(currentTime);
  const content = [
    ...prevLines,
    `[${formattedTime}] => ${data}\n`,
    ...newLines,
  ];
  try {
    fs.appendFileSync(filePath, content.join(""), "utf8");
    // console.log(`✅ Log written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

export function writeUIErrorLogFile({
  data = "",
  currentTime = new Date(),
  // directoryPath = process.env.LOGS_DIRECTORY_PATH,
  fileName = "/ui-errors.log",
  newLines = [],
  prevLines = [],
}) {
  const filePath = getLogFilePath(fileName);
  const formattedTime = getFormattedTime(currentTime);
  const content = [
    ...prevLines,
    `[${formattedTime}] => ${data}\n`,
    ...newLines,
  ];
  try {
    fs.appendFileSync(filePath, content.join(""), "utf8");
    // console.log(`✅ Log written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

export function cronToHumanReadable(cronExp) {
  const [minute, hour, dayOfMonth, month, dayOfWeek] = cronExp
    .trim()
    .split(" ");

  // Helper to format hours & minutes into 12-hour format
  function formatTime(h, m) {
    const hourNum = parseInt(h, 10);
    const minuteNum = parseInt(m, 10);
    const period = hourNum >= 12 ? "PM" : "AM";
    const hour12 = hourNum % 12 === 0 ? 12 : hourNum % 12;
    const minuteStr = minuteNum.toString().padStart(2, "0");
    return `${hour12}:${minuteStr} ${period}`;
  }

  let time = "*";
  if (hour !== "*" && minute !== "*") {
    time = formatTime(hour, minute);
  } else if (hour !== "*") {
    time = `At every minute during hour ${hour}`;
  } else if (minute !== "*") {
    time = `At minute ${minute} every hour`;
  }

  let dayPart =
    dayOfMonth === "*" && dayOfWeek === "*"
      ? "every day"
      : dayOfMonth !== "*" && dayOfWeek === "*"
      ? `on day ${dayOfMonth} of every month`
      : dayOfMonth === "*" && dayOfWeek !== "*"
      ? `on ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dayOfWeek]}`
      : `on day ${dayOfMonth} of every month and ${
          ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dayOfWeek]
        }`;

  let monthPart = month === "*" ? "every month" : `in month ${month}`;

  return `Runs at ${time}, ${dayPart}, ${monthPart}.`;
}

export async function getProcessUsage() {
  const stats = await pidusage(process.pid);

  // stats.cpu → CPU usage (%) of your Node process
  // stats.memory → RAM usage in bytes

  // Convert memory to percentage (optional)
  const totalMem = os.totalmem();
  const ramUsagePercent = ((stats.memory / totalMem) * 100).toFixed(2);

  return {
    cpuUsage: Number(stats.cpu.toFixed(2)), // CPU usage in %
    ramUsage: Number(ramUsagePercent), // RAM usage in %
    rawMemoryMB: (stats.memory / 1024 / 1024).toFixed(2), // Memory in MB
  };
}
