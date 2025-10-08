import fs from "node:fs/promises";
import { getFormattedTime } from "./dateHelpers.js";
import { ServerIntializeLogFilePath } from "./ServerIntializeMessages.js";
export async function writeServerIntializeLogFileAsync(
  data = "",
  currentTime = new Date(),
  path = ServerIntializeLogFilePath
) {
  const filePath = path;
  const formattedTime = getFormattedTime(currentTime);
  const content = [`[${formattedTime}] => ${data}\n`];
  try {
    await fs.appendFile(filePath, content, "utf8");
    // console.log(`✅ File written to ${filePath}`);
  } catch (err) {
    console.error("Error writing file:", err);
  }
}
