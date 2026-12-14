const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildSort(sort) {
  switch (sort) {
    case 'price-asc':
      return { price: 1 };
    case 'price-desc':
      return { price: -1 };
    case 'popular':
      return { bestSeller: -1, rating: -1, reviewCount: -1 };
    case 'discount':
      return { mrp: -1, price: 1 };
    case 'newest':
    default:
      return { createdAt: -1 };
  }
}

async function resolveCategoryFilter(category) {
  if (!category) return null;
  const query = [{ slug: category.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(category)) query.push({ _id: category });
  const doc = await Category.findOne({ $or: query }).select('_id');
  return doc ? doc._id : 'missing';
}

async function queryProducts(query, { includeInactive = false } = {}) {
  const filter = includeInactive ? {} : { active: true };

  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ name: rx }, { shortDescription: rx }, { description: rx }, { tags: rx }];
  }

  if (query.category) {
    const categoryId = await resolveCategoryFilter(query.category);
    if (categoryId === 'missing') {
      return { products: [], total: 0, page: 1, pages: 0 };
    }
    filter.category = categoryId;
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) filter.price.$gte = query.minPrice;
    if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice;
  }

  if (query.featured === 'true') filter.featured = true;
  if (query.bestSeller === 'true') filter.bestSeller = true;
  if (query.festival === 'true') filter.festival = true;
  if (query.inStock === 'true') filter.stock = { $gt: 0 };

  const page = query.page || 1;
  const limit = query.limit || 12;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(buildSort(query.sort))
      .skip((page - 1) * limit)
      .limit(limit)
      .lean({ virtuals: true }),
    Product.countDocuments(filter),
  ]);

  return { products, total, page, pages: Math.ceil(total / limit) };
}

const listProducts = asyncHandler(async (req, res) => {
  const result = await queryProducts(req.query);
  res.json({ success: true, ...result, limit: req.query.limit || 12 });
});

const listAdminProducts = asyncHandler(async (req, res) => {
  const result = await queryProducts(req.query, { includeInactive: true });
  res.json({ success: true, ...result, limit: req.query.limit || 12 });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, active: true })
    .populate('category', 'name slug description')
    .lean({ virtuals: true });
  if (!product) throw new ApiError(404, 'This product could not be found.');

  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category?._id,
    active: true,
  })
    .sort({ bestSeller: -1, createdAt: -1 })
    .limit(4)
    .populate('category', 'name slug')
    .lean({ virtuals: true });

  res.json({ success: true, product, related });
});

const getAdminProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found.');
  res.json({ success: true, product });
});

async function ensureUniqueSlug(name, ignoreId = null) {
  const base = slugify(name) || `product-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Product.exists({ slug: candidate, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) })) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

const createProduct = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.body.category);
  if (!category) throw new ApiError(422, 'Choose a valid category.');

  const slug = await ensureUniqueSlug(req.body.name);
  const product = await Product.create({
    ...req.body,
    slug,
    images: req.body.images?.length ? req.body.images : [],
  });
  await product.populate('category', 'name slug');
  res.status(201).json({ success: true, message: 'Product created.', product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');

  if (req.body.category) {
    const category = await Category.findById(req.body.category);
    if (!category) throw new ApiError(422, 'Choose a valid category.');
  }

  const fields = [
    'name', 'category', 'shortDescription', 'description', 'images', 'mrp', 'price',
    'unit', 'stock', 'sku', 'tags', 'safetyNotes', 'featured', 'bestSeller', 'festival',
    'rating', 'reviewCount', 'active',
  ];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) product[field] = req.body[field];
  });

  if (req.body.name && req.body.name !== product.name) {
    product.slug = await ensureUniqueSlug(req.body.name, product._id);
  }

  await product.save();
  await product.populate('category', 'name slug');
  res.json({ success: true, message: 'Product updated.', product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');
  res.json({ success: true, message: 'Product deleted.' });
});

const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose an image to upload.');
  const publicUrl = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
  res.status(201).json({
    success: true,
    message: 'Image uploaded.',
    url: `${publicUrl}/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
});

module.exports = {
  listProducts,
  listAdminProducts,
  getProduct,
  getAdminProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
};
