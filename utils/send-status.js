import { encryptAES } from "../handlers/encryption-handler.js";
import { checkIsValidRouteForHealthMonitoring } from "../controllers/contract-controller.js";
export const sendSuccessResponse = (
  res,
  data = {},
  message = "Success",
  statusCode = 200
) => {
  const encryptedData = encryptAES({
    success: true,
    message,
    data,
  });
  // console.log({ statusCode: req });
  // checkIsValidRouteForHealthMonitoring(res);
  // console.log("encryptedData", encryptedData);

  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendErrorResponse = (
  res,
  error = "An error occurred",
  statusCode = 500
) => {
  const encryptedData = encryptAES({
    success: false,
    message: error,
  });
  console.log({ error });
  checkIsValidRouteForHealthMonitoring(res, statusCode);
  return res.status(statusCode).json(encryptedData);
};
