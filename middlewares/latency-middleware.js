import { latencyTracker } from "../utils/latencyTracker.js";

export function getLatencyOfApi(req, res, next) {
  const skipEnpoints = [""];
  const endpoint = req.route?.path || req.originalUrl.split("?")[0];
  if (skipEnpoints.includes(endpoint)) {
    return next();
  }
  const start = process.hrtime();

  res.on("finish", () => {
    const diff = process.hrtime(start);
    const latencySeconds = diff[0] + diff[1] / 1e9; //Convert to seconds
    const method = req.method;
    const statusCode = res.statusCode.toString();
    const status = statusCode.startsWith("2") ? "success" : "error";
    latencyTracker.record({
      endpoint,
      method,
      status,
      statusCode,
      latencySeconds,
    });
    console.log({
      endpoint,
      method,
      status,
      statusCode,
      latencyTracker: latencyTracker.trackers,
    });
    req.apiLatency = latencySeconds;
    // return res.status(200).json({
    //   req: req,
    // });
  });
  next();
}
