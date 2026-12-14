const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const dashboard = asyncHandler(async (_req, res) => {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalOrders,
    totalProducts,
    pendingOrders,
    customerCount,
    paidAgg,
    grossAgg,
    recentOrders,
    lowStock,
    statusCounts,
    monthlyRaw,
    topProducts,
  ] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments({ status: { $in: ['placed', 'confirmed', 'packed'] } }),
    User.countDocuments({ role: 'customer' }),
    Order.aggregate([
      { $match: { 'payment.status': 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select('orderNumber customer total status payment createdAt items')
      .lean(),
    Product.find({ active: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(6)
      .select('name stock images price')
      .lean(),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { 'payment.status': 'paid', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          quantity: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { quantity: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const monthlyMap = new Map(monthlyRaw.map((row) => [row._id, row]));
  const months = [];
  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const found = monthlyMap.get(key);
    months.push({
      key,
      label: date.toLocaleString('en-IN', { month: 'short' }),
      revenue: found?.revenue || 0,
      orders: found?.orders || 0,
    });
  }

  res.json({
    success: true,
    stats: {
      totalOrders,
      totalProducts,
      pendingOrders,
      customerCount,
      revenue: paidAgg[0]?.total || 0,
      grossOrderValue: grossAgg[0]?.total || 0,
    },
    recentOrders,
    lowStock,
    statusCounts,
    monthlyRevenue: months,
    topProducts,
  });
});

const listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const match = { role: 'customer' };
  if (req.query.q) {
    const rx = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    match.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }

  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: 'orders',
        localField: '_id',
        foreignField: 'user',
        as: 'allOrders',
      },
    },
    {
      $addFields: {
        activeOrders: {
          $filter: {
            input: '$allOrders',
            as: 'order',
            cond: { $ne: ['$$order.status', 'cancelled'] },
          },
        },
      },
    },
    {
      $project: {
        name: 1,
        email: 1,
        phone: 1,
        createdAt: 1,
        orderCount: { $size: '$activeOrders' },
        totalSpent: { $sum: '$activeOrders.total' },
        lastOrderAt: { $max: '$activeOrders.createdAt' },
      },
    },
    { $sort: { createdAt: -1 } },
    {
      $facet: {
        data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
        meta: [{ $count: 'total' }],
      },
    },
  ];

  const [result] = await User.aggregate(pipeline);
  const total = result.meta[0]?.total || 0;

  res.json({
    success: true,
    customers: result.data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

const getCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' }).lean();
  if (!customer) throw new ApiError(404, 'Customer not found.');
  const orders = await Order.find({ user: customer._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  delete customer.passwordHash;
  delete customer.resetTokenHash;
  delete customer.resetTokenExpires;
  res.json({ success: true, customer, orders });
});

module.exports = { dashboard, listCustomers, getCustomer };
