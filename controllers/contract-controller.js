import { sendSuccessResponse } from "../utils/send-status.js";

export const getContracts = (req, res) => {
  try {
    return sendSuccessResponse(res, { data: "wow" }, "Login successful", 200);
  } catch (err) {
    console.log("ERROR", err);
  }
};
