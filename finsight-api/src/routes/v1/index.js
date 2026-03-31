const express = require('express');
const { protect, adminOnly } = require('../../middlewares/auth.middleware');
const router = express.Router();
const asyncWrapper = require('../../utils/asyncWrapper');

const authCtrl = require('../../controllers/auth.controller');
const portfolioCtrl = require('../../controllers/portfolio.controller');
const marketCtrl = require('../../controllers/market.controller');
const alertsCtrl = require('../../controllers/alerts.controller');
const adminCtrl = require('../../controllers/admin.controller');

// --- Auth routes ---
router.post('/auth/register', asyncWrapper(authCtrl.register));
router.post('/auth/login', asyncWrapper(authCtrl.login));
router.post('/auth/refresh', asyncWrapper(authCtrl.refresh));
router.get('/auth/me', protect, asyncWrapper(authCtrl.getMe));

// --- Portfolio routes (protected) ---
router.get('/portfolio', protect, asyncWrapper(portfolioCtrl.getPortfolio));
router.post('/portfolio/asset', protect, asyncWrapper(portfolioCtrl.addAsset));
router.delete('/portfolio/asset/:assetId', protect, asyncWrapper(portfolioCtrl.removeAsset));
router.get('/portfolio/health-score', protect, asyncWrapper(portfolioCtrl.getHealthScore));

// --- Market routes (protected) ---
router.get('/market/prices', protect, asyncWrapper(marketCtrl.getPrices));
router.get('/market/symbols', protect, asyncWrapper(marketCtrl.getSymbols));

// --- Alert routes (protected) ---
router.get('/alerts', protect, asyncWrapper(alertsCtrl.getAlerts));
router.post('/alerts', protect, asyncWrapper(alertsCtrl.createAlert));
router.patch('/alerts/:id/toggle', protect, asyncWrapper(alertsCtrl.toggleAlert));
router.delete('/alerts/:id', protect, asyncWrapper(alertsCtrl.deleteAlert));

// --- Admin routes (protected + adminOnly)
router.get('/admin/stats',            protect, adminOnly, asyncWrapper(adminCtrl.getStats));
router.get('/admin/users',            protect, adminOnly, asyncWrapper(adminCtrl.getAllUsers));
router.get('/admin/users/:id',        protect, adminOnly, asyncWrapper(adminCtrl.getUserById));
router.patch('/admin/users/:id/role', protect, adminOnly, asyncWrapper(adminCtrl.updateUserRole));
router.delete('/admin/users/:id',     protect, adminOnly, asyncWrapper(adminCtrl.deleteUser));

module.exports = router;
