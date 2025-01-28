import { GlobalVar } from "../store/GlobalVar.js";
import { sendSuccessResponse } from "../utils/send-status.js";

export const getContracts = (req, res) => {
  try {
    return sendSuccessResponse(
      res,
      GlobalVar.fileStringData,
      "Successfully Fetched Contracts!",
      200
    );
  } catch (err) {
    console.log("ERROR", err);
  }
};
