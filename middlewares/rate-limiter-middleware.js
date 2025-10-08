import rateLimit from "express-rate-limit";

export const customLimiter = rateLimit({
  windowMs: 1000, // 10 seconds
  max: 10,
  keyGenerator: async (req, res) => {
    const { uid } = res.locals.params;
    const key = uid;
    // console.log("Key used for rate limiting:", uid);
    return key;
  },
  message: { error: "Too many requests, please try again later." },
  statusCode: 429,
  headers: true,
  handler: (req, res, next, options) => {
    // console.log({ custom: "limitter" });
    const retryAfter = Math.ceil(options.windowMs / 1000); // should be 10
    res.set("Retry-After", retryAfter.toString());
    const { uid } = res.locals.params;
    console.log("Rate limit hit for:", uid);
    next(new Error(`Rate limit hit for UID: ${uid}`));
    // res.status(options.statusCode).json({
    //   error: options.message.error,
    // });
  },
});
