const searchInputPatterns = [
  /^\b(\d+)\s+([a-zA-Z]+)\b$/, // Number + Word
  /^\b(\d+)\s+(call|put)\b$/, // Number + call/put
  /^\b(\d+)\s+([a-zA-Z]+)\s+(call|put)\b$/, // Number + Word + call/put
  /^\b(\d+)\s+(call|put)\s+([a-zA-Z]+)\b$/, // Number + call/put + Word
  /^\b([a-zA-Z]+)\s+(\d+)\b$/, // Word + Number
  /^\b([a-zA-Z]+)\s+(call|put)\b$/, // Word + call/put
  /^\b([a-zA-Z]+)\s+(\d+)\s+(call|put)\b$/, // Word + Number + call/put
  /^\b([a-zA-Z]+)\s+(call|put)\s+(\d+)\b$/, // Word + call/put + Number
  /^\b(call|put)\s+([a-zA-Z]+)\b$/, // call/put + Word
  /^\b(call|put)\s+(\d+)\b$/, // call/put + Number
  /^\b(call|put)\s+([a-zA-Z]+)\s+(\d+)\b$/, // call/put + Word + Number
  /^\b(call|put)\s+(\d+)\s+([a-zA-Z]+)\b$/, // call/put + Number + Word
];
const input = "53763 call infy";
patterns.forEach((pattern, index) => {
  if (pattern.test(input)) {
    console.log(`Matched pattern ${index + 1}`);
  }
});
