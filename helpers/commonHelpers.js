/**
Utility function to extract key from object case-insensitively
 */
export function getCaseInsensitiveKey(obj, key) {
  const foundKey = Object.keys(obj).find(
    (k) => k.toLowerCase() === key.toLowerCase()
  );
  return foundKey ? obj[foundKey] : undefined;
}
