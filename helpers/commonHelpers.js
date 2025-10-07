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
