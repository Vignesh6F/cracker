const express = require('express');
const {
  listCategories,
  listAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { adminCategorySchema } = require('../utils/schemas');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/admin/list', requireAdmin, listAdminCategories);
router.get('/', listCategories);

router.post('/', requireAdmin, validate(adminCategorySchema), createCategory);
router.put('/:id', requireAdmin, validate(adminCategorySchema), updateCategory);
router.delete('/:id', requireAdmin, deleteCategory);

module.exports = router;
