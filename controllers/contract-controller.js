import { getLegsOfUnderlyingHandler } from "../handlers/contract-handler.js";
import { encryptAES } from "../handlers/encryption-handler.js";
import { GlobalVar } from "../store/GlobalVar.js";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../utils/send-status.js";

export const getContracts = (req, res) => {
  const encryptedData = encryptAES(GlobalVar.fileDictionary);
  try {
    return sendSuccessResponse(
      res,
      encryptedData,
      "Successfully Fetched Contracts!",
      200
    );
  } catch (err) {
    console.log("ERROR", err);
  }
};

export const getLegsOfUnderlying = (req, res) => {
  const underlyingName = req.params.underlying;
  try {
    if (underlyingName) {
      const underlying = getLegsOfUnderlyingHandler({ underlyingName });
      return sendSuccessResponse(
        res,
        underlying,
        "Successfully Fetched Contracts!",
        200
      );
    } else {
      return sendErrorResponse(res, "Underlying not found!", 404);
    }
  } catch (err) {
    console.log("ERROR", err);
    return sendErrorResponse(res, err, 404);
  }
};
