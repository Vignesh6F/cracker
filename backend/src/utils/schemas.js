const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier');
const indianPhone = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');
const pincode = z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code');
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be 72 characters or fewer')
  .regex(/[A-Za-z]/, 'Password must include a letter')
  .regex(/\d/, 'Password must include a number');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  phone: z.union([indianPhone, z.literal('')]).optional().default(''),
  password,
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password').max(72),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(20, 'Reset token is invalid').max(200),
  password,
});

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z.union([indianPhone, z.literal('')]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: password,
});

const addressSchema = z.object({
  label: z.string().trim().max(30).optional().default('Home'),
  fullName: z.string().trim().min(2, 'Enter the recipient name').max(80),
  phone: indianPhone,
  line1: z.string().trim().min(5, 'Enter the street address').max(160),
  line2: z.string().trim().max(160).optional().default(''),
  city: z.string().trim().min(2, 'Enter the city').max(80),
  state: z.string().trim().min(2, 'Enter the state').max(80),
  pincode,
  isDefault: z.boolean().optional().default(false),
});

const addressUpdateSchema = z.object({
  label: z.string().trim().max(30).optional(),
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: indianPhone.optional(),
  line1: z.string().trim().min(5).max(160).optional(),
  line2: z.string().trim().max(160).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  state: z.string().trim().min(2).max(80).optional(),
  pincode: pincode.optional(),
  isDefault: z.boolean().optional(),
});

const productQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc', 'popular', 'discount']).optional(),
  featured: z.enum(['true', 'false']).optional(),
  bestSeller: z.enum(['true', 'false']).optional(),
  festival: z.enum(['true', 'false']).optional(),
  inStock: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

const adminProductSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter a product name').max(140),
    category: objectId,
    shortDescription: z.string().trim().max(240).optional().default(''),
    description: z.string().trim().min(20, 'Description should be at least 20 characters').max(5000),
    images: z.array(z.string().trim().min(1)).max(6).optional().default([]),
    mrp: z.coerce.number().min(0).max(1000000),
    price: z.coerce.number().min(0).max(1000000),
    unit: z.string().trim().max(40).optional().default('1 pack'),
    stock: z.coerce.number().int().min(0).max(100000),
    sku: z.string().trim().max(60).optional().default(''),
    tags: z.array(z.string().trim().max(40)).max(12).optional().default([]),
    safetyNotes: z.string().trim().max(2000).optional().default(''),
    featured: z.boolean().optional().default(false),
    bestSeller: z.boolean().optional().default(false),
    festival: z.boolean().optional().default(false),
    rating: z.coerce.number().min(0).max(5).optional().default(0),
    reviewCount: z.coerce.number().int().min(0).max(1000000).optional().default(0),
    active: z.boolean().optional().default(true),
  })
  .refine((data) => data.price <= data.mrp, {
    message: 'Selling price cannot be greater than MRP',
    path: ['price'],
  });

const adminCategorySchema = z.object({
  name: z.string().trim().min(2, 'Enter a category name').max(80),
  description: z.string().trim().max(500).optional().default(''),
  image: z.string().trim().max(500).optional().default(''),
  order: z.coerce.number().int().min(0).max(999).optional().default(0),
  active: z.boolean().optional().default(true),
});

const adminCouponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,24}$/, 'Use 3-24 letters, numbers, hyphens or underscores'),
    description: z.string().trim().max(200).optional().default(''),
    type: z.enum(['percent', 'flat']),
    value: z.coerce.number().positive('Enter a discount value'),
    minOrder: z.coerce.number().min(0).optional().default(0),
    maxDiscount: z.coerce.number().min(0).optional().default(0),
    usageLimit: z.coerce.number().int().min(0).optional().default(0),
    active: z.boolean().optional().default(true),
    expiresAt: z.coerce.date().optional(),
  })
  .refine((data) => data.type !== 'percent' || data.value <= 90, {
    message: 'Percentage discounts cannot exceed 90%',
    path: ['value'],
  });

const applyCouponSchema = z.object({
  code: z.string().trim().min(3, 'Enter a coupon code').max(24),
});

const cartItemSchema = z.object({
  productId: objectId,
  quantity: z.coerce.number().int().min(1).max(50).default(1),
});

const cartQuantitySchema = z.object({
  quantity: z.coerce.number().int().min(0).max(50),
});

const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, 'Enter the customer name').max(80),
    phone: indianPhone,
    email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  }),
  address: z.object({
    label: z.string().trim().max(30).optional().default(''),
    line1: z.string().trim().min(5, 'Enter the delivery address').max(160),
    line2: z.string().trim().max(160).optional().default(''),
    city: z.string().trim().min(2, 'Enter the city').max(80),
    state: z.string().trim().min(2, 'Enter the state').max(80),
    pincode,
  }),
  paymentMethod: z.enum(['upi', 'gateway', 'cod'], {
    errorMap: () => ({ message: 'Choose a valid payment method' }),
  }),
  notes: z.string().trim().max(500).optional().default(''),
});

const orderStatusSchema = z.object({
  status: z.enum(['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']),
  note: z.string().trim().max(300).optional().default(''),
});

const paymentStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'failed', 'refunded']),
  reference: z.string().trim().max(120).optional(),
});

const cancelOrderSchema = z.object({
  reason: z.string().trim().max(300).optional().default(''),
});

const settingsSchema = z.object({
  purchasingEnabled: z.boolean(),
});

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
});

module.exports = {
  objectId,
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
  addressUpdateSchema,
  productQuerySchema,
  adminProductSchema,
  adminCategorySchema,
  adminCouponSchema,
  applyCouponSchema,
  cartItemSchema,
  cartQuantitySchema,
  checkoutSchema,
  orderStatusSchema,
  paymentStatusSchema,
  cancelOrderSchema,
  settingsSchema,
  newsletterSchema,
};
