const crypto = require('crypto');
const ApiError = require('../utils/ApiError');
const { generatePaymentReference } = require('../utils/orderNumber');

function gatewayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

/**
 * Prepares a payment for an order. When Razorpay keys are configured a real
 * gateway order is created; otherwise a sandbox reference is issued so the
 * checkout flow can be exercised end-to-end without processing money.
 * Card details never touch our servers.
 */
async function initiatePayment(order) {
  if (order.payment.status === 'paid') {
    return { provider: order.payment.provider, status: 'paid', reference: order.payment.reference };
  }

  if (order.payment.method === 'cod') {
    return {
      provider: 'cod',
      status: 'pending',
      amount: Math.round(order.total * 100),
      currency: 'INR',
      message: 'Cash on delivery — payment is collected at the doorstep where supported.',
    };
  }

  if (gatewayConfigured()) {
    const auth = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString('base64');

    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        amount: Math.round(order.total * 100),
        currency: 'INR',
        receipt: order.orderNumber,
        notes: { orderNumber: order.orderNumber, platform: 'Agniya Crackers' },
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      // eslint-disable-next-line no-console
      console.error('[payments] Razorpay order failed', response.status, detail);
      throw new ApiError(502, 'The payment gateway is unavailable right now. Please try again shortly.');
    }

    const data = await response.json();
    order.payment.provider = 'razorpay';
    order.payment.reference = data.id;
    await order.save();

    return {
      provider: 'razorpay',
      status: 'pending',
      keyId: process.env.RAZORPAY_KEY_ID,
      gatewayOrderId: data.id,
      amount: data.amount,
      currency: data.currency,
      orderNumber: order.orderNumber,
    };
  }

  if (!order.payment.reference) {
    order.payment.reference = generatePaymentReference();
  }
  order.payment.provider = 'sandbox';
  await order.save();

  return {
    provider: 'sandbox',
    status: 'pending',
    reference: order.payment.reference,
    amount: Math.round(order.total * 100),
    amountInRupees: order.total,
    currency: 'INR',
    message:
      'Sandbox payment mode. No money is processed. Configure payment gateway keys to accept live payments.',
  };
}

async function markPaid(order, { reference, provider } = {}) {
  if (order.payment.status === 'paid') return order;
  order.payment.status = 'paid';
  order.payment.paidAt = new Date();
  if (reference) order.payment.reference = reference;
  if (provider) order.payment.provider = provider;
  if (order.status === 'placed') {
    order.status = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      note: 'Payment received. Order confirmed.',
      at: new Date(),
    });
  }
  await order.save();
  return order;
}

function verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, signature }) {
  if (!process.env.RAZORPAY_KEY_SECRET) return false;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(String(signature || ''));
  return (
    expectedBuffer.length === suppliedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, suppliedBuffer)
  );
}

function verifyWebhookSignature(rawBody, signature) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) return false;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');
  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(String(signature || ''));
  return (
    expectedBuffer.length === suppliedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, suppliedBuffer)
  );
}

async function refundNote() {
  return gatewayConfigured()
    ? 'Refund initiated with the payment provider; bank timelines may apply.'
    : 'Sandbox order cancelled. No money was captured.';
}

module.exports = {
  gatewayConfigured,
  initiatePayment,
  markPaid,
  verifyRazorpaySignature,
  verifyWebhookSignature,
  refundNote,
};
