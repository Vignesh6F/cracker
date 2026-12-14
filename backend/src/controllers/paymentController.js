const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const paymentService = require('../services/paymentService');
const eligibilityService = require('../services/eligibilityService');

async function findOwnOrder(req) {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber });
  if (!order) throw new ApiError(404, 'Order not found.');
  const isOwner = String(order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not have access to this order.');
  }
  return order;
}

const initiate = asyncHandler(async (req, res) => {
  await eligibilityService.assertOrderingAllowed();
  const order = await findOwnOrder(req);
  if (order.status === 'cancelled') throw new ApiError(409, 'This order has been cancelled.');
  const payment = await paymentService.initiatePayment(order);
  res.json({ success: true, payment, orderNumber: order.orderNumber });
});

/** Sandbox-only confirmation so the full flow can be tested without a gateway. */
const confirmSandbox = asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    throw new ApiError(403, 'Sandbox payments are disabled in production.');
  }
  const order = await findOwnOrder(req);
  if (order.payment.provider !== 'sandbox') {
    throw new ApiError(400, 'This order is not using sandbox payments.');
  }
  if (order.payment.status === 'paid') {
    return res.json({ success: true, message: 'Payment already recorded.', order });
  }
  await paymentService.markPaid(order, {
    reference: order.payment.reference,
    provider: 'sandbox',
  });
  res.json({ success: true, message: 'Sandbox payment recorded.', order });
});

const verify = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderNumber } = req.body;
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !orderNumber) {
    throw new ApiError(422, 'Verification details are incomplete.');
  }
  const valid = paymentService.verifyRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    signature: razorpaySignature,
  });
  if (!valid) throw new ApiError(400, 'Payment signature could not be verified.');

  const order = await Order.findOne({
    orderNumber,
    user: req.user._id,
    'payment.reference': razorpayOrderId,
  });
  if (!order) throw new ApiError(404, 'Matching order not found.');

  await paymentService.markPaid(order, {
    reference: razorpayPaymentId,
    provider: 'razorpay',
  });
  res.json({ success: true, message: 'Payment verified.', order });
});

/** Razorpay webhook: mounted with a raw body parser in app.js. */
const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const valid = paymentService.verifyWebhookSignature(req.body, signature);
  if (!valid) return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });

  const payload = JSON.parse(req.body.toString('utf8'));
  const entity = payload.payload?.payment?.entity;
  if (!entity) return res.json({ success: true });

  if (payload.event === 'payment.captured' || payload.event === 'order.paid') {
    const order = await Order.findOne({ 'payment.reference': entity.order_id });
    if (order && order.payment.status !== 'paid') {
      await paymentService.markPaid(order, {
        reference: entity.id,
        provider: 'razorpay',
      });
    }
  }

  if (payload.event === 'payment.failed') {
    const order = await Order.findOne({ 'payment.reference': entity.order_id });
    if (order && order.payment.status === 'pending') {
      order.payment.status = 'failed';
      await order.save();
    }
  }

  return res.json({ success: true });
});

module.exports = { initiate, confirmSandbox, verify, webhook };
