import { getLegsOfUnderlyingHandler } from "../handlers/contract-handler.js";
import { GlobalVar } from "../store/GlobalVar.js";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../utils/send-status.js";

export const getContracts = (req, res) => {
  try {
    return sendSuccessResponse(
      res,
      GlobalVar.fileDictionary,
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

export const getInitialContracts = (req, res) => {
  try {
    return sendSuccessResponse(
      res,
      GlobalVar.limitedInitialContracts,
      "Successfully Fetched Contracts!",
      200
    );
  } catch (err) {
    console.log("ERROR", err);
  }
};
