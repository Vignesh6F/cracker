const bcrypt = require('bcryptjs');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const User = require('../models/User');

const SAFETY_NOTES =
  'Use outdoors on a clear, open surface away from buildings, vehicles, dry grass and flammable material. Keep children and pets at a safe distance and never allow unsupervised use. Light one item at a time using an incense stick, never re-light a failed item, and keep a bucket of water nearby. Follow all applicable local rules and the instructions printed on the pack.';

const categories = [
  { name: 'Flower Pots', slug: 'flower-pots', order: 1, description: 'Classic ground bloomers that fountain golden sparks into the night.' },
  { name: 'Sparklers', slug: 'sparklers', order: 2, description: 'Hand-held favourites that paint warm, shimmering light in the air.' },
  { name: 'Ground Chakkars', slug: 'ground-chakkars', order: 3, description: 'Whirling wheels that spin colour across the courtyard.' },
  { name: 'Rockets', slug: 'rockets', order: 4, description: 'Sky-bound streaks that open into glittering night-time trails.' },
  { name: 'Fountains', slug: 'fountains', order: 5, description: 'Graceful showers of light, from golden rain to peacock plumes.' },
  { name: 'Fancy Crackers', slug: 'fancy-crackers', order: 6, description: 'Statement pieces with layered colour and a grand festive finish.' },
  { name: 'Gift Boxes', slug: 'gift-boxes', order: 7, description: 'Curated keepsake boxes, ready to gift this festive season.' },
  { name: 'Family Celebration Packs', slug: 'family-packs', order: 8, description: 'Everything a family needs for a full evening of celebration.' },
];

const products = [
  {
    name: 'Golden Bloom Flower Pot',
    slug: 'golden-bloom-flower-pot',
    categorySlug: 'flower-pots',
    mrp: 450,
    price: 319,
    stock: 120,
    unit: '1 piece',
    featured: true,
    bestSeller: true,
    rating: 4.8,
    reviewCount: 146,
    shortDescription: 'A classic cone fountain that rises into a golden bloom.',
    description:
      'The Golden Bloom opens with a warm golden fountain that climbs steadily before settling into a soft glittering spray. A dependable centrepiece for courtyard celebrations and a lovely first fountain for smaller gatherings. Each piece is individually packed to protect the shape in transit.',
    tags: ['classic', 'golden', 'courtyard'],
  },
  {
    name: 'Twin Bloom Deluxe Pot',
    slug: 'twin-bloom-deluxe-pot',
    categorySlug: 'flower-pots',
    mrp: 680,
    price: 479,
    stock: 80,
    unit: 'Pack of 2',
    featured: true,
    rating: 4.7,
    reviewCount: 92,
    shortDescription: 'Two coordinated pots for a layered double bloom.',
    description:
      'A pair of matched flower pots designed to be lit together for a fuller, layered effect. The twin bloom builds from a gentle gold fountain into a wider silver-tipped spray. Packed as a set of two with a shared carry sleeve.',
    tags: ['pair', 'layered', 'deluxe'],
  },
  {
    name: 'Electric Sparklers 7cm',
    slug: 'electric-sparklers-7cm',
    categorySlug: 'sparklers',
    mrp: 150,
    price: 99,
    stock: 300,
    unit: 'Pack of 10',
    featured: false,
    bestSeller: true,
    rating: 4.9,
    reviewCount: 214,
    shortDescription: 'Compact sparklers with a bright, even shimmer.',
    description:
      'A pocket-sized pack of ten sparklers that give a steady, bright shimmer from tip to finish. Easy to hand out during the first round of the evening and ideal for photographs. Store dry and use outdoors only.',
    tags: ['sparklers', 'value', 'family'],
  },
  {
    name: 'Colour Sparklers 15cm',
    slug: 'colour-sparklers-15cm',
    categorySlug: 'sparklers',
    mrp: 240,
    price: 169,
    stock: 220,
    unit: 'Pack of 10',
    featured: true,
    rating: 4.6,
    reviewCount: 87,
    shortDescription: 'Longer sparklers with a warm colour transition.',
    description:
      'Longer 15 cm sparklers that shift from a gold shimmer into a warm copper glow. The extended length gives a comfortable hold and a longer window for photographs. Ten sparklers per pack, each individually wrapped.',
    tags: ['colour', 'long', 'photography'],
  },
  {
    name: 'Classic Whirling Chakkar',
    slug: 'classic-whirling-chakkar',
    categorySlug: 'ground-chakkars',
    mrp: 130,
    price: 89,
    stock: 250,
    unit: 'Pack of 5',
    featured: false,
    bestSeller: true,
    rating: 4.7,
    reviewCount: 132,
    shortDescription: 'The timeless ground spinner in a handy five-pack.',
    description:
      'A familiar courtyard favourite: light it, step back and watch it whirl into a bright ring of sparks. This five-pack keeps the classic spinner on hand for impromptu celebrations. Best used on a flat, non-flammable surface.',
    tags: ['classic', 'ground', 'spinner'],
  },
  {
    name: 'Colour Wheel Deluxe',
    slug: 'colour-wheel-deluxe',
    categorySlug: 'ground-chakkars',
    mrp: 260,
    price: 189,
    stock: 140,
    unit: 'Pack of 5',
    featured: false,
    rating: 4.5,
    reviewCount: 64,
    shortDescription: 'A larger wheel that spins through layered colour.',
    description:
      'A wider ground wheel with a longer spin and a layered colour pattern. Five wheels per pack, each individually packed for safe storage between celebrations. Use on a level, heat-resistant surface outdoors.',
    tags: ['colour', 'wheel', 'deluxe'],
  },
  {
    name: 'Silver Streak Rocket',
    slug: 'silver-streak-rocket',
    categorySlug: 'rockets',
    mrp: 300,
    price: 219,
    stock: 160,
    unit: 'Pack of 3',
    featured: true,
    rating: 4.8,
    reviewCount: 109,
    shortDescription: 'A clean silver ascent with a glittering trail.',
    description:
      'The Silver Streak climbs quickly and leaves a clean silver trail before breaking into a fine glitter. Supplied as a pack of three with a sturdy storage tube. Launch only from open ground, well away from buildings and trees.',
    tags: ['silver', 'rocket', 'trail'],
  },
  {
    name: 'Sky Whisper Rocket Pack',
    slug: 'sky-whisper-rocket-pack',
    categorySlug: 'rockets',
    mrp: 540,
    price: 389,
    stock: 90,
    unit: 'Pack of 6',
    featured: false,
    rating: 4.6,
    reviewCount: 58,
    shortDescription: 'Six sky-bound rockets with a soft colour break.',
    description:
      'A six-pack of lightweight rockets that rise into a soft, colour-tipped break. A good choice for building a small finale sequence. Each rocket is individually wrapped with its own launch tube.',
    tags: ['rocket', 'pack', 'finale'],
  },
  {
    name: 'Golden Rain Fountain',
    slug: 'golden-rain-fountain',
    categorySlug: 'fountains',
    mrp: 520,
    price: 369,
    stock: 110,
    unit: '1 piece',
    featured: true,
    festival: true,
    rating: 4.9,
    reviewCount: 76,
    shortDescription: 'A tall, elegant fountain of falling golden light.',
    description:
      'The Golden Rain builds into a tall, feathery curtain of gold that lingers in the air. It is a quiet, elegant piece that suits both intimate family evenings and larger courtyard displays. Place on a stable, non-flammable base before lighting.',
    tags: ['golden', 'fountain', 'elegant'],
  },
  {
    name: 'Peacock Plume Fountain',
    slug: 'peacock-plume-fountain',
    categorySlug: 'fountains',
    mrp: 720,
    price: 529,
    stock: 70,
    unit: '1 piece',
    featured: false,
    festival: true,
    rating: 4.8,
    reviewCount: 41,
    shortDescription: 'A fan-shaped fountain inspired by a peacock plume.',
    description:
      'A wide fan fountain with a layered, peacock-inspired pattern of colour. The effect opens gradually and holds a broad, graceful shape. One piece per pack, with a reinforced base for stability outdoors.',
    tags: ['peacock', 'fan', 'festival'],
  },
  {
    name: 'Ruby Peony Fancy Cracker',
    slug: 'ruby-peony-fancy-cracker',
    categorySlug: 'fancy-crackers',
    mrp: 880,
    price: 639,
    stock: 60,
    unit: '1 piece',
    featured: true,
    rating: 4.7,
    reviewCount: 53,
    shortDescription: 'A rich ruby-toned peony burst for the evening finale.',
    description:
      'The Ruby Peony is a statement piece: a deep red-toned burst that opens wide and fades into a fine shimmer. It is designed to sit at the heart of a festive display. Use outdoors with a clear overhead area.',
    tags: ['fancy', 'ruby', 'finale'],
  },
  {
    name: 'Starfall Fancy Assortment',
    slug: 'starfall-fancy-assortment',
    categorySlug: 'fancy-crackers',
    mrp: 1250,
    price: 929,
    stock: 45,
    unit: 'Assorted box',
    bestSeller: true,
    rating: 4.8,
    reviewCount: 71,
    shortDescription: 'A curated assortment of star-themed fancy pieces.',
    description:
      'An assortment box of star-themed fancy crackers selected for variety across the evening. The set moves from small bursts to a fuller, glittering finish so the display keeps building. Boxed with an illustrated sleeve, ready to gift.',
    tags: ['fancy', 'assorted', 'gift'],
  },
  {
    name: 'Diwali Glow Gift Box',
    slug: 'diwali-glow-gift-box',
    categorySlug: 'gift-boxes',
    mrp: 1850,
    price: 1399,
    stock: 40,
    unit: '1 gift box',
    featured: true,
    festival: true,
    rating: 4.9,
    reviewCount: 38,
    shortDescription: 'A keepsake box of small favourites for gifting.',
    description:
      'A curated keepsake box filled with small festive favourites: sparklers, a flower pot and a pair of ground spinners. Packed in a reusable navy and gold keepsake box with a ribbon closure. A thoughtful gift for neighbours, colleagues and family.',
    tags: ['gift', 'box', 'diwali'],
  },
  {
    name: 'Celebration Treasure Box',
    slug: 'celebration-treasure-box',
    categorySlug: 'gift-boxes',
    mrp: 2600,
    price: 1949,
    stock: 25,
    unit: '1 gift box',
    rating: 4.7,
    reviewCount: 24,
    shortDescription: 'A generous gift box with an evening’s variety.',
    description:
      'The Treasure Box brings together fountains, sparklers, chakkars and a small fancy piece in one generous gift. Each item is individually wrapped inside a rigid keepsake box with a magnetic closure. Ideal for a family gift.',
    tags: ['gift', 'premium', 'family'],
  },
  {
    name: 'Family Joy Celebration Pack',
    slug: 'family-joy-celebration-pack',
    categorySlug: 'family-packs',
    mrp: 3400,
    price: 2499,
    stock: 30,
    unit: '1 family pack',
    bestSeller: true,
    rating: 4.8,
    reviewCount: 67,
    shortDescription: 'A balanced pack for a complete family evening.',
    description:
      'A balanced bundle for a family celebration: sparklers for the children to watch, chakkars for the courtyard, fountains for the centrepiece and a small finale. Everything arrives in one sturdy carton with a printed checklist.',
    tags: ['family', 'bundle', 'evening'],
  },
  {
    name: 'Grand Festive Family Pack',
    slug: 'grand-festive-family-pack',
    categorySlug: 'family-packs',
    mrp: 5200,
    price: 3749,
    stock: 18,
    unit: '1 large family pack',
    featured: true,
    festival: true,
    rating: 4.9,
    reviewCount: 31,
    shortDescription: 'Our fullest celebration pack for a grand evening.',
    description:
      'The Grand Festive pack covers every part of a long celebration, from the first sparkler to a layered finale. It includes multiple fountains, rockets, chakkars and fancy pieces, all packed in labelled trays for easy use through the evening.',
    tags: ['family', 'grand', 'festival'],
  },
];

const coupons = [
  {
    code: 'FESTIVE10',
    description: '10% off your festive order above ₹499. Maximum ₹300 off.',
    type: 'percent',
    value: 10,
    minOrder: 499,
    maxDiscount: 300,
    active: true,
  },
  {
    code: 'SPARKLE200',
    description: 'Flat ₹200 off on orders above ₹1,499.',
    type: 'flat',
    value: 200,
    minOrder: 1499,
    maxDiscount: 0,
    active: true,
  },
  {
    code: 'DIWALI15',
    description: '15% off family packs and gift boxes above ₹1,999. Maximum ₹750 off.',
    type: 'percent',
    value: 15,
    minOrder: 1999,
    maxDiscount: 750,
    active: true,
  },
];

async function ensureUsers() {
  const created = [];
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@agniya.test').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: process.env.ADMIN_NAME || 'Agniya Admin',
      email: adminEmail,
      phone: '9000000000',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: 'admin',
    });
    created.push({
      role: 'admin',
      email: adminEmail,
      password: adminPassword,
      note: 'Change this password immediately after first sign-in.',
    });
  }

  const demoEmail = 'demo@agniya.test';
  let demo = await User.findOne({ email: demoEmail });
  if (!demo) {
    demo = await User.create({
      name: 'Demo Customer',
      email: demoEmail,
      phone: '9876543210',
      passwordHash: await bcrypt.hash('Demo@12345', 12),
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          fullName: 'Demo Customer',
          phone: '9876543210',
          line1: '12, Jasmine Street',
          line2: 'Near Festival Ground',
          city: 'Chennai',
          state: 'Tamil Nadu',
          pincode: '600001',
          isDefault: true,
        },
      ],
    });
    created.push({ role: 'customer', email: demoEmail, password: 'Demo@12345' });
  }

  return created;
}

async function seedDatabase({ force = false } = {}) {
  if (force) {
    await Promise.all([Product.deleteMany({}), Category.deleteMany({}), Coupon.deleteMany({})]);
    // eslint-disable-next-line no-console
    console.log('[seed] Catalogue cleared (users and orders preserved).');
  }

  const categoryIds = new Map();
  for (const category of categories) {
    // eslint-disable-next-line no-await-in-loop
    const doc = await Category.findOneAndUpdate(
      { slug: category.slug },
      { $set: { ...category, active: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryIds.set(category.slug, doc._id);
  }

  for (const product of products) {
    const { categorySlug, ...rest } = product;
    const payload = {
      ...rest,
      category: categoryIds.get(categorySlug),
      images: [`/products/${product.slug}.svg`],
      safetyNotes: SAFETY_NOTES,
      active: true,
    };
    // eslint-disable-next-line no-await-in-loop
    await Product.findOneAndUpdate(
      { slug: product.slug },
      { $set: payload },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const coupon of coupons) {
    // eslint-disable-next-line no-await-in-loop
    await Coupon.findOneAndUpdate(
      { code: coupon.code },
      { $set: coupon },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const users = await ensureUsers();

  return {
    categories: categoryIds.size,
    products: products.length,
    coupons: coupons.length,
    users,
  };
}

/** Called at startup: never touches existing catalogue data. */
async function ensureSeed() {
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const summary = await seedDatabase();
    // eslint-disable-next-line no-console
    console.log(
      `[seed] Catalogue ready: ${summary.categories} categories, ${summary.products} products, ${summary.coupons} coupons.`
    );
    summary.users.forEach((user) => {
      // eslint-disable-next-line no-console
      console.log(`[seed] ${user.role}: ${user.email} / ${user.password}`);
    });
  } else {
    const users = await ensureUsers();
    users.forEach((user) => {
      // eslint-disable-next-line no-console
      console.log(`[seed] ${user.role}: ${user.email} / ${user.password}`);
    });
  }
}

module.exports = { seedDatabase, ensureSeed, ensureUsers, categories, products, coupons };
