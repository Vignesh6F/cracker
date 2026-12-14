/**
 * Notification adapter. No SMTP provider is bundled, so emails are logged to
 * the server console (and the reset link is returned in non-production to make
 * local testing easy). Wire a transactional email provider here before launch.
 */
async function sendPasswordReset({ to, token }) {
  const base = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)[0];
  const resetUrl = `${base}/reset-password?token=${encodeURIComponent(token)}`;
  // eslint-disable-next-line no-console
  console.log(`[email] Password reset for ${to}: ${resetUrl}`);
  return { delivered: false, previewUrl: process.env.NODE_ENV === 'production' ? undefined : resetUrl };
}

async function sendOrderConfirmation({ to, orderNumber }) {
  // eslint-disable-next-line no-console
  console.log(`[email] Order ${orderNumber} confirmation queued for ${to}`);
  return { delivered: false };
}

module.exports = { sendPasswordReset, sendOrderConfirmation };
