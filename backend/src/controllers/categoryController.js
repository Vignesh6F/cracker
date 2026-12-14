const Category = require('../models/Category');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

async function withProductCounts(categories, activeOnly) {
  const match = activeOnly ? { active: true } : {};
  const counts = await Product.aggregate([
    { $match: match },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((entry) => [String(entry._id), entry.count]));
  return categories.map((category) => ({
    ...category,
    productCount: map.get(String(category._id)) || 0,
  }));
}

const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ active: true })
    .sort({ order: 1, name: 1 })
    .lean();
  res.json({ success: true, categories: await withProductCounts(categories, true) });
});

const listAdminCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 }).lean();
  res.json({ success: true, categories: await withProductCounts(categories, false) });
});

const createCategory = asyncHandler(async (req, res) => {
  const slug = slugify(req.body.name);
  if (!slug) throw new ApiError(422, 'Enter a valid category name.');
  if (await Category.exists({ slug })) throw new ApiError(409, 'A category with this name already exists.');

  const category = await Category.create({ ...req.body, slug });
  res.status(201).json({ success: true, message: 'Category created.', category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found.');

  const fields = ['name', 'description', 'image', 'order', 'active'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) category[field] = req.body[field];
  });

  if (req.body.name && req.body.name !== category.name) {
    const slug = slugify(req.body.name);
    if (await Category.exists({ slug, _id: { $ne: category._id } })) {
      throw new ApiError(409, 'Another category already uses this name.');
    }
    category.slug = slug;
  }

  await category.save();
  res.json({ success: true, message: 'Category updated.', category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const products = await Product.countDocuments({ category: req.params.id });
  if (products > 0) {
    throw new ApiError(409, 'Move or delete the products in this category before deleting it.');
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found.');
  res.json({ success: true, message: 'Category deleted.' });
});

module.exports = {
  listCategories,
  listAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
