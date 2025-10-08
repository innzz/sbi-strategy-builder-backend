import fs from "fs";
import readline from "readline";

/**
Count lines in a file efficiently (stream-based)
@param {string} filePath - Path to the log file
@returns {Promise<number>} - Total number of lines
 */
export async function countFileLines(filePath) {
  return new Promise((resolve, reject) => {
    try {
      let lineCount = 0;

      const stream = fs.createReadStream(filePath, { encoding: "utf8" });

      const rl = readline.createInterface({
        input: stream,
        crlfDelay: Infinity,
      });

      rl.on("line", () => lineCount++);
      rl.on("close", () => resolve(lineCount));
      rl.on("error", reject);
    } catch (error) {
      reject(error);
    }
  });
}

/**
Utility function to extract key from object case-insensitively
 */
export function getCaseInsensitiveKey(obj, key) {
  const foundKey = Object.keys(obj).find(
    (k) => k.toLowerCase() === key.toLowerCase()
  );
  return foundKey ? obj[foundKey] : undefined;
}
/**
Detect device type based on the User-Agent header
@param {string} userAgent
@returns {string} 'ios' | 'android' | 'other'
 */
export function detectDeviceFromReq(req) {
  const ua = req.get("User-Agent")?.toLowerCase() || "";
  if (/iphone|ipad|ipod/.test(ua)) {
    return `ios - ${ua}`;
  } else if (/android/.test(ua)) {
    return `android - ${ua}`;
  } else {
    return `other - ${ua}`;
  }
}

export function isPlainObject(obj) {
  return (
    obj !== null &&
    typeof obj === "object" &&
    !Array.isArray(obj) &&
    Object.prototype.toString.call(obj) === "[object Object]"
  );
}
