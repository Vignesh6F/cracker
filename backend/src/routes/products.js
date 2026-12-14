const express = require('express');
const {
  listProducts,
  listAdminProducts,
  getProduct,
  getAdminProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
} = require('../controllers/productController');
const {
  adminProductSchema,
  productQuerySchema,
} = require('../utils/schemas');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/admin/list', requireAdmin, validate(productQuerySchema, 'query'), listAdminProducts);
router.get('/admin/:id', requireAdmin, getAdminProduct);
router.post('/upload-image', requireAdmin, upload.single('image'), uploadProductImage);

router.get('/', validate(productQuerySchema, 'query'), listProducts);
router.get('/:slug', getProduct);

router.post('/', requireAdmin, validate(adminProductSchema), createProduct);
router.put('/:id', requireAdmin, validate(adminProductSchema), updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);

module.exports = router;
