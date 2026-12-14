const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const couponService = require('./couponService');

function computePricing(subtotal, discount = 0) {
  const threshold = Number(process.env.FREE_DELIVERY_THRESHOLD || 1500);
  const fee = Number(process.env.DELIVERY_FEE || 99);
  const roundedSubtotal = Math.round(subtotal);
  const roundedDiscount = Math.round(discount);
  const deliveryFee = roundedSubtotal > 0 && roundedSubtotal < threshold ? fee : 0;
  const total = Math.max(0, Math.round(roundedSubtotal - roundedDiscount + deliveryFee));
  return {
    subtotal: roundedSubtotal,
    discount: roundedDiscount,
    deliveryFee,
    total,
    freeDeliveryThreshold: threshold,
    amountToFreeDelivery: Math.max(0, Math.round(threshold - roundedSubtotal)),
  };
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

/**
 * Loads a cart with populated products, prunes unavailable lines, clamps
 * quantities to live stock and resolves the coupon. Single source of truth for
 * both the cart UI and checkout.
 */
async function loadCart(userId) {
  const cart = await getOrCreateCart(userId);
  await cart.populate({
    path: 'items.product',
    select: 'name slug images price mrp stock unit active category',
    populate: { path: 'category', select: 'name slug' },
  });

  const items = [];
  const removed = [];
  let changed = false;

  for (const line of cart.items) {
    const product = line.product;
    if (!product || !product.active || product.stock < 1) {
      removed.push(product?.name || 'An unavailable item');
      changed = true;
      continue;
    }
    let quantity = line.quantity;
    if (quantity > product.stock) {
      quantity = product.stock;
      line.quantity = quantity;
      changed = true;
    }
    items.push({ product, quantity, lineTotal: product.price * quantity });
  }

  if (removed.length) {
    cart.items = cart.items.filter(
      (line) => line.product && line.product.active && line.product.stock > 0
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  let coupon = null;
  if (cart.couponCode && subtotal > 0) {
    coupon = await couponService.resolveCoupon(cart.couponCode, subtotal);
  } else if (cart.couponCode && subtotal === 0) {
    cart.couponCode = '';
    changed = true;
  }

  if (changed) await cart.save();

  const discount = coupon?.valid ? coupon.discount : 0;
  const pricing = computePricing(subtotal, discount);
  pricing.itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { cart, items, removed, subtotal, coupon, pricing };
}

function serializeCart(data) {
  const { cart, items, removed, coupon, pricing } = data;
  return {
    items: items.map(({ product, quantity, lineTotal }) => ({
      productId: String(product._id),
      name: product.name,
      slug: product.slug,
      image: product.images?.[0] || '',
      unit: product.unit || '',
      price: product.price,
      mrp: product.mrp,
      stock: product.stock,
      quantity,
      lineTotal,
      category: product.category
        ? { name: product.category.name, slug: product.category.slug }
        : null,
    })),
    coupon: coupon
      ? {
          code: coupon.code,
          valid: coupon.valid,
          discount: coupon.discount,
          message: coupon.message,
        }
      : null,
    pricing,
    removed,
  };
}

async function getCart(userId) {
  return serializeCart(await loadCart(userId));
}

async function addItem(userId, productId, quantity = 1) {
  const product = await Product.findOne({ _id: productId, active: true });
  if (!product) throw new ApiError(404, 'This product is no longer available.');
  if (product.stock < 1) throw new ApiError(409, 'This product is currently out of stock.');
  if (quantity > product.stock) {
    throw new ApiError(409, `Only ${product.stock} unit(s) of ${product.name} are currently available.`);
  }

  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((line) => String(line.product) === String(product._id));
  if (existing) {
    const next = existing.quantity + quantity;
    if (next > product.stock) {
      throw new ApiError(409, `Only ${product.stock} unit(s) of ${product.name} are currently available.`);
    }
    if (next > 50) throw new ApiError(400, 'Maximum quantity per item is 50.');
    existing.quantity = next;
  } else {
    cart.items.push({ product: product._id, quantity });
  }
  await cart.save();
  return getCart(userId);
}

async function updateItem(userId, productId, quantity) {
  const cart = await getOrCreateCart(userId);
  const line = cart.items.find((entry) => String(entry.product) === String(productId));
  if (!line) throw new ApiError(404, 'This item is not in your cart.');

  if (quantity <= 0) {
    cart.items = cart.items.filter((entry) => String(entry.product) !== String(productId));
    await cart.save();
    return getCart(userId);
  }

  const product = await Product.findById(productId).select('name stock active');
  if (!product || !product.active) {
    cart.items = cart.items.filter((entry) => String(entry.product) !== String(productId));
    await cart.save();
    throw new ApiError(409, 'This product is no longer available and was removed from your cart.');
  }
  if (quantity > product.stock) {
    throw new ApiError(409, `Only ${product.stock} unit(s) of ${product.name} are currently available.`);
  }

  line.quantity = quantity;
  await cart.save();
  return getCart(userId);
}

async function removeItem(userId, productId) {
  const cart = await getOrCreateCart(userId);
  cart.items = cart.items.filter((entry) => String(entry.product) !== String(productId));
  await cart.save();
  return getCart(userId);
}

async function clearCart(userId) {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  cart.couponCode = '';
  await cart.save();
  return getCart(userId);
}

async function applyCoupon(userId, code) {
  const data = await loadCart(userId);
  if (!data.items.length) throw new ApiError(400, 'Add an item to your cart before applying a coupon.');
  const result = await couponService.resolveCoupon(code, data.subtotal);
  if (!result.valid) throw new ApiError(400, result.message || 'This coupon cannot be applied.');
  data.cart.couponCode = result.code;
  await data.cart.save();
  return getCart(userId);
}

async function removeCoupon(userId) {
  const cart = await getOrCreateCart(userId);
  cart.couponCode = '';
  await cart.save();
  return getCart(userId);
}

module.exports = {
  computePricing,
  getOrCreateCart,
  loadCart,
  serializeCart,
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  applyCoupon,
  removeCoupon,
};
