class LatencyTracker {
  constructor(intervalMs = 15 * 60 * 1000) {
    // 15 minutes default

    this.intervalMs = intervalMs;

    this.trackers = {}; // nested object structure

    setInterval(() => this.flushAll(), this.intervalMs);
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
          totalHits: 0,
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
        totalCount: 0,
        recentRequestAt: "",
        latency: {
          average: 0,
          min: Infinity,
          max: -Infinity,
        },
        details: [],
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
    //     totalCount: 0,
    //     history: [],
    //   };
    // }
    if (!this.trackers[endpoint][method][status][statusCode]) {
      this.getStatusCodeData({ endpoint, method, status, statusCode });
    }

    return this.trackers[endpoint][method][status][statusCode];
  }

  record({ endpoint, method, status, statusCode, latencySeconds }) {
    const t = this.getTracker({ endpoint, method, status, statusCode });
    console.log({ t });
    //So initially t.min will be Infinty that means any numbers > 99999 and suppose latency is 0.2565 so below Math.min is comparing both numbers and latency is less than t.min so it will set 0.2565 as new min vice versa for max initially t.max will be -Infinity that means any number less than -99999
    t.min = Math.min(t.min, latencySeconds);
    t.max = Math.max(t.max, latencySeconds);
    t.sum += latencySeconds;
    t.totalCount += 1;
  }

  flushAll() {
    const flushRecursive = (obj) => {
      for (const key in obj) {
        const t = obj[key];

        if (t && typeof t === "object" && "details" in t) {
          if (t.totalCount === 0) continue;
          console.log({ t }, "in 2 minutez");

          const avg = t.sum / t.totalCount;

          const snapshot = {
            timestamp: new Date(),
            min: t.min,
            max: t.max,
            avg,
            totalCount: t.totalCount,
          };

          t.history.push(snapshot);

          // reset current stats
          //we are using infinity because it later compares with the latencies check on record function - By Inzamam 24-09-25
          t.min = Infinity;
          t.max = -Infinity;
          t.sum = 0;
          t.totalCount = 0;
        } else {
          flushRecursive(t); // go deeper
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

export const latencyTracker = new LatencyTracker(2 * 60 * 1000); //2 minutes

// export default LatencyTracker;
