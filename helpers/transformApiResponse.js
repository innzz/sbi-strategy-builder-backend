export function transformApiResponse(rawData) {
  const API_MONITORING = {};

  const apiRouteMapping = {
    strategyApi: "/strategy/backend/v1/contract",
    fetchOrders: "/strategy/backend/v1/fetch-orders",
    fetchOrdersID: "/strategy/backend/v1/fetch-orders-id",
    fundsApi: "/strategy/backend/v1/funds",
    requiredFundsApi: "/strategy/backend/v1/required-funds",
    fundHoldApi: "/strategy/backend/v1/fund-hold",
  };

  for (const apiGroup in rawData) {
    for (const apiName in rawData[apiGroup]) {
      const apiData = rawData[apiGroup][apiName];

      if (apiData.totalHitsCount === 0) {
        continue;
      }

      if (!API_MONITORING[apiGroup]) {
        API_MONITORING[apiGroup] = {};
      }
      const route = apiName;
      // apiRouteMapping[apiName] || `/strategy/backend/v1/${apiName}`;

      const successLatency = apiData.success?.["200"]?.latency?.average || 0;
      const errorBlock = Object.values(apiData.error || {})[0];
      const failureLatency = errorBlock?.latency?.average || 0;

      API_MONITORING[apiGroup][route] = {
        GET: {
          metrics: {
            lastSuccessAt: apiData.success?.["200"]?.details?.[0]?.to
              ? toISO(apiData.success["200"].details[0].to)
              : null,
            lastFailureAt: errorBlock?.details?.[0]?.to
              ? toISO(errorBlock.details[0].to)
              : null,
            totalHits: apiData.totalHitsCount || 0,
            successCount: apiData.successCount || 0,
            failCount: apiData.failCount || 0,
            successLatency,
            failureLatency,
            overAlllatency: ((successLatency + failureLatency) / 2).toFixed(2),
            overallStatus:
              apiData.failCount > 0
                ? "warning"
                : apiData.successCount > 0
                ? "ok"
                : "inactive",
            activityStatus: apiData.totalHitsCount > 0 ? "active" : "inactive",
          },
          success: {},
          error: {},
        },
      };

      // Map success responses
      for (const code in apiData.success) {
        const sBlock = apiData.success[code];
        API_MONITORING[apiGroup][route].GET.success[code] = {
          totalCount: sBlock.totalCount,
          recentRequestAt: sBlock.details?.[0]?.to || null,
          latency: sBlock.latency,
          details: sBlock.details.map((d) => ({
            from: d.from,
            to: d.to,
            message: "Request processed successfully",
            average: d.average,
            min: d.min,
            max: d.max,
            totalHitCounts: d.count,
          })),
        };
      }

      // Map error responses
      for (const code in apiData.error) {
        const eBlock = apiData.error[code];
        API_MONITORING[apiGroup][route].GET.error[code] = {
          totalCount: eBlock.totalCount,
          recentRequestAt: eBlock.details?.[0]?.to || null,
          latency: eBlock.latency,
          details: eBlock.details.map((d) => ({
            timeStamp: toISO(d.to),
            from: d.from,
            to: d.to,
            message: "Unauthorized access attempt",
            average: d.average,
            min: d.min,
            max: d.max,
            totalHitCounts: d.count,
          })),
        };
      }
    }
  }

  return { API_MONITORING };
}
