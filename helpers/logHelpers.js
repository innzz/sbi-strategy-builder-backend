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
