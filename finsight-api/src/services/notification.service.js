const logger = require('../utils/logger');

// Multi-channel notification service.
// Uses Promise.all — all channels must succeed (Session 7).
// In production: wire up Nodemailer, Twilio, and real webhooks.

const sendEmail = async (user, alert, currentValue) => {
  // Simulate email send
  await new Promise((r) => setTimeout(r, 50));
  logger.info(`[EMAIL] Sent to ${user.email} | Alert: ${alert.assetSymbol} ${alert.condition} ${alert.threshold} | Current: ${currentValue}`);
  return { channel: 'email', status: 'sent' };
};

const sendSMS = async (user, alert, currentValue) => {
  await new Promise((r) => setTimeout(r, 60));
  logger.info(`[SMS] Alert for ${user.name} | ${alert.assetSymbol} ${alert.condition} ${alert.threshold} | Current: ${currentValue}`);
  return { channel: 'sms', status: 'sent' };
};

const triggerWebhook = async (user, alert, currentValue) => {
  const webhookUrl = user.notificationChannels?.webhookUrl;
  if (!webhookUrl) return { channel: 'webhook', status: 'skipped' };
  logger.info(`[WEBHOOK] POST to ${webhookUrl} | Alert: ${alert.assetSymbol}`);
  return { channel: 'webhook', status: 'sent' };
};

// Promise.all: fire all enabled channels in parallel.
// If any channel fails the whole notification fails — this is intentional
// because we want to know if any channel is broken.
const dispatchAlertNotifications = async (user, alert, currentValue) => {
  const tasks = [];

  if (alert.channels.email && user.notificationChannels?.email) {
    tasks.push(sendEmail(user, alert, currentValue));
  }
  if (alert.channels.sms && user.notificationChannels?.sms) {
    tasks.push(sendSMS(user, alert, currentValue));
  }
  if (alert.channels.webhook && user.notificationChannels?.webhook) {
    tasks.push(triggerWebhook(user, alert, currentValue));
  }

  if (tasks.length === 0) {
    logger.warn(`Alert ${alert._id} has no enabled channels`);
    return [];
  }

  const results = await Promise.all(tasks);
  logger.info(`Alert dispatched via ${results.length} channel(s) for ${alert.assetSymbol}`);
  return results;
};

module.exports = { dispatchAlertNotifications };
