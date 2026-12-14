const crypto = require('crypto');

/** Human friendly, collision-resistant order reference, e.g. AGN-260901-4821 */
function generateOrderNumber() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(crypto.randomInt(1000, 9999));
  return `AGN-${y}${m}${d}-${suffix}`;
}

function generatePaymentReference() {
  return `PAY-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

module.exports = { generateOrderNumber, generatePaymentReference };
