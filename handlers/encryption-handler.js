import crypto from "crypto";
// Make sure these are exactly the required lengths!
const AES_KEY = Buffer.from("abcdefghijklmnopabcdefghijklmnop", "utf-8"); // 32 bytes
const AES_IV = Buffer.from("abcdefghijklmnop", "utf-8"); // 16 bytes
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
