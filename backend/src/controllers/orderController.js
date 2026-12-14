const mongoose = require('mongoose');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const orderService = require('../services/orderService');
const paymentService = require('../services/paymentService');
const emailService = require('../services/emailService');

const checkout = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user, req.body);

  let payment = null;
  let paymentError = null;
  try {
    payment = await paymentService.initiatePayment(order);
  } catch (error) {
    paymentError = error.message;
  }

  await emailService.sendOrderConfirmation({
    to: order.customer.email,
    orderNumber: order.orderNumber,
  });

  res.status(201).json({
    success: true,
    message: paymentError
      ? 'Order created, but the payment step could not start. You can retry from your order page.'
      : 'Order created successfully.',
    order,
    payment,
    ...(paymentError ? { paymentError } : {}),
  });
});

const myOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

const getOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const filter = mongoose.Types.ObjectId.isValid(id)
    ? { _id: id, user: req.user._id }
    : { orderNumber: id, user: req.user._id };
  const order = await Order.findOne(filter).lean();
  if (!order) throw new ApiError(404, 'Order not found.');
  res.json({ success: true, order });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!order) throw new ApiError(404, 'Order not found.');
  const updated = await orderService.cancelOrder(order, req.body.reason || 'Cancelled by the customer');
  res.json({ success: true, message: 'Order cancelled. Stock has been restored.', order: updated });
});

const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber, contact } = req.query;
  if (!orderNumber || !contact) {
    throw new ApiError(422, 'Enter your order number and the email or mobile number used at checkout.');
  }
  const order = await Order.findOne({ orderNumber: String(orderNumber).trim().toUpperCase() }).lean();
  const normalized = String(contact).trim().toLowerCase();
  if (
    !order ||
    (order.customer.email !== normalized && order.customer.phone !== String(contact).trim())
  ) {
    throw new ApiError(404, 'We could not find an order matching those details.');
  }

  res.json({
    success: true,
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      statusHistory: order.statusHistory,
      createdAt: order.createdAt,
      total: order.total,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      destination: { city: order.address.city, state: order.address.state },
      payment: { method: order.payment.method, status: order.payment.status },
    },
  });
});

const adminListOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    const rx = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: rx },
      { 'customer.name': rx },
      { 'customer.phone': rx },
      { 'customer.email': rx },
    ];
  }

  const [orders, total, statusCounts] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  res.json({
    success: true,
    orders,
    statusCounts,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

const adminGetOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found.');
  res.json({ success: true, order });
});

const adminUpdateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');
  const updated = await orderService.updateStatus(order, req.body.status, req.body.note);
  res.json({ success: true, message: 'Order status updated.', order: updated });
});

const adminUpdatePayment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');

  if (req.body.status === 'paid') {
    await paymentService.markPaid(order, { reference: req.body.reference });
  } else {
    order.payment.status = req.body.status;
    if (req.body.reference) order.payment.reference = req.body.reference;
    order.statusHistory.push({
      status: order.status,
      note: `Payment status changed to ${req.body.status} by the store.`,
      at: new Date(),
    });
    await order.save();
  }

  res.json({ success: true, message: 'Payment status updated.', order });
});

const adminCancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');
  const updated = await orderService.cancelOrder(
    order,
    req.body.reason || 'Cancelled by the store'
  );
  res.json({ success: true, message: 'Order cancelled and stock restored.', order: updated });
});

module.exports = {
  checkout,
  myOrders,
  getOrder,
  cancelOrder,
  trackOrder,
  adminListOrders,
  adminGetOrder,
  adminUpdateStatus,
  adminUpdatePayment,
  adminCancelOrder,
};
