import { isPlainObject } from "../helpers/commonHelpers.js";
import { getFormattedTime } from "../helpers/dateHelpers.js";

class LatencyTracker {
  constructor(intervalMs = 15 * 60 * 1000) {
    // 15 minutes default

    this.intervalMs = intervalMs;
    this.fromTime = getFormattedTime();

    this.trackers = {}; // nested object structure

    setInterval(() => {
      this.flushAll();
      this.fromTime = getFormattedTime();
      return;
    }, this.intervalMs);
  }

  // Helper to ensure nested structure exists
  getEndpointData({ endpoint }) {
    if (!this.trackers[endpoint]) this.trackers[endpoint] = {};

    return this.trackers[endpoint];
  }

  getMethodData({ endpoint, method }) {
    if (!this.trackers[endpoint]) this.getEndpointData({ endpoint });

    if (!this.trackers[endpoint][method])
      this.trackers[endpoint][method] = {
        metrics: {
          totalCount: 0,
          successCount: 0,
          failCount: 0,
          overallStatus: "good",
          activityStatus: "active",
        },
      };

    return this.trackers[endpoint][method];
  }

  getStatusData({ endpoint, method, status }) {
    if (!this.trackers[endpoint]) this.getEndpointData({ endpoint });

    if (!this.trackers[endpoint][method])
      this.getMethodData({ endpoint, method });

    if (!this.trackers[endpoint][method][status])
      this.trackers[endpoint][method][status] = {};

    return this.trackers[endpoint][method][status];
  }

  getStatusCodeData({ endpoint, method, status, statusCode }) {
    if (!this.trackers[endpoint]) this.getEndpointData({ endpoint });

    if (!this.trackers[endpoint][method])
      this.getMethodData({ endpoint, method });

    if (!this.trackers[endpoint][method][status])
      this.getStatusData({ endpoint, method, status });

    if (!this.trackers[endpoint][method][status][statusCode])
      this.trackers[endpoint][method][status][statusCode] = {
        count: 0,
        recentRequestAt: "",
        latency: {
          average: 0,
          min: Infinity,
          max: -Infinity,
          sum: 0,
          count: 0,
        },
        // details: [],
      };

    return this.trackers[endpoint][method][status][statusCode];
  }

  getTracker({ endpoint, method, status, statusCode }) {
    // if (!this.trackers[endpoint]) this.trackers[endpoint] = {};
    if (!this.trackers[endpoint]) this.getEndpointData({ endpoint });

    // if (!this.trackers[endpoint][method]) this.trackers[endpoint][method] = {};
    if (!this.trackers[endpoint][method])
      this.getMethodData({ endpoint, method });

    // if (!this.trackers[endpoint][method][status])
    //   this.trackers[endpoint][method][status] = {};
    if (!this.trackers[endpoint][method][status])
      this.getStatusData({ endpoint, method, status });

    // if (!this.trackers[endpoint][method][status][statusCode]) {
    //   this.trackers[endpoint][method][status][statusCode] = {
    //     min: Infinity,
    //     max: -Infinity,
    //     sum: 0,
    //     count: 0,
    //     history: [],
    //   };
    // }
    if (!this.trackers[endpoint][method][status][statusCode]) {
      this.getStatusCodeData({ endpoint, method, status, statusCode });
    }

    return this.trackers[endpoint][method][status][statusCode];
  }

  record({ endpoint, method, status, statusCode, latencySeconds }) {
    const methodData = this.getMethodData({
      endpoint,
      method,
    });
    methodData["metrics"]["totalCount"] += 1;
    methodData["metrics"][
      status === "success" ? "successCount" : "failCount"
    ] += 1;
    const statusCodeData = this.getTracker({
      endpoint,
      method,
      status,
      statusCode,
    });
    statusCodeData.count += 1;
    statusCodeData.recentRequestAt = getFormattedTime();
    const latencyDetails = statusCodeData.latency;
    //So initially t.min will be Infinty that means any numbers > 99999 and suppose latency is 0.2565 so below Math.min is comparing both numbers and latency is less than t.min so it will set 0.2565 as new min vice versa for max initially t.max will be -Infinity that means any number less than -99999
    latencyDetails.min = Math.min(latencyDetails.min, latencySeconds);
    latencyDetails.max = Math.max(latencyDetails.max, latencySeconds);
    latencyDetails.sum += latencySeconds;
    latencyDetails.count += 1;
    const avg = latencyDetails.sum / latencyDetails.count;
    latencyDetails.average = avg;
  }

  flushAll() {
    const flushRecursive = (obj) => {
      for (const key in obj) {
        const t = obj[key];
        if (t && typeof t === "object" && "details" in t) {
          const latencyDetails = t.latency;
          if (latencyDetails.count === 0) continue;

          //   const avg = latencyDetails.sum / latencyDetails.count;

          // const snapshot = {
          //   from: getFormattedTime(this.fromTime),
          //   to: getFormattedTime(),
          //   min: latencyDetails.min,
          //   max: latencyDetails.max,
          //   average: latencyDetails.average,
          //   count: latencyDetails.count,
          // };

          //   latencyDetails.history.push(snapshot);
          // t.details.push(snapshot);

          // reset current stats
          //we are using infinity because it later compares with the latencies check on record function - By Inzamam 24-09-25
          latencyDetails.min = Infinity;
          latencyDetails.max = -Infinity;
          latencyDetails.sum = 0;
          latencyDetails.count = 0;
          latencyDetails.average = 0;
        } else {
          if (isPlainObject(t)) {
            flushRecursive(t); // go deeper
          }
        }
      }
    };
    flushRecursive(this.trackers);
  }

  getHistory({ endpoint, method, status, statusCode }) {
    return (
      this.trackers[endpoint]?.[method]?.[status]?.[statusCode]?.history || []
    );
  }
}

export const latencyTracker = new LatencyTracker(1 * 60 * 1000); //1 minutes

// export default LatencyTracker;
