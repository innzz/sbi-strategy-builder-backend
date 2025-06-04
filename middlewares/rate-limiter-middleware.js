import rateLimit from "express-rate-limit";

export const customLimiter = rateLimit({
  windowMs: 1000, // 10 seconds
  max: 10,
  keyGenerator: (req, res) => {
    const key = req.query.AUTH || req.ip;
    console.log("Key used for rate limiting:", key);
    return key;
  },
  message: { error: "Too many requests, please try again later." },
  statusCode: 429,
  headers: true,
  handler: (req, res, next, options) => {
    const retryAfter = Math.ceil(options.windowMs / 1000); // should be 10
    res.set("Retry-After", retryAfter.toString());
    console.log("Rate limit hit for:", req.query.AUTH || req.ip);
    res.status(options.statusCode).json({
      error: options.message.error,
    });
  },
});
