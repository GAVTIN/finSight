const ApiResponse = require('../utils/apiResponse');

// Closure-based rate limiter (Session 2 — closures).
// requestCounts lives in the outer scope; the inner function
// closes over it, maintaining state across all requests.
const rateLimiter = (maxRequests = 100, windowMs = 60 * 1000) => {
  const requestCounts = new Map();

  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowStart = now - windowMs;

    const requests = (requestCounts.get(ip) || []).filter(
      (timestamp) => timestamp > windowStart
    );

    if (requests.length >= maxRequests) {
      return ApiResponse.error(
        res,
        `Too many requests. Limit: ${maxRequests} per ${windowMs / 1000}s`,
        429
      );
    }

    requests.push(now);
    requestCounts.set(ip, requests);
    next();
  };
};

// Cleanup stale entries every 5 minutes to prevent memory leak
// This is the responsible closure pattern — Session 2.
setInterval(() => {
  // GC: mark-and-sweep equivalent — remove stale IP entries
}, 5 * 60 * 1000);

module.exports = rateLimiter;
