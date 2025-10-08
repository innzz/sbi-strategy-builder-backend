import * as fs from "fs";
import { getFormattedTime } from "./dateHelpers.js";
import { ServerIntializeLogFilePath } from "./ServerIntializeMessages.js";
import { ConfigureEnvInFile } from "./configHelpers.js";
import path from "node:path";

ConfigureEnvInFile();

export const getLogDirectoryPath = () => {
  const baseLogDirectoryPath = process.env.LOGS_DIRECTORY_PATH;

  //YYYY-MM-DD
  const today = new Date().toISOString().split("T")[0];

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
