// const searchInputPatterns = [
//   /^\b(\d+)\s+([a-zA-Z]+)\b$/, // Number + Word
//   /^\b(\d+)\s+(call|put)\b$/, // Number + call/put
//   /^\b(\d+)\s+([a-zA-Z]+)\s+(call|put)\b$/, // Number + Word + call/put
//   /^\b(\d+)\s+(call|put)\s+([a-zA-Z]+)\b$/, // Number + call/put + Word
//   /^\b([a-zA-Z]+)\s+(\d+)\b$/, // Word + Number
//   /^\b([a-zA-Z]+)\s+(call|put)\b$/, // Word + call/put
//   /^\b([a-zA-Z]+)\s+(\d+)\s+(call|put)\b$/, // Word + Number + call/put
//   /^\b([a-zA-Z]+)\s+(call|put)\s+(\d+)\b$/, // Word + call/put + Number
//   /^\b(call|put)\s+([a-zA-Z]+)\b$/, // call/put + Word
//   /^\b(call|put)\s+(\d+)\b$/, // call/put + Number
//   /^\b(call|put)\s+([a-zA-Z]+)\s+(\d+)\b$/, // call/put + Word + Number
//   /^\b(call|put)\s+(\d+)\s+([a-zA-Z]+)\b$/, // call/put + Number + Word
// ];
// const input = "53763 call infy";
// patterns.forEach((pattern, index) => {
//   if (pattern.test(input)) {
//     console.log(`Matched pattern ${index + 1}`);
//   }
// });

export const restructureTheUnderlyingObject = (underlying) => {
  // Transforming the object
  let restructuredUnderlying = {};
  Object.entries(underlying).forEach(([contractType, contractsObj]) => {
    if (
      contractType === "FUTIDX" ||
      contractType === "FUTSTK" ||
      contractType === "OPTIDX" ||
      contractType === "OPTSTK"
    ) {
      Object.entries(contractsObj).forEach(([optionType, optionsObj]) => {
        if (!restructuredUnderlying[contractType]) {
          restructuredUnderlying[contractType] = {};
        }
        if (!restructuredUnderlying[contractType][optionType]) {
          restructuredUnderlying[contractType][optionType] = {};
        }

        Object.entries(optionsObj).forEach(([token, legObj]) => {
          const expDate = legObj.exp;
          const strikePrice = legObj.str;
          if (!restructuredUnderlying[contractType][optionType][expDate]) {
            restructuredUnderlying[contractType][optionType][expDate] = {};
          }
          if (
            !restructuredUnderlying[contractType][optionType][expDate][
              strikePrice
            ]
          ) {
            restructuredUnderlying[contractType][optionType][expDate][
              strikePrice
            ] = { [token]: legObj };
          }
        });
      });
    }
    // return acc;
  });

  return restructuredUnderlying;
  // const transformed = { FUTIDX: { XX: {} } };
  // Object.entries(input.FUTIDX.XX).forEach(([key, obj]) => {
  //     const expKey = obj.exp; // Get expiration value
  //     // If the expKey doesn't exist, initialize it
  //     if (!transformed.FUTIDX.XX[expKey]) {
  //         transformed.FUTIDX.XX[expKey] = {};
  //     }
  //     // Add the object under its corresponding expKey
  //     transformed.FUTIDX.XX[expKey][key] = obj;
  // });
  // console.log(transformed);
};
