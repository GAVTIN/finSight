// DRY utility — wraps every async route handler
// so we never repeat try/catch in every controller.
// Demonstrates the closure pattern from Session 2.
const asyncWrapper = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncWrapper;
