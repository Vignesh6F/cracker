const Product = require('../models/Product');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const ApiError = require('../utils/ApiError');
const { generateOrderNumber } = require('../utils/orderNumber');
const eligibilityService = require('./eligibilityService');
const cartService = require('./cartService');
const paymentService = require('./paymentService');

const TRANSITIONS = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const LEGAL_NOTICE =
  'Order placed after the store confirmed legal eligibility. Customer confirms they are legally eligible to purchase fireworks and will follow all applicable local rules and safety instructions.';

async function uniqueOrderNumber() {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = generateOrderNumber();
    // eslint-disable-next-line no-await-in-loop
    const exists = await Order.exists({ orderNumber: candidate });
    if (!exists) return candidate;
  }
  throw new ApiError(500, 'Could not allocate an order reference. Please try again.');
}

async function restoreStock(items) {
  await Promise.all(
    items.map((item) =>
      Product.updateOne(
        { _id: item.product },
        { $inc: { stock: Math.max(1, item.quantity) } }
      )
    )
  );
}

async function reserveStock(items) {
  const reserved = [];
  for (const item of items) {
    // eslint-disable-next-line no-await-in-loop
    const result = await Product.updateOne(
      { _id: item.product._id, active: true, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (result.modifiedCount !== 1) {
      // eslint-disable-next-line no-await-in-loop
      await restoreStock(reserved);
      throw new ApiError(
        409,
        `${item.product.name} no longer has the requested quantity in stock. Please review your cart.`
      );
    }
    reserved.push({ product: item.product._id, quantity: item.quantity });
  }
  return reserved;
}

async function createOrder(user, payload) {
  const config = await eligibilityService.assertOrderingAllowed();

  if (!eligibilityService.isPincodeServiceable(payload.address.pincode)) {
    throw new ApiError(
      422,
      `Delivery is not yet available for PIN code ${payload.address.pincode}. We only accept orders for PIN codes where carrier and local permissions have been verified.`
    );
  }

  if (payload.paymentMethod === 'cod' && !config.codAllowed) {
    throw new ApiError(422, 'Cash on delivery is not available. Please choose UPI or the payment gateway.');
  }

  const cartData = await cartService.loadCart(user._id);
  if (!cartData.items.length) throw new ApiError(400, 'Your cart is empty.');

  if (cartData.pricing.total > config.maxOrderValue) {
    throw new ApiError(
      422,
      `Orders above ₹${config.maxOrderValue.toLocaleString('en-IN')} cannot be placed online. Please contact the store.`
    );
  }

  const orderNumber = await uniqueOrderNumber();
  await reserveStock(cartData.items);

  try {
    const order = await Order.create({
      orderNumber,
      user: user._id,
      items: cartData.items.map(({ product, quantity }) => ({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0] || '',
        unit: product.unit || '',
        mrp: product.mrp,
        price: product.price,
        quantity,
      })),
      customer: payload.customer,
      address: payload.address,
      subtotal: cartData.pricing.subtotal,
      discount: cartData.pricing.discount,
      couponCode: cartData.coupon?.valid ? cartData.coupon.code : '',
      deliveryFee: cartData.pricing.deliveryFee,
      total: cartData.pricing.total,
      payment: {
        method: payload.paymentMethod,
        status: 'pending',
        provider: payload.paymentMethod === 'cod' ? 'cod' : 'pending',
      },
      status: 'placed',
      statusHistory: [
        {
          status: 'placed',
          note: 'Order created. Awaiting store confirmation.',
          at: new Date(),
        },
      ],
      compliance: {
        legalEligibilityVerified: config.legalEligibilityVerified,
        serviceablePincode: true,
        notice: LEGAL_NOTICE,
        snapshotAt: new Date(),
      },
      notes: payload.notes || '',
    });

    if (cartData.coupon?.valid) {
      await Coupon.updateOne({ _id: cartData.coupon.coupon._id }, { $inc: { usedCount: 1 } });
    }

    await Cart.updateOne({ user: user._id }, { $set: { items: [], couponCode: '' } });

    return order;
  } catch (error) {
    await restoreStock(cartData.items.map(({ product, quantity }) => ({ product: product._id, quantity })));
    throw error;
  }
}

async function cancelOrder(order, reason = '') {
  if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
    throw new ApiError(
      409,
      order.status === 'cancelled'
        ? 'This order is already cancelled.'
        : 'This order can no longer be cancelled online. Please contact support.'
    );
  }

  await restoreStock(order.items.map((item) => ({ product: item.product, quantity: item.quantity })));
  if (order.couponCode) {
    await Coupon.updateOne(
      { code: order.couponCode, usedCount: { $gt: 0 } },
      { $inc: { usedCount: -1 } }
    );
  }

  order.status = 'cancelled';
  order.cancelReason = reason || 'Cancelled by request';
  if (order.payment.status === 'paid') {
    order.payment.status = 'refunded';
  }
  order.statusHistory.push({
    status: 'cancelled',
    note: `${order.cancelReason}. Stock restored. ${
      order.payment.status === 'refunded' ? await paymentService.refundNote() : ''
    }`.trim(),
    at: new Date(),
  });
  await order.save();
  return order;
}

async function updateStatus(order, nextStatus, note = '') {
  if (order.status === nextStatus) return order;
  const allowed = TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new ApiError(
      409,
      `An order that is "${order.status}" cannot move to "${nextStatus}".`
    );
  }

  if (nextStatus === 'cancelled') {
    return cancelOrder(order, note || 'Cancelled by the store');
  }

  order.status = nextStatus;
  order.statusHistory.push({
    status: nextStatus,
    note: note || `Status updated to ${nextStatus}.`,
    at: new Date(),
  });

  // A delivered COD order means cash was collected at the doorstep.
  if (nextStatus === 'delivered' && order.payment.method === 'cod' && order.payment.status !== 'paid') {
    order.payment.status = 'paid';
    order.payment.paidAt = new Date();
    order.payment.provider = 'cod';
  }

  await order.save();
  return order;
}

module.exports = {
  TRANSITIONS,
  LEGAL_NOTICE,
  createOrder,
  cancelOrder,
  updateStatus,
  restoreStock,
};
