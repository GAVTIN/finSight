const cron = require('node-cron');
const User = require('../models/user.model');
const Alert = require('../models/alert.model');
const { getPortfolio } = require('../services/portfolio.service');
const { calculateHealthScore } = require('../services/healthScore.service');
const { fetchMarketPrices } = require('../services/marketData.service');
const { dispatchAlertNotifications } = require('../services/notification.service');
const logger = require('../utils/logger');

// Runs every 15 minutes — checks all active alerts for all users.
// Uses async/await throughout (Session 8).
const startHealthCheckJob = () => {
  cron.schedule('*/15 * * * *', async () => {
    logger.info('[CRON] Portfolio health check started');

    try {
      const users = await User.find({ alertsEnabled: true });

      for (const user of users) {
        try {
          const portfolio = await getPortfolio(user._id);
          const { score } = calculateHealthScore(portfolio.assets);

          const activeAlerts = await Alert.find({ user: user._id, isActive: true });

          if (activeAlerts.length === 0) continue;

          // Fetch prices for all symbols in this user's alerts
          const symbols = [...new Set(activeAlerts.map((a) => a.assetSymbol))];
          const prices = await fetchMarketPrices(symbols);

          // Evaluate each alert condition
          for (const alert of activeAlerts) {
            let currentValue = null;
            let shouldTrigger = false;

            if (alert.condition === 'health_below') {
              currentValue = score;
              shouldTrigger = score < alert.threshold;
            } else if (prices[alert.assetSymbol]) {
              const price = prices[alert.assetSymbol].price;
              currentValue = price;

              if (alert.condition === 'price_above') shouldTrigger = price > alert.threshold;
              if (alert.condition === 'price_below') shouldTrigger = price < alert.threshold;
            }

            if (shouldTrigger) {
              // Cooldown: don't re-trigger if already triggered in last 30 min
              const cooldown = 30 * 60 * 1000;
              const lastTriggered = alert.lastTriggered ? new Date(alert.lastTriggered).getTime() : 0;

              if (Date.now() - lastTriggered > cooldown) {
                await dispatchAlertNotifications(user, alert, currentValue);
                alert.lastTriggered = new Date();
                alert.triggerCount += 1;
                await alert.save();
                logger.info(`[CRON] Alert triggered: ${alert.assetSymbol} ${alert.condition} for ${user.email}`);
              }
            }
          }
        } catch (userErr) {
          logger.error(`[CRON] Error processing user ${user._id}: ${userErr.message}`);
        }
      }
    } catch (err) {
      logger.error(`[CRON] Health check job failed: ${err.message}`);
    }

    logger.info('[CRON] Portfolio health check completed');
  });

  logger.info('[CRON] Health check job scheduled — runs every 15 minutes');
};

module.exports = { startHealthCheckJob };
