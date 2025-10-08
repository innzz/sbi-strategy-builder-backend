import fs from "node:fs/promises";
import { getFormattedTime } from "./dateHelpers.js";
import { ServerIntializeLogFilePath } from "./ServerIntializeMessages.js";
import { ConfigureEnvInFile } from "./configHelpers.js";

ConfigureEnvInFile();

export async function writeServerIntializeLogFileAsync(
  data = "",
  currentTime = new Date(),
  directoryPath = process.env.LOGS_DIRECTORY_PATH,
  fileName = "/serverIntializeLogs.log"
) {
  const filePath = directoryPath + fileName;
  const formattedTime = getFormattedTime(currentTime);
  const content = [`[${formattedTime}] => ${data}\n`];
  try {
    await fs.appendFile(filePath, content, "utf8");
    // console.log(`✅ Log written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

export async function writeUserLandingLogFileAsync({
  data = "",
  currentTime = new Date(),
  directoryPath = process.env.LOGS_DIRECTORY_PATH,
  fileName = "/user-landing.log",
  newLines = [],
  prevLines = [],
}) {
  console.log({ error: "found" });
  const filePath = directoryPath + fileName;
  const formattedTime = getFormattedTime(currentTime);
  const content = [
    ...prevLines,
    `[${formattedTime}] => ${data}\n`,
    ...newLines,
  ];
  try {
    await fs.appendFile(filePath, content, "utf8");
    // console.log(`✅ Log written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}
