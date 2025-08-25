import crypto from "crypto";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename.replace("\\handlers", ""));

// New coded added by paras 25 aug 2025
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Example: remove "handlers" from path
const directoryPath = __dirname.replace(path.sep + "handlers", "");
console.log("Without handlers:", directoryPath);

//  new code ended here

const envMode = process.env.NODE_ENV || "development";
// Load env file based on NODE_ENV
const envPath = path.resolve(directoryPath, `.env.${envMode}`);
dotenv.config({ path: envPath });
// Make sure these are exactly the required lengths!
const AES_KEY = Buffer.from(process.env.AES_KEY, "utf-8"); // 32 bytes
const AES_IV = Buffer.from(process.env.AES_IV, "utf-8"); // 16 bytes
// const BASE_SECRET = "abcdefghijklmnop";
// // Derive a 32-byte AES key and 16-byte IV from the secret
// const AES_KEY = crypto.createHash("sha256").update(BASE_SECRET).digest(); // 32 bytes
// const AES_IV = crypto.createHash("md5").update(BASE_SECRET).digest(); // 16 bytes
export function encryptAES(data) {
  const cipher = crypto.createCipheriv("aes-256-cbc", AES_KEY, AES_IV);
  let encrypted = cipher.update(JSON.stringify(data), "utf-8", "base64");
  encrypted += cipher.final("base64");
  return encrypted;
}
export function decryptAES(encryptedData) {
  const decipher = crypto.createDecipheriv("aes-256-cbc", AES_KEY, AES_IV);
  let decrypted = decipher.update(encryptedData, "base64", "utf-8");
  decrypted += decipher.final("utf-8");
  return JSON.parse(decrypted);
}
