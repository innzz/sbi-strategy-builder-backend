export const GlobalVar = {
  fileDictionary: {},
  limitedInitialContracts: {},
  fileStringData: {},
  extracted: {},
};


//Server Up Time Store
let SERVER_UP_TIME = null;
export const setServerUpTime = (date= null) => {
  SERVER_UP_TIME = date;
};
export const getServerUpTime = (date= null) => {
  return SERVER_UP_TIME;
};
