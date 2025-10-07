import { getLegsOfUnderlyingHandler } from "../handlers/contract-handler.js";
import { GlobalVar } from "../store/GlobalVar.js";
import { HealthVar } from "../store/HealthVar.js";
import {
  categoryConstants,
  routesCategory,
} from "../helpers/routes-category.js";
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
    return sendErrorResponse(res, err, 404);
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
    //  console.log("ERROR", err);
    return sendErrorResponse(res, err, 400);
  }
};

export const checkIsValidRouteForHealthMonitoring = (res, statusCodeArg) => {
  let routeKey = `${res.req.baseUrl}${res.req.path}`.replace(/\/+$/, "");
  let method = res.req.method;
  let statusCode = statusCodeArg || res.statusCode;

  if (!method || !statusCode || !routeKey) return;

  let notAllowedAPIEndPoints = ["/strategy/stocks-logo"];
  let isNotAllowedEndPoint = notAllowedAPIEndPoints.includes(routeKey);
  if (isNotAllowedEndPoint) {
    return;
  }
  ensureRouteStats(routeKey, method, statusCode, res);
};

export const ensureRouteStats = (routeKey, method, statusCode, res) => {
  // console.log("res", res);

  // This below condition will check the API routes exist
  let matchedCategory = routesCategory[routeKey] ?? categoryConstants.OTHER;

  if (!HealthVar.APIDetails[matchedCategory]) {
    HealthVar.APIDetails[matchedCategory] = {};
  }

  if (!HealthVar.APIDetails[matchedCategory][routeKey]) {
    HealthVar.APIDetails[matchedCategory][routeKey] = {};
  }
  if (!HealthVar.APIDetails[matchedCategory][routeKey][method]) {
    HealthVar.APIDetails[matchedCategory][routeKey][method] = {
      success: {},
      error: {},
    };
  }
  if (!HealthVar.APIDetails[matchedCategory][routeKey][method].metrics) {
    HealthVar.APIDetails[matchedCategory][routeKey][method].metrics = {
      lastSuccessAt: "",
      lastFailureAt: "",
      totalHits: 0,
      successCount: 0,
      failCount: 0,
      successLatency: 0.12,
      failureLatency: 0.8,
      overAlllatency: 0,
      overallStatus: "warning || high-risk || good",
      activityStatus: "active || Inactive",
    };
  }
  // Pick the right bucket (success vs error)
  const bucketKey = statusCode >= 200 && statusCode < 300 ? "success" : "error";

  /* 4️⃣  Make sure the bucket object exists */
  if (!HealthVar.APIDetails[matchedCategory][routeKey][method][bucketKey]) {
    HealthVar.APIDetails[matchedCategory][routeKey][method][bucketKey] = {};
  }

  /* 5️⃣  Increment the counter for this exact status code */
  const statusMap =
    HealthVar.APIDetails[matchedCategory][routeKey][method][bucketKey];

  if (statusMap[statusCode] === undefined) {
    // First time we see this status code → start at 1
    statusMap[statusCode] = {
      totalCount: 1,
      details: [
        {
          timeStamp: new Date().toLocaleString(),
          message: "sat",
        },
      ],
    };
  } else {
    // Subsequent hits → increment the existing count
    // statusMap[statusCode] += 1;
    statusMap[statusCode].totalCount += 1;
    statusMap[statusCode].details.push({
      timeStamp: new Date().toLocaleString(),
      message: "sun",
    });
  }
  updateMetricsDetails(matchedCategory, routeKey, method, statusCode, res);
};

function updateMetricsDetails(
  matchedCategory,
  routeKey,
  method,
  statusCode,
  res
) {
  if (statusCode >= 200 && statusCode < 300) {
    // This line will update the successCount in metrics
    HealthVar.APIDetails[matchedCategory][routeKey][
      method
    ].metrics.successCount += 1;

    // This line will update the lastSuccessTime in metrics
    HealthVar.APIDetails[matchedCategory][routeKey][
      method
    ].metrics.lastSuccessAt = new Date().toLocaleString();
  }
  if (statusCode >= 300) {
    // This line will update the failCount in metrics
    HealthVar.APIDetails[matchedCategory][routeKey][
      method
    ].metrics.failCount += 1;
    // This line will update the lastFailureAt in metrics
    HealthVar.APIDetails[matchedCategory][routeKey][
      method
    ].metrics.lastFailureAt = new Date().toLocaleString();
  }
  HealthVar.APIDetails[matchedCategory][routeKey][
    method
  ].metrics.totalHits += 1;
}
