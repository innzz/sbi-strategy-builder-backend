import fs from "fs";
import path, { resolve } from "path";
import { GlobalVar } from "../store/GlobalVar.js";
import {
  convertUnixToMonthYear,
  sortContractsByDates,
} from "../helpers/dateHelpers.js";

export const readLatestFilesAndStoreFilesInDictionaryFormat = async (
  directoryName
) => {
  let filesReadingSource = [
    {
      stockExchange_Subvalue: "NSE_CM",
      fileType: "CM",
      folderPath: path.join(directoryName, "All_files"),
    },
    {
      stockExchange_Subvalue: "NSE_FO",
      fileType: "FO",
      folderPath: path.join(directoryName, "All_files"),
    },
  ];

  let latestFilesDataOfExchanges = {};

  const { NSE } = await returnFilesDataOfExhange({
    filesReadingSource,
    exchange: "NSE",
  });
  latestFilesDataOfExchanges = { ...latestFilesDataOfExchanges, NSE };

  const dictionaryFormat = returnDataInDictionaryFormatOfExchange({
    foContracts: NSE.FO,
    cmFontracts: NSE.CM,
    exhange: "NSE",
    // fileType: "FO",
  });

  const mergedContractsOfFOAndCMFiles = mergeContracts({
    foContracts: dictionaryFormat.NSE.FO,
    cmContracts: dictionaryFormat.NSE.CM,
  });
  // console.log(Object.keys(mergedContractsOfFOAndCMFiles).length);
  GlobalVar.fileDictionary = mergedContractsOfFOAndCMFiles;
  // await Promise.all(
  //   filesReadingSource.map(async (file) => {
  //     const latest_Filename_And_Path = getLatestFile({
  //       exchangeType: file?.stockExchange_Subvalue,
  //       folderPath: file?.folderPath,
  //     });

  //     const fileTypeName = file?.stockExchange_Subvalue.split("_")[1];

  //     const someThing = await readFilesAndReturnRows({
  //       exchange: "NSE",
  //       fileType: fileTypeName,
  //       fileName: latest_Filename_And_Path.fileName,
  //       folderPath: file?.folderPath,
  //     });

  //     obj = { ["NSE"]: { ...obj["NSE"], ...someThing } };

  //     const splitfileName = latest_Filename_And_Path.fileName.split("_");
  //     const exchangeName = splitfileName[0];
  //     const fileType = splitfileName[1];
  //     // const fileType = exchangeName + splitfileName[1];

  //     console.log({ latest_Filename_And_Path });

  //     const rows = await extractRowsFromLatestFile(latest_Filename_And_Path);
  //     // console.log(rows);
  //     return {
  //       ...latestFilesOfExchanges[exchangeName],
  //       [exchangeName]: {
  //         [fileType]: rows.length,
  //       },
  //     };

  //     // GlobalVar.fileDictionary[fileType] = dictionaryFormat;
  //     // // GlobalVar.fileStringData[fileType] = stringFormat;
  //     // let NSECMDATA;
  //     // let NSEFODATA;
  //     // if (fileType === "NSECM") {
  //     //   NSECMDATA = stringFormat;
  //     // }

  //     // if (fileType === "NSEFO") {
  //     //   NSEFODATA = stringFormat;
  //     // }

  //     // GlobalVar.fileStringData[fileType] = NSEFODATA;
  //   })
  // );

  // console.log("ouenfuoe", latestFilesOfExchanges);
  // console.log(obj);

  // filesReadingSource.forEach(async (file) => {
  //   const latest_Filename_And_Path = getLatestFile({
  //     exchangeType: file?.stockExchange_Subvalue,
  //     folderPath: file?.folderPath,
  //   });

  //   console.log({ latest_Filename_And_Path });

  //   const rows = await extractRowsFromLatestFile(latest_Filename_And_Path);

  //   const splitfileName = latest_Filename_And_Path.fileName.split("_");
  //   const fileType = splitfileName[0] + splitfileName[1];

  //   const { dictionaryFormat, stringFormat } =
  //     returnDataInDictionaryAndStringFormat(fileType, rows);

  //   GlobalVar.fileDictionary[fileType] = dictionaryFormat;
  //   // GlobalVar.fileStringData[fileType] = stringFormat;
  //   let NSECMDATA;
  //   let NSEFODATA;
  //   if (fileType === "NSECM") {
  //     NSECMDATA = stringFormat;
  //   }

  //   if (fileType === "NSEFO") {
  //     NSEFODATA = stringFormat;
  //   }

  //   GlobalVar.fileStringData[fileType] = NSEFODATA;
  // });
};

const mergeContracts = ({ foContracts, cmContracts }) => {
  let hasOptions = {};
  let notHasOptions = {};
  const foSymbols = Object.keys(foContracts);
  Object.keys(cmContracts).forEach((cmSymbol) => {
    const cmContract = cmContracts[cmSymbol];
    const foContract = foContracts[cmSymbol];
    if (foSymbols.includes(cmSymbol)) {
      hasOptions = {
        ...hasOptions,
        [`${cmSymbol}~${cmContract.CM.fname}`]: {
          ...foContract,
          ...cmContract,
        },
      };
    } else {
      notHasOptions = {
        ...notHasOptions,
        [`${cmSymbol}~${cmContract.CM.fname}`]: {
          ...cmContract,
        },
      };
    }
  });

  const mergedContracts = { ...hasOptions, ...notHasOptions };

  const EntireRowsData_Dictionary_Format_Extracted_Strike_Prices = Object.keys(
    mergedContracts
  ).reduce((acc, symbol, i) => {
    const arr = [];
    Object.keys(mergedContracts[symbol]).forEach((optionType, i) => {
      if (optionType === "CM") {
        const token = mergedContracts[symbol][optionType].tkn;
        arr.push(`${symbol}^${optionType}^${token}`);
      } else {
        Object.keys(mergedContracts[symbol][optionType]).forEach(
          (option, i) => {
            Object.keys(mergedContracts[symbol][optionType][option]).forEach(
              (token, i) => {
                const strikePrice =
                  mergedContracts[symbol][optionType][option][token].str;
                // const strikePrice = val[4];
                arr.push(
                  `${strikePrice}^${symbol}^${optionType}^${option}^${token}`
                );
              }
            );
          }
        );
      }
      // );
      // }
    });
    return {
      ...acc,
      [symbol]: {
        ...mergedContracts[symbol],
        searchQueryStrings: arr,
      },
    };
  }, {});

  return EntireRowsData_Dictionary_Format_Extracted_Strike_Prices;
};

const returnFilesDataOfExhange = async ({ filesReadingSource, exchange }) => {
  let allFilesDataOfExhange = {};
  await Promise.all(
    filesReadingSource.map(async (file) => {
      const latest_Filename_And_Path = getLatestFile({
        exchangeType: file?.stockExchange_Subvalue,
        folderPath: file?.folderPath,
        fileType: file?.fileType,
      });

      const returnFileDataOfFileType = ({ folderPath, fileName, fileType }) =>
        new Promise((resolve, reject) => {
          const filePath = path.join(folderPath, fileName);
          fs.readFile(filePath, "utf-8", (err, data) => {
            if (err) {
              console.log(`Error while reading the file : ${filePath}`, err);
              return;
            }
            const rows = data.split("\n");
            const fileDataOfFileType = { [fileType]: rows };
            // const rows = data.split("\n");
            resolve(fileDataOfFileType);
          });
        });

      const fileDataOfFileType = await returnFileDataOfFileType({
        fileName: latest_Filename_And_Path.fileName,
        fileType: latest_Filename_And_Path.fileType,
        folderPath: latest_Filename_And_Path.folderPath,
      });

      allFilesDataOfExhange = {
        [exchange]: {
          ...allFilesDataOfExhange[exchange],
          ...fileDataOfFileType,
        },
      };
    })
  );
  return allFilesDataOfExhange;
};

function getLatestFile({ exchangeType, folderPath, fileType }) {
  //below code  Read all files from the specified folder
  const allFiles = fs.readdirSync(folderPath);
  // Filter files matching the given stockExchangeSubvalue i.e NSE_CM or NSE_FO ... etc. and ending with .csv
  const filteredCsvFiles = allFiles.filter(
    (file) => file.endsWith(".csv") && file.startsWith(exchangeType)
  );
  //below code  getting the Array with date in  ISO 8601 format
  const extractedDatesArray = filteredCsvFiles.map((file) => {
    const cdate = new Date(Number(file.split("_")[3].split(".")[0])); // Extract and convert date part in string date format
    return {
      fileName: file,
      fileType,
      date: cdate,
      folderPath,
    };
  });
  // below code  return filename which only has valid date
  const validFilesArray = extractedDatesArray
    .filter((file) => {
      return !isNaN(file.date); // Keep only elements where file.date is a valid number
    })
    .filter((file) => !isNaN(file.date)); // Ensure valid date
  // below code This is sort array according to the latest date at 0 index
  const sortedDateArray = validFilesArray.sort((a, b) => {
    return b.date - a.date;
  });
  return sortedDateArray.length > 0 ? sortedDateArray[0] : null;
}

function returnDataInDictionaryFormatOfExchange({
  exhange,
  foContracts,
  cmFontracts,
}) {
  // if (fileType === "FO") {
  const NFOdictionaryFormat = return_Converted_Data_From_NFO_File(foContracts);
  // return { dictionaryFormat };
  // } else if (fileType === "CM") {
  const CMdictionaryFormat = return_Converted_Data_From_CM_File(cmFontracts);
  // return { dictionaryFormat };
  // }

  // console.log(NFOdictionaryFormat);

  return {
    [exhange]: {
      FO: NFOdictionaryFormat.dictionaryFormat,
      CM: CMdictionaryFormat.dictionaryFormat,
    },
  };
}

async function extractRowsFromLatestFile(latest_Filename_And_Path) {
  return new Promise((resolve, reject) => {
    const filePath = path.join(
      latest_Filename_And_Path.folderPath,
      latest_Filename_And_Path.fileName
    );
    fs.readFile(filePath, "utf-8", (err, data) => {
      if (err) {
        console.log(
          `Error while reading the file : ${latest_Filename_And_Path}`,
          err
        );
        return;
      }
      const rows = data.split("\n");
      // const rows = data.split("\n");
      resolve(rows);
    });
  });
}

function returnDataInDictionaryAndStringFormat(fileType, rows) {
  if (fileType === "NSEFO") {
    const { dictionaryFormat, stringFormat } =
      return_Converted_Data_From_NFO_File(rows);
    return { dictionaryFormat, stringFormat };
  } else if (fileType === "NSECM") {
    const { dictionaryFormat, stringFormat } =
      return_Converted_Data_From_CM_File(rows);
    return { dictionaryFormat, stringFormat };
  }
}

function return_Converted_Data_From_NFO_File(rows) {
  const TOKEN_INDEX = 0;
  const OPTION_TYPE_INDEX = 2;
  const OPTION_INDEX = 6;
  const EXPIRY_INDEX = 4;
  const SYMBOL_INDEX = 3;
  const STRIKE_INDEX = 5;
  const PRD_TO_TRADE_INDEX = 7;
  const LOT_SIZE_INDEX = 9;
  const NAME_INDEX = 18;
  const MULTIPLIER_INDEX = 71;
  const MAX_TRADE_QTY_INDEX = 40;

  // ***** This below function will return object *****

  // const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
  //   const parts = data.split(",");
  //   const key = `${parts[SYMBOL_INDEX]}`;
  //   const val = {
  //     token: parts[TOKEN_INDEX] || "not Present",
  //     option: parts[OPTION_INDEX] || "not Present",
  //     expiry: parts[EXPIRY_INDEX] || "not Present",
  //     symbol: parts[SYMBOL_INDEX] || "not Present",
  //     strike: parts[STRIKE_INDEX] || "not Present",
  //     lotSize: parts[LOT_SIZE_INDEX] || "not Present",
  //     name: parts[NAME_INDEX] || "not Present",
  //     multiplier: parts[MULTIPLIER_INDEX] || "not Present",
  //     MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
  //     // StockNm:parts[18] || "undefined"
  //   };
  //   if (acc[key]) {
  //     acc[key].push(val);
  //   } else {
  //     acc[key] = [val];
  //   }
  //   return acc;
  // }, {});

  const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    const token = `${parts[TOKEN_INDEX]}`;
    const symbol = `${parts[SYMBOL_INDEX]}`;
    const optionType = `${parts[OPTION_TYPE_INDEX]}`;
    const option = `${parts[OPTION_INDEX]}`;

    if (
      parts[OPTION_TYPE_INDEX] === "FUTIDX" ||
      parts[OPTION_TYPE_INDEX] === "FUTSTK" ||
      parts[PRD_TO_TRADE_INDEX] === "1"
    ) {
      const val = {
        tkn: parts[TOKEN_INDEX] || "-",
        opt: parts[OPTION_INDEX] || "-",
        exp: parts[EXPIRY_INDEX] || "-",
        sym: parts[SYMBOL_INDEX] || "-",
        str: parts[STRIKE_INDEX] || "-",
        lot: parts[LOT_SIZE_INDEX] || "-",
        name: parts[NAME_INDEX] || "-",
        mlpr: parts[MULTIPLIER_INDEX] || "-",
        Mtq: parts[MAX_TRADE_QTY_INDEX] || "-",
      };

      // if (acc[symbol] && acc[symbol][optionType]) {
      //   acc[symbol] = {
      //     ...acc[symbol],
      //     [optionType]: [...acc[symbol][optionType], val],
      //   };
      // } else {
      //   acc[symbol] = {
      //     ...acc[symbol],
      //     [optionType]: [val],
      //   };
      // }

      if (
        acc[symbol] &&
        acc[symbol][optionType] &&
        acc[symbol][optionType][option]
      ) {
        acc[symbol] = {
          ...acc[symbol],
          [optionType]: {
            ...acc[symbol][optionType],
            [option]: { ...acc[symbol][optionType][option], [token]: val },
          },
        };
      } else {
        if (acc[symbol] && acc[symbol][optionType]) {
          acc[symbol] = {
            ...acc[symbol],
            [optionType]: {
              ...acc[symbol][optionType],
              [option]: { [token]: val },
            },
          };
        } else {
          acc[symbol] = {
            ...acc[symbol],
            [optionType]: {
              [option]: { [token]: val },
            },
          };
        }
      }
    }

    return acc;
  }, {});

  // const EntireRowsData_Dictionary_Format_Extracted_Strike_Prices = Object.keys(
  //   EntireRowsData_Dictionary_Format
  // ).reduce((acc, symbol, i) => {
  //   const arr = [];
  //   Object.keys(EntireRowsData_Dictionary_Format[symbol]).forEach(
  //     (optionType, i) => {
  //       Object.keys(
  //         EntireRowsData_Dictionary_Format[symbol][optionType]
  //       ).forEach((option, i) => {
  //         Object.keys(
  //           EntireRowsData_Dictionary_Format[symbol][optionType][option]
  //         ).forEach((token, i) => {
  //           const strikePrice =
  //             EntireRowsData_Dictionary_Format[symbol][optionType][option][
  //               token
  //             ].str;
  //           // const strikePrice = val[4];
  //           arr.push(
  //             `${strikePrice}^${symbol}^${optionType}^${option}^${token}`
  //           );
  //         });
  //       });
  //     }
  //   );
  //   return {
  //     ...acc,
  //     [symbol]: {
  //       ...EntireRowsData_Dictionary_Format[symbol],
  //       searchQueryStrings: arr,
  //     },
  //   };
  // }, {});

  return {
    dictionaryFormat: EntireRowsData_Dictionary_Format,
    // dictionaryFormat: EntireRowsData_Dictionary_Format_Extracted_Strike_Prices,
    // stringFormat: EntireRowsData_String_Format_Extracted_Strike_Prices,
  };
}

// function return_Converted_Data_From_NFO_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_TYPE_INDEX = 2;
//   const OPTION_INDEX = 6;
//   const EXPIRY_INDEX = 4;
//   const SYMBOL_INDEX = 3;
//   const STRIKE_INDEX = 5;
//   const PRD_TO_TRADE_INDEX = 7;
//   const LOT_SIZE_INDEX = 9;
//   const NAME_INDEX = 18;
//   const MULTIPLIER_INDEX = 71;
//   const MAX_TRADE_QTY_INDEX = 40;

//   // ***** This below function will return object *****

//   const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     const key = `${parts[SYMBOL_INDEX]}`;
//     const val = {
//       token: parts[TOKEN_INDEX] || "not Present",
//       option: parts[OPTION_INDEX] || "not Present",
//       expiry: parts[EXPIRY_INDEX] || "not Present",
//       symbol: parts[SYMBOL_INDEX] || "not Present",
//       strike: parts[STRIKE_INDEX] || "not Present",
//       lotSize: parts[LOT_SIZE_INDEX] || "not Present",
//       name: parts[NAME_INDEX] || "not Present",
//       multiplier: parts[MULTIPLIER_INDEX] || "not Present",
//       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
//       // StockNm:parts[18] || "undefined"
//     };
//     if (acc[key]) {
//       acc[key].push(val);
//     } else {
//       acc[key] = [val];
//     }
//     return acc;
//   }, {});

//   const EntireRowsData_String_Format = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     const token = `${parts[TOKEN_INDEX]}`;
//     const symbol = `${parts[SYMBOL_INDEX]}`;
//     const optionType = `${parts[OPTION_TYPE_INDEX]}`;
//     const option = `${parts[OPTION_INDEX]}`;

//     if (
//       parts[OPTION_TYPE_INDEX] === "FUTIDX" ||
//       parts[OPTION_TYPE_INDEX] === "FUTSTK" ||
//       parts[PRD_TO_TRADE_INDEX] === "1"
//     ) {
//       const val = `${parts[TOKEN_INDEX]}^${
//         parts[OPTION_INDEX]
//       }^${convertUnixToMonthYear(parts[EXPIRY_INDEX])}^${parts[SYMBOL_INDEX]}^${
//         parts[STRIKE_INDEX]
//       }^${parts[LOT_SIZE_INDEX]}^${parts[NAME_INDEX]}^${
//         parts[LOT_SIZE_INDEX]
//       }^${parts[MULTIPLIER_INDEX]}^${parts[MAX_TRADE_QTY_INDEX]}`;

//       // if (acc[symbol] && acc[symbol][optionType]) {
//       //   acc[symbol] = {
//       //     ...acc[symbol],
//       //     [optionType]: [...acc[symbol][optionType], val],
//       //   };
//       // } else {
//       //   acc[symbol] = {
//       //     ...acc[symbol],
//       //     [optionType]: [val],
//       //   };
//       // }

//       if (
//         acc[symbol] &&
//         acc[symbol][optionType] &&
//         acc[symbol][optionType][option]
//       ) {
//         acc[symbol] = {
//           ...acc[symbol],
//           [optionType]: {
//             ...acc[symbol][optionType],
//             [option]: { ...acc[symbol][optionType][option], [token]: val },
//           },
//         };
//       } else {
//         if (acc[symbol] && acc[symbol][optionType]) {
//           acc[symbol] = {
//             ...acc[symbol],
//             [optionType]: {
//               ...acc[symbol][optionType],
//               [option]: { [token]: val },
//             },
//           };
//         } else {
//           acc[symbol] = {
//             ...acc[symbol],
//             [optionType]: {
//               [option]: { [token]: val },
//             },
//           };
//         }
//       }
//     }

//     return acc;
//   }, {});

//   // const EntireRowsData_String_Format_Sorted_By_Dates = Object.keys(
//   //   EntireRowsData_String_Format
//   // ).reduce((acc, symbol, i) => {
//   //   const newObj = Object.keys(EntireRowsData_String_Format[symbol]).reduce(
//   //     (accu, optionType, i) => {
//   //       EntireRowsData_String_Format[symbol][optionType];
//   //       return {
//   //         ...accu,
//   //         [optionType]: sortContractsByDates({
//   //           currentDate: new Date(),
//   //           contracts: EntireRowsData_String_Format[symbol][optionType],
//   //         }),
//   //       };
//   //     },
//   //     {}
//   //   );
//   //   return { ...acc, [symbol]: newObj };
//   // }, {});

//   const EntireRowsData_String_Format_Extracted_Strike_Prices = Object.keys(
//     EntireRowsData_String_Format
//   ).reduce((acc, symbol, i) => {
//     const arr = [];
//     Object.keys(EntireRowsData_String_Format[symbol]).forEach(
//       (optionType, i) => {
//         Object.keys(EntireRowsData_String_Format[symbol][optionType]).forEach(
//           (option, i) => {
//             Object.keys(
//               EntireRowsData_String_Format[symbol][optionType][option]
//             ).forEach((token, i) => {
//               const val =
//                 EntireRowsData_String_Format[symbol][optionType][option][
//                   token
//                 ].split("^");
//               const strikePrice = val[4];
//               arr.push(
//                 `${strikePrice}^${symbol}^${optionType}^${option}^${token}`
//               );
//             });
//           }
//         );
//       }
//     );
//     return {
//       ...acc,
//       [symbol]: {
//         ...EntireRowsData_String_Format[symbol],
//         searchQueryStrings: arr,
//       },
//     };
//   }, {});

//   return {
//     dictionaryFormat: EntireRowsData_Dictionary_Format,
//     stringFormat: EntireRowsData_String_Format_Extracted_Strike_Prices,
//   };
// }

function return_Converted_Data_From_CM_File(rows) {
  const TOKEN_INDEX = 0;
  const SYMBOL_INDEX = 1;
  const SCRTY_SRC_INDEX = 2;
  const OPTION_INDEX = null;
  const EXPIRY_INDEX = null;
  const NAME_INDEX = 1;
  const FNAME_INDEX = 3;
  const STRIKE_INDEX = null;
  const LOT_SIZE_INDEX = 5;
  const PRD_TO_TRD_INDEX = 16;
  const MAX_TRADE_QTY_INDEX = 33;

  // ***** This below function will return object *****

  // const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
  //   const parts = data.split(",");
  //   const key = `${parts[SYMBOL_INDEX]}`;
  //   const val = {
  //     token: parts[TOKEN_INDEX] || "not Present",
  //     symbol: parts[SYMBOL_INDEX] || "not Present",
  //     option: "",
  //     expiry: "",
  //     fname: parts[FNAME_INDEX] || "not Present",
  //     strike: "",
  //     lotSize: parts[LOT_SIZE_INDEX] || "not Present",
  //     multiplier: "",
  //     MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
  //     // StockNm:parts[18] || "undefined"
  //   };
  //   if (acc[key]) {
  //     acc[key].push(val);
  //   } else {
  //     acc[key] = [val];
  //   }
  //   return acc;
  // }, {});

  const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    if (parts[SCRTY_SRC_INDEX] === "EQ" && parts[PRD_TO_TRD_INDEX] === "0") {
      const key = `${parts[SYMBOL_INDEX]}`;
      const val = {
        tkn: parts[TOKEN_INDEX] || "not Present",
        sym: parts[SYMBOL_INDEX] || "not Present",
        fname: parts[FNAME_INDEX] || "not Present",
      };

      // if (acc[key] && acc[key].CM) {
      //   acc[key] = {
      //     CM: [...acc[key].CM, val],
      //   };
      // } else {
      acc[key] = {
        CM: val,
      };
      // }
    }

    return acc;
  }, {});

  return {
    dictionaryFormat: EntireRowsData_Dictionary_Format,
  };
}

// function return_Converted_Data_From_CM_File(rows) {
//   const TOKEN_INDEX = 0;
//   const SYMBOL_INDEX = 1;
//   const SCRTY_SRC_INDEX = 2;
//   const OPTION_INDEX = null;
//   const EXPIRY_INDEX = null;
//   const NAME_INDEX = 1;
//   const FNAME_INDEX = 3;
//   const STRIKE_INDEX = null;
//   const LOT_SIZE_INDEX = 5;
//   const PRD_TO_TRD_INDEX = 16;
//   const MAX_TRADE_QTY_INDEX = 33;

//   // ***** This below function will return object *****

//   const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     const key = `${parts[SYMBOL_INDEX]}`;
//     const val = {
//       token: parts[TOKEN_INDEX] || "not Present",
//       symbol: parts[SYMBOL_INDEX] || "not Present",
//       option: "",
//       expiry: "",
//       fname: parts[FNAME_INDEX] || "not Present",
//       strike: "",
//       lotSize: parts[LOT_SIZE_INDEX] || "not Present",
//       multiplier: "",
//       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
//       // StockNm:parts[18] || "undefined"
//     };
//     if (acc[key]) {
//       acc[key].push(val);
//     } else {
//       acc[key] = [val];
//     }
//     return acc;
//   }, {});

//   const EntireRowsData_String_Format = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     if (parts[SCRTY_SRC_INDEX] === "EQ" && parts[PRD_TO_TRD_INDEX] === "1") {
//       const key = `${parts[SYMBOL_INDEX]}^${parts[FNAME_INDEX]}`;
//       const val = `${parts[TOKEN_INDEX]}^${parts[SYMBOL_INDEX]}^${parts[FNAME_INDEX]}`;

//       if (acc[key] && acc[key].CM) {
//         acc[key] = {
//           CM: [...acc[key].CM, val],
//         };
//       } else {
//         acc[key] = {
//           CM: [val],
//         };
//       }
//     }

//     return acc;
//   }, {});

//   return {
//     dictionaryFormat: EntireRowsData_Dictionary_Format,
//     stringFormat: EntireRowsData_String_Format,
//   };
// }

const extractNamesFromContracts = ({ symbol, contracts }) => {
  const allNames = contracts.reduce((acc, curr, i) => {
    const contractObj = curr.split("^");
    const fullName = contractObj[2];
    // acc[symbol] = { ...acc[symbol], [fullName]: symbol };
    if (!acc.includes(fullName + "_" + symbol)) {
      acc.push(fullName + "_" + symbol);
    }
    // console.log(fullName + "_" + symbol);
    return acc;
  }, []);
  return allNames;
};

// function returnDataInDictionaryAndStringFormat(fileType, rows) {
//   let dictionaryFormat;
//   let stringFormat;
//   switch (fileType) {
//     case "NSEFO":
//       dictionaryFormat = return_Dictionary_From_NFO_File(rows);
//       stringFormat = return_String_From_NFO_File(rows);
//       break;
//     case "NSECM":
//       dictionaryFormat = return_Dictionary_From_NCM_File(rows);
//       stringFormat = return_String_From_NCM_File(rows);
//       break;
//     default:
//       break;
//   }

//   return { dictionaryFormat, stringFormat };
// }

// function return_Dictionary_From_NFO_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = 6;
//   const EXPIRY_INDEX = 4;
//   const NAME_INDEX = 3;
//   const STRIKE_INDEX = 5;
//   const LOT_SIZE_INDEX = 9;
//   const MULTIPLIER_INDEX = 71;
//   const MAX_TRADE_QTY_INDEX = 40;

//   // ***** This below function will return object *****

//   const EntireRowsData_NFO = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[`${parts[TOKEN_INDEX]}`] = {
//       token: parts[TOKEN_INDEX] || "not Present",
//       option: parts[OPTION_INDEX] || "not Present",
//       expiry: parts[EXPIRY_INDEX] || "not Present",
//       name: parts[NAME_INDEX] || "not Present",
//       strike: parts[STRIKE_INDEX] || "not Present",
//       lotSize: parts[LOT_SIZE_INDEX] || "not Present",
//       multiplier: parts[MULTIPLIER_INDEX] || "not Present",
//       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
//       // StockNm:parts[18] || "undefined"
//     };
//     return acc;
//   }, {});

//   // ******  This below function will return array ******
//   // const EntireRowsData = rows.map((data,i)=>{
//   //   const parts = data.split(',')

//   //   return {
//   //     [`NFO_${parts[TOKEN_INDEX]}`]: { // Create dynamic key
//   //       token: parts[TOKEN_INDEX],
//   //       option: parts[OPTION_INDEX],
//   //       expiry: parts[EXPIRY_INDEX],
//   //       name: parts[NAME_INDEX],
//   //       strike: parts[STRIKE_INDEX],
//   //       lotSize: parts[LOT_SIZE_INDEX],
//   //       multiplier: parts[MULTIPLIER_INDEX],
//   //       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX]
//   //     }
//   //   }

//   // })
//   return EntireRowsData_NFO;
// }

// function return_Dictionary_From_NCM_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = null;
//   const EXPIRY_INDEX = null;
//   const NAME_INDEX = 1;
//   const FNAME_INDEX = 3;
//   const STRIKE_INDEX = null;
//   const LOT_SIZE_INDEX = 5;
//   const MULTIPLIER_INDEX = null;
//   const MAX_TRADE_QTY_INDEX = 33;

//   const EntireRowsData_NCM = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[`${parts[TOKEN_INDEX]}`] = {
//       token: parts[TOKEN_INDEX] || "not Present",
//       option: "",
//       expiry: "",
//       name: parts[NAME_INDEX] || "not Present",
//       fname: parts[FNAME_INDEX] || "not Present",
//       strike: "",
//       lotSize: parts[LOT_SIZE_INDEX] || "not Present",
//       multiplier: "",
//       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
//       // StockNm:parts[18] || "undefined"
//     };

//     return acc;
//   }, {});
//   return EntireRowsData_NCM;
// }

// function return_String_From_NFO_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = 6;
//   const EXPIRY_INDEX = 4;
//   const NAME_INDEX = 3;
//   const STRIKE_INDEX = 5;
//   const LOT_SIZE_INDEX = 9;
//   const MULTIPLIER_INDEX = 71;
//   const MAX_TRADE_QTY_INDEX = 40;

//   // ***** This below function will return object *****

//   const EntireRowsData_NFO = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[
//       `${parts[TOKEN_INDEX]}`
//     ] = `${parts[TOKEN_INDEX]}^${parts[OPTION_INDEX]}^${parts[EXPIRY_INDEX]}^${parts[NAME_INDEX]}^${parts[STRIKE_INDEX]}^${parts[LOT_SIZE_INDEX]}^${parts[LOT_SIZE_INDEX]}^${parts[MULTIPLIER_INDEX]}^${parts[MAX_TRADE_QTY_INDEX]}`;

//     return acc;
//   }, {});
//   return EntireRowsData_NFO;
// }

// function return_String_From_NCM_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = null;
//   const EXPIRY_INDEX = null;
//   const NAME_INDEX = 1;
//   const FNAME_INDEX = 3;
//   const STRIKE_INDEX = null;
//   const LOT_SIZE_INDEX = 5;
//   const MULTIPLIER_INDEX = null;
//   const MAX_TRADE_QTY_INDEX = 33;

//   const EntireRowsData_NCM = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[`${parts[TOKEN_INDEX]}`] = `${parts[TOKEN_INDEX]}^${""}^${""}^${
//       parts[NAME_INDEX]
//     }^${parts[FNAME_INDEX]}^${""}^${parts[LOT_SIZE_INDEX]}^${""}^${
//       parts[MAX_TRADE_QTY_INDEX]
//     }`;

//     return acc;
//   }, {});

//   return EntireRowsData_NCM;
// }

// function checkFileAndReturnFileDictionary(fileType, rows) {
//   let fileDictionary = {};
//   let fileData;
//   switch (fileType) {
//     case "NSEFO":
//       fileData = return_Dictionary_From_NFO_File(rows);
//       break;
//     case "NSECM":
//       fileData = return_Dictionary_From_NCM_File(rows);
//       break;
//     default:
//       break;
//   }

//   fileDictionary[fileType] = {
//     data: fileData,
//   };

//   return fileDictionary;
// }
// function checkFileAndReturnFileString(fileType, rows) {
//   let fileData = {};
//   let fileDataString = "";

//   switch (fileType) {
//     case "NSEFO":
//       fileDataString = return_String_From_NFO_File(rows);
//       break;
//     case "NSECM":
//       fileDataString = return_String_From_NCM_File(rows);
//       break;
//     default:
//       break;
//   }
//   // console.log(fi);

//   fileData[fileType] = fileDataString;

//   return fileData;
// }
