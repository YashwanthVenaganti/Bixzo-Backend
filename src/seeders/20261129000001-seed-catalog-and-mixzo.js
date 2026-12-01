'use strict';

const { Op } = require('sequelize');

const REALTIME_IMAGES = {
  'BXZ-PRD-VEG-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934241/bixzo/products/bxz-prd-veg-001-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934244/bixzo/products/bxz-prd-veg-001-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-001-2' },
  ],
  'BXZ-PRD-VEG-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934246/bixzo/products/bxz-prd-veg-002-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934247/bixzo/products/bxz-prd-veg-002-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-002-2' },
  ],
  'BXZ-PRD-VEG-003': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934249/bixzo/products/bxz-prd-veg-003-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934251/bixzo/products/bxz-prd-veg-003-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-003-2' },
  ],
  'BXZ-PRD-VEG-004': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934253/bixzo/products/bxz-prd-veg-004-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934255/bixzo/products/bxz-prd-veg-004-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-004-2' },
  ],
  'BXZ-PRD-VEG-005': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934257/bixzo/products/bxz-prd-veg-005-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-005-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934258/bixzo/products/bxz-prd-veg-005-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-005-2' },
  ],
  'BXZ-PRD-VEG-006': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934260/bixzo/products/bxz-prd-veg-006-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-006-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934262/bixzo/products/bxz-prd-veg-006-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-006-2' },
  ],
  'BXZ-PRD-VEG-007': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934263/bixzo/products/bxz-prd-veg-007-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-007-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934265/bixzo/products/bxz-prd-veg-007-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-007-2' },
  ],
  'BXZ-PRD-VEG-008': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934267/bixzo/products/bxz-prd-veg-008-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-008-1' },
  ],
  'BXZ-PRD-NVG-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934269/bixzo/products/bxz-prd-nvg-001-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934270/bixzo/products/bxz-prd-nvg-001-2.jpg', public_id: 'bixzo/products/bxz-prd-nvg-001-2' },
  ],
  'BXZ-PRD-NVG-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934272/bixzo/products/bxz-prd-nvg-002-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934274/bixzo/products/bxz-prd-nvg-002-2.jpg', public_id: 'bixzo/products/bxz-prd-nvg-002-2' },
  ],
  'BXZ-PRD-NVG-003': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934276/bixzo/products/bxz-prd-nvg-003-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934278/bixzo/products/bxz-prd-nvg-003-2.jpg', public_id: 'bixzo/products/bxz-prd-nvg-003-2' },
  ],
  'BXZ-PRD-NVG-004': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934280/bixzo/products/bxz-prd-nvg-004-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934282/bixzo/products/bxz-prd-nvg-004-2.jpg', public_id: 'bixzo/products/bxz-prd-nvg-004-2' },
  ],
  'BXZ-BOX-NRM-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934286/product-boxes/bxz-box-nrm-001-1.jpg', public_id: 'product-boxes/bxz-box-nrm-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934288/product-boxes/bxz-box-nrm-001-2.jpg', public_id: 'product-boxes/bxz-box-nrm-001-2' },
  ],
  'BXZ-BOX-NRM-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934290/product-boxes/bxz-box-nrm-002-1.jpg', public_id: 'product-boxes/bxz-box-nrm-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934292/product-boxes/bxz-box-nrm-002-2.jpg', public_id: 'product-boxes/bxz-box-nrm-002-2' },
  ],
  'BXZ-BOX-KID-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934294/product-boxes/bxz-box-kid-001-1.jpg', public_id: 'product-boxes/bxz-box-kid-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934296/product-boxes/bxz-box-kid-001-2.jpg', public_id: 'product-boxes/bxz-box-kid-001-2' },
  ],
  'BXZ-BOX-KID-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934299/product-boxes/bxz-box-kid-002-1.jpg', public_id: 'product-boxes/bxz-box-kid-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934302/product-boxes/bxz-box-kid-002-2.jpg', public_id: 'product-boxes/bxz-box-kid-002-2' },
  ],
  'BXZ-BOX-HLT-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934303/product-boxes/bxz-box-hlt-001-1.jpg', public_id: 'product-boxes/bxz-box-hlt-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934305/product-boxes/bxz-box-hlt-001-2.jpg', public_id: 'product-boxes/bxz-box-hlt-001-2' },
  ],
  'BXZ-BOX-HLT-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934306/product-boxes/bxz-box-hlt-002-1.jpg', public_id: 'product-boxes/bxz-box-hlt-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934309/product-boxes/bxz-box-hlt-002-2.jpg', public_id: 'product-boxes/bxz-box-hlt-002-2' },
  ],
  'BXZ-BOX-PRM-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934310/product-boxes/bxz-box-prm-001-1.jpg', public_id: 'product-boxes/bxz-box-prm-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934312/product-boxes/bxz-box-prm-001-2.jpg', public_id: 'product-boxes/bxz-box-prm-001-2' },
  ],
  'BXZ-BOX-PRM-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934314/product-boxes/bxz-box-prm-002-1.jpg', public_id: 'product-boxes/bxz-box-prm-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934316/product-boxes/bxz-box-prm-002-2.jpg', public_id: 'product-boxes/bxz-box-prm-002-2' },
  ],
  'CAT-VEG': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934318/bixzo/mixzo/categories/cat-veg-1.jpg', public_id: 'bixzo/mixzo/categories/cat-veg-1' },
  ],
  'CAT-NON-VEG': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934320/bixzo/mixzo/categories/cat-non-veg-1.jpg', public_id: 'bixzo/mixzo/categories/cat-non-veg-1' },
  ],
  'CAT-EGG': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934321/bixzo/mixzo/categories/cat-egg-1.jpg', public_id: 'bixzo/mixzo/categories/cat-egg-1' },
  ],
  'MXZ-VEG-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934324/bixzo/mixzo/products/mxz-veg-001-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934326/bixzo/mixzo/products/mxz-veg-001-2.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-001-2' },
  ],
  'MXZ-VEG-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934327/bixzo/mixzo/products/mxz-veg-002-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934329/bixzo/mixzo/products/mxz-veg-002-2.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-002-2' },
  ],
  'MXZ-VEG-003': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934331/bixzo/mixzo/products/mxz-veg-003-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934334/bixzo/mixzo/products/mxz-veg-003-2.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-003-2' },
  ],
  'MXZ-VEG-004': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934335/bixzo/mixzo/products/mxz-veg-004-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934337/bixzo/mixzo/products/mxz-veg-004-2.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-004-2' },
  ],
  'MXZ-NVG-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934340/bixzo/mixzo/products/mxz-nvg-001-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934341/bixzo/mixzo/products/mxz-nvg-001-2.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-001-2' },
  ],
  'MXZ-NVG-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934344/bixzo/mixzo/products/mxz-nvg-002-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934348/bixzo/mixzo/products/mxz-nvg-002-2.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-002-2' },
  ],
  'MXZ-NVG-003': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934351/bixzo/mixzo/products/mxz-nvg-003-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934353/bixzo/mixzo/products/mxz-nvg-003-2.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-003-2' },
  ],
  'MXZ-NVG-004': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934355/bixzo/mixzo/products/mxz-nvg-004-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934357/bixzo/mixzo/products/mxz-nvg-004-2.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-004-2' },
  ],
  'MXZ-EGG-001': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934358/bixzo/mixzo/products/mxz-egg-001-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934360/bixzo/mixzo/products/mxz-egg-001-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-001-2' },
  ],
  'MXZ-EGG-002': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934363/bixzo/mixzo/products/mxz-egg-002-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934364/bixzo/mixzo/products/mxz-egg-002-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-002-2' },
  ],
  'MXZ-EGG-003': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934365/bixzo/mixzo/products/mxz-egg-003-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934368/bixzo/mixzo/products/mxz-egg-003-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-003-2' },
  ],
  'MXZ-EGG-004': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934370/bixzo/mixzo/products/mxz-egg-004-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934372/bixzo/mixzo/products/mxz-egg-004-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-004-2' },
  ],
};

const getImagesForKey = (key) => REALTIME_IMAGES[key] || [];

const PRODUCTS_DATA = [
  {
    categorySlug: 'veg',
    name: 'Classic Paneer Butter Masala Bowl',
    slug: 'classic-paneer-butter-masala-bowl',
    sku: 'BXZ-PRD-VEG-001',
    short_description: 'Creamy tomato-cashew gravy with soft paneer cubes and jeera rice.',
    description:
      'Rich, homestyle paneer butter masala paired with fragrant cumin-tempered basmati rice and pickled onions.',
    base_price: 229,
    sale_price: 199,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    weight: 350,
    weight_unit: 'GRAM',
    stock: 120,
    imageIndices: [0, 1],
  },
  {
    categorySlug: 'veg',
    name: 'Millet & Quinoa Power Salad',
    slug: 'millet-quinoa-power-salad',
    slugAlt: 'millet-quinoa-power-salad',
    sku: 'BXZ-PRD-VEG-002',
    short_description: 'High-fiber foxtail millet, tri-color quinoa, roasted chickpeas, and lemon herb dressing.',
    description:
      'Wholesome low-GI millet and quinoa salad tossed with crunchy bell peppers, cucumber, toasted seeds, and cold-pressed olive oil dressing.',
    base_price: 249,
    sale_price: 219,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
    weight: 300,
    weight_unit: 'GRAM',
    stock: 90,
    imageIndices: [2, 3],
  },
  {
    categorySlug: 'veg',
    name: 'Crispy Veg Mini Samosa Pack',
    slug: 'crispy-veg-mini-samosa-pack',
    sku: 'BXZ-PRD-VEG-003',
    short_description: '6 golden-fried spiced potato & green pea mini samosas with mint chutney.',
    description:
      'Flaky pastry pockets stuffed with spiced potatoes, green peas, and roasted coriander seeds, served with tangy tamarind and mint chutneys.',
    base_price: 129,
    sale_price: 109,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: false,
    is_bestseller: true,
    is_new_arrival: false,
    weight: 200,
    weight_unit: 'GRAM',
    stock: 150,
    imageIndices: [4, 5],
  },
  {
    categorySlug: 'veg',
    name: 'Roasted Makhana & Almond Mix',
    slug: 'roasted-makhana-almond-mix',
    sku: 'BXZ-PRD-VEG-004',
    short_description: 'Lightly salted ghee-roasted fox nuts with California almonds and black pepper.',
    description:
      'Guilt-free crunchy snack crafted with slow-roasted makhana, whole almonds, pumpkin seeds, and Himalayan pink salt.',
    base_price: 179,
    sale_price: 149,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: true,
    weight: 120,
    weight_unit: 'GRAM',
    stock: 140,
    imageIndices: [6, 7],
  },
  {
    categorySlug: 'veg',
    name: 'Kids Cheese & Sweet Corn Sandwich',
    slug: 'kids-cheese-sweet-corn-sandwich',
    sku: 'BXZ-PRD-VEG-005',
    short_description: 'Soft milk-bread grilled sandwich with creamy mozzarella and sweet corn.',
    description:
      'Kid-friendly mildly seasoned grilled sandwich packed with sweet golden corn, cheddar-mozzarella blend, and herbed butter.',
    base_price: 149,
    sale_price: 129,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    weight: 180,
    weight_unit: 'GRAM',
    stock: 110,
    imageIndices: [1, 4],
  },
  {
    categorySlug: 'veg',
    name: 'Fresh Fruit & Honey Granola Cup',
    slug: 'fresh-fruit-honey-granola-cup',
    sku: 'BXZ-PRD-VEG-006',
    short_description: 'Seasonal diced fruits layered with rolled oats granola and Greek yogurt.',
    description:
      'Refreshing cup of crisp apples, pomegranate, papaya, and banana topped with crunchy honey-baked oat clusters.',
    base_price: 169,
    sale_price: 145,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: true,
    weight: 220,
    weight_unit: 'GRAM',
    stock: 85,
    imageIndices: [3, 6],
  },
  {
    categorySlug: 'veg',
    name: 'Truffle Mushroom Risotto Cup',
    slug: 'truffle-mushroom-risotto-cup',
    sku: 'BXZ-PRD-VEG-007',
    short_description: 'Slow-simmered Arborio rice with button mushrooms, parmesan, and truffle oil.',
    description:
      'Gourmet Italian-style creamy mushroom risotto finished with aged parmesan shavings and white truffle aroma.',
    base_price: 349,
    sale_price: 299,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
    weight: 320,
    weight_unit: 'GRAM',
    stock: 70,
    imageIndices: [7, 0],
  },
  {
    categorySlug: 'veg',
    name: 'Masala Chaas & Mint Cooler',
    slug: 'masala-chaas-mint-cooler',
    sku: 'BXZ-PRD-VEG-008',
    short_description: 'Chilled spiced buttermilk blended with roasted cumin, ginger, and fresh mint.',
    description:
      'Traditional probiotic spiced buttermilk served chilled in a spill-proof bottle to complement any meal box.',
    base_price: 79,
    sale_price: 69,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: false,
    is_bestseller: true,
    is_new_arrival: false,
    weight: 250,
    weight_unit: 'ML',
    stock: 200,
    imageIndices: [5, 2],
  },
  {
    categorySlug: 'non-veg',
    name: 'Butter Chicken Signature Bowl',
    slug: 'butter-chicken-signature-bowl',
    sku: 'BXZ-PRD-NVG-001',
    short_description: 'Char-grilled chicken tikka simmered in velvety makhani gravy with saffron rice.',
    description:
      'Tender boneless chicken tikka folded into slow-cooked tomato butter gravy, served over aromatic basmati rice.',
    base_price: 289,
    sale_price: 249,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    weight: 380,
    weight_unit: 'GRAM',
    stock: 110,
    imageIndices: [0, 3],
  },
  {
    categorySlug: 'non-veg',
    name: 'Herb Grilled Chicken Protein Box',
    slug: 'herb-grilled-chicken-protein-box',
    sku: 'BXZ-PRD-NVG-002',
    short_description: '180g rosemary grilled chicken breast with steamed broccoli and sweet potato mash.',
    description:
      'Macro-balanced high-protein meal with 38g protein, tender herb-marinated chicken breast, sauteed greens, and roasted baby potatoes.',
    base_price: 319,
    sale_price: 279,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
    weight: 360,
    weight_unit: 'GRAM',
    stock: 95,
    imageIndices: [2, 5],
  },
  {
    categorySlug: 'non-veg',
    name: 'Crispy Chicken Popcorn Bites',
    slug: 'crispy-chicken-popcorn-bites',
    sku: 'BXZ-PRD-NVG-003',
    short_description: 'Crunchy bite-sized chicken nuggets dusted with mild paprika and garlic mayo dip.',
    description:
      'Juicy boneless chicken bites coated in a light golden crunch, ideal for kids snack boxes and sharing.',
    base_price: 199,
    sale_price: 169,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: false,
    is_bestseller: true,
    is_new_arrival: false,
    weight: 180,
    weight_unit: 'GRAM',
    stock: 130,
    imageIndices: [4, 7],
  },
  {
    categorySlug: 'non-veg',
    name: 'Smoked Chicken & Herb Wrap',
    slug: 'smoked-chicken-herb-wrap',
    sku: 'BXZ-PRD-NVG-004',
    short_description: 'Whole-wheat tortilla rolled with smoked chicken strips, lettuce, and garlic aioli.',
    description:
      'Soft toasted whole-wheat wrap filled with tender smoked chicken, crisp iceberg lettuce, caramelized onions, and creamy herb dressing.',
    base_price: 239,
    sale_price: 209,
    tax_percentage: 5,
    product_type: 'READY_MADE',
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: true,
    weight: 260,
    weight_unit: 'GRAM',
    stock: 100,
    imageIndices: [6, 1],
  },
];

const PRODUCT_BOXES_DATA = [
  {
    categorySlug: 'normal',
    name: 'Classic Everyday Veg Box',
    slug: 'classic-everyday-veg-box',
    sku: 'BXZ-BOX-NRM-001',
    subcategory: 'Everyday Meals',
    city: 'Bangalore',
    short_description: 'Complete everyday veg combo with Paneer Butter Masala Bowl, Mini Samosas, and Masala Chaas.',
    description:
      'Our go-to daily lunch box combining comforting Paneer Butter Masala Bowl, crispy veg mini samosas, and chilled masala chaas.',
    price: 349,
    compare_at_price: 437,
    is_featured: true,
    sort_order: 1,
    imageIndices: [0, 1],
    items: [
      { sku: 'BXZ-PRD-VEG-001', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-003', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-008', quantity: 1 },
    ],
  },
  {
    categorySlug: 'normal',
    name: 'Everyday Non-Veg Meal Box',
    slug: 'everyday-non-veg-meal-box',
    sku: 'BXZ-BOX-NRM-002',
    subcategory: 'Everyday Meals',
    city: 'Bangalore',
    short_description: 'Filling daily meal box with Butter Chicken Bowl, Crispy Veg Samosas, and Masala Chaas.',
    description:
      'Hearty everyday non-veg box featuring signature butter chicken rice bowl, crispy starters, and refreshing buttermilk.',
    price: 399,
    compare_at_price: 497,
    is_featured: false,
    sort_order: 2,
    imageIndices: [2, 3],
    items: [
      { sku: 'BXZ-PRD-NVG-001', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-003', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-008', quantity: 1 },
    ],
  },
  {
    categorySlug: 'kids',
    name: 'Little Champ Tiffin Box',
    slug: 'little-champ-tiffin-box',
    sku: 'BXZ-BOX-KID-001',
    subcategory: 'School & Tiffin',
    city: 'Bangalore',
    short_description: 'Nutritious kid-approved box with Cheese Corn Sandwich, Fruit Granola Cup, and Makhana Mix.',
    description:
      'Designed for kids with zero artificial colors—combines warm cheese corn sandwich, fresh fruit cup, and crunchy roasted makhana.',
    price: 299,
    compare_at_price: 379,
    is_featured: true,
    sort_order: 3,
    imageIndices: [1, 4],
    items: [
      { sku: 'BXZ-PRD-VEG-005', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-006', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-004', quantity: 1 },
    ],
  },
  {
    categorySlug: 'kids',
    name: 'Junior Party Snack Box',
    slug: 'junior-party-snack-box',
    sku: 'BXZ-BOX-KID-002',
    subcategory: 'Kids Party Combos',
    city: 'Hyderabad',
    short_description: 'Fun birthday & playdate box with Chicken Popcorn Bites, Cheese Sandwich, and Fruit Cup.',
    description:
      'Crowd-pleasing kids celebration box packed with mild crispy chicken popcorn, grilled cheese corn sandwich, and fresh fruits.',
    price: 369,
    compare_at_price: 449,
    is_featured: false,
    sort_order: 4,
    imageIndices: [4, 5],
    items: [
      { sku: 'BXZ-PRD-NVG-003', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-005', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-006', quantity: 1 },
    ],
  },
  {
    categorySlug: 'healthy',
    name: 'Lean Green Millet & Salad Box',
    slug: 'lean-green-millet-salad-box',
    sku: 'BXZ-BOX-HLT-001',
    subcategory: 'Clean Eating',
    city: 'Bangalore',
    short_description: 'Balanced plant-forward box with Millet Quinoa Salad, Fruit Cup, Roasted Makhana, and Chaas.',
    description:
      'Clean, calorie-conscious box curated with complex millets, fresh seasonal fruit, antioxidant-rich nuts, and probiotic chaas.',
    price: 389,
    compare_at_price: 479,
    is_featured: true,
    sort_order: 5,
    imageIndices: [3, 6],
    items: [
      { sku: 'BXZ-PRD-VEG-002', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-006', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-004', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-008', quantity: 1 },
    ],
  },
  {
    categorySlug: 'healthy',
    name: 'High-Protein Grilled Chicken Box',
    slug: 'high-protein-grilled-chicken-box',
    sku: 'BXZ-BOX-HLT-002',
    subcategory: 'Fitness & Protein',
    city: 'Mumbai',
    short_description: 'Fitness meal box featuring Herb Grilled Chicken, Millet Quinoa Salad, and Roasted Makhana.',
    description:
      'Over 48g of clean protein paired with fiber-rich millet salad and light roasted makhana for post-workout recovery.',
    price: 469,
    compare_at_price: 559,
    is_featured: true,
    sort_order: 6,
    imageIndices: [2, 7],
    items: [
      { sku: 'BXZ-PRD-NVG-002', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-002', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-004', quantity: 1 },
    ],
  },
  {
    categorySlug: 'premium',
    name: 'Royal Gourmet Veg Feast Box',
    slug: 'royal-gourmet-veg-feast-box',
    sku: 'BXZ-BOX-PRM-001',
    subcategory: 'Gourmet Curations',
    city: 'Bangalore',
    short_description: 'Indulgent chef-curated veg box with Truffle Mushroom Risotto, Paneer Bowl, Fruit Cup & Makhana.',
    description:
      'Executive gourmet vegetarian experience combining truffle mushroom risotto, rich paneer butter masala bowl, artisanal granola fruit cup, and roasted nuts.',
    price: 599,
    compare_at_price: 729,
    is_featured: true,
    sort_order: 7,
    imageIndices: [7, 0],
    items: [
      { sku: 'BXZ-PRD-VEG-007', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-001', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-006', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-004', quantity: 1 },
    ],
  },
  {
    categorySlug: 'premium',
    name: 'Chef Signature Non-Veg Reserve Box',
    slug: 'chef-signature-non-veg-reserve-box',
    sku: 'BXZ-BOX-PRM-002',
    subcategory: 'Executive Dining',
    city: 'Mumbai',
    short_description: 'Premium multi-course box with Butter Chicken Bowl, Smoked Chicken Wrap, Chicken Popcorn & Cooler.',
    description:
      'Lavish corporate and celebration non-veg box crafted with slow-simmered butter chicken, herb-smoked wrap, crispy bites, and spiced chaas.',
    price: 649,
    compare_at_price: 779,
    is_featured: true,
    sort_order: 8,
    imageIndices: [5, 6],
    items: [
      { sku: 'BXZ-PRD-NVG-001', quantity: 1 },
      { sku: 'BXZ-PRD-NVG-004', quantity: 1 },
      { sku: 'BXZ-PRD-NVG-003', quantity: 1 },
      { sku: 'BXZ-PRD-VEG-008', quantity: 1 },
    ],
  },
];

const MIXZO_CATEGORIES_DATA = [
  {
    name: 'VEG',
    slug: 'veg',
    description: '100% Vegetarian Mixzo customizable bowls, mains, and snacks.',
    imageIndex: 0,
    sort_order: 1,
    subcategories: [
      {
        name: 'Veg Mains',
        slug: 'veg-mains',
        description: 'Hearty vegetarian curries, rice bowls, and gourmet mains.',
        imageIndex: 1,
        sort_order: 1,
      },
      {
        name: 'Veg Snacks & Sides',
        slug: 'veg-snacks-sides',
        description: 'Crispy veg starters, salads, and healthy sides for your Mixzo box.',
        imageIndex: 2,
        sort_order: 2,
      },
    ],
  },
  {
    name: 'NON VEG',
    slug: 'non-veg',
    description: 'Protein-rich chicken and meat specials for your Mixzo box.',
    imageIndex: 3,
    sort_order: 2,
    subcategories: [
      {
        name: 'Chicken & Meat Mains',
        slug: 'chicken-meat-mains',
        description: 'Signature grilled, roasted, and curry chicken mains.',
        imageIndex: 4,
        sort_order: 1,
      },
      {
        name: 'Non-Veg Starters & Wraps',
        slug: 'non-veg-starters-wraps',
        description: 'Tikkas, kebabs, and protein wraps.',
        imageIndex: 5,
        sort_order: 2,
      },
    ],
  },
  {
    name: 'EGG',
    slug: 'egg',
    description: 'Fresh farm-egg delicacies, curries, omelettes, and rolls.',
    imageIndex: 6,
    sort_order: 3,
    subcategories: [
      {
        name: 'Egg Mains',
        slug: 'egg-mains',
        description: 'Spiced egg curries, bhuna masala, and protein bowls.',
        imageIndex: 7,
        sort_order: 1,
      },
      {
        name: 'Egg Bites & Rolls',
        slug: 'egg-bites-rolls',
        description: 'Savory egg rolls, masala omelettes, and pepper bites.',
        imageIndex: 0,
        sort_order: 2,
      },
    ],
  },
];

const MIXZO_PRODUCTS_DATA = [

  {
    categorySlug: 'veg',
    subcategorySlug: 'veg-mains',
    name: 'Mixzo Paneer Tikka Masala Bowl',
    slug: 'mixzo-paneer-tikka-masala-bowl',
    sku: 'MXZ-VEG-001',
    short_description: 'Charred cottage cheese cubes in smoky tomato-fenugreek gravy with jeera pulao.',
    description:
      'Tandoor-roasted paneer cubes folded into rich spiced makhani gravy, served alongside fragrant cumin pulao.',
    specifications: { dietary: 'VEG', weight: '320g', calories: '460 kcal', spice_level: 'Medium' },
    price: 230,
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    stock_quantity: 80,
    city: 'Bangalore',
    is_featured: true,
    sort_order: 1,
    imageIndices: [0, 1],
  },
  {
    categorySlug: 'veg',
    subcategorySlug: 'veg-mains',
    name: 'Mixzo Dal Makhani & Garlic Naan Cup',
    slug: 'mixzo-dal-makhani-garlic-naan-cup',
    sku: 'MXZ-VEG-002',
    short_description: '24-hour slow-simmered black lentils finished with white butter and mini naan.',
    description:
      'Velvety black urad dal cooked overnight on low heat with cream and butter, paired with soft garlic-butter naan wedges.',
    specifications: { dietary: 'VEG', weight: '300g', calories: '430 kcal', spice_level: 'Mild' },
    price: 210,
    discount_type: 'FIXED',
    discount_value: 20,
    stock_quantity: 95,
    city: 'Bangalore',
    is_featured: false,
    sort_order: 2,
    imageIndices: [2, 3],
  },
  {
    categorySlug: 'veg',
    subcategorySlug: 'veg-snacks-sides',
    name: 'Mixzo Crispy Hara Bhara Kebab',
    slug: 'mixzo-crispy-hara-bhara-kebab',
    sku: 'MXZ-VEG-003',
    short_description: '4 spinach, green pea, and roasted cashew patties with mint yogurt dip.',
    description:
      'Iron-rich spinach and green pea patties pan-seared crisp with cashew crunch and served with fresh mint chutney.',
    specifications: { dietary: 'VEG', weight: '180g', calories: '260 kcal', spice_level: 'Mild' },
    price: 160,
    discount_type: 'PERCENTAGE',
    discount_value: 5,
    stock_quantity: 110,
    city: 'Hyderabad',
    is_featured: true,
    sort_order: 3,
    imageIndices: [4, 5],
  },
  {
    categorySlug: 'veg',
    subcategorySlug: 'veg-snacks-sides',
    name: 'Mixzo Peri-Peri Paneer Skewers',
    slug: 'mixzo-peri-peri-paneer-skewers',
    sku: 'MXZ-VEG-004',
    short_description: 'Grilled malai paneer cubes glazed in zesty peri-peri herb marinade.',
    description:
      'High-protein paneer skewers tossed with bell peppers and smoky peri-peri spice glaze.',
    specifications: { dietary: 'VEG', weight: '200g', calories: '310 kcal', spice_level: 'Medium-Hot' },
    price: 195,
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    stock_quantity: 75,
    city: 'Mumbai',
    is_featured: false,
    sort_order: 4,
    imageIndices: [6, 7],
  },

  {
    categorySlug: 'non-veg',
    subcategorySlug: 'chicken-meat-mains',
    name: 'Mixzo Classic Chicken Biryani Cup',
    slug: 'mixzo-classic-chicken-biryani-cup',
    sku: 'MXZ-NVG-001',
    short_description: 'Long-grain dum basmati rice layered with spiced chicken and caramelized onions.',
    description:
      'Authentic Hyderabadi-style dum biryani cooked with saffron, mint, whole garam masala, and succulent boneless chicken.',
    specifications: { dietary: 'NON VEG', weight: '360g', calories: '540 kcal', spice_level: 'Medium' },
    price: 280,
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    stock_quantity: 90,
    city: 'Hyderabad',
    is_featured: true,
    sort_order: 5,
    imageIndices: [3, 0],
  },
  {
    categorySlug: 'non-veg',
    subcategorySlug: 'chicken-meat-mains',
    name: 'Mixzo Pepper Garlic Grilled Chicken',
    slug: 'mixzo-pepper-garlic-grilled-chicken',
    sku: 'MXZ-NVG-002',
    short_description: 'Lean herb-seared chicken breast glazed in crushed black pepper garlic jus.',
    description:
      'High-protein grilled chicken breast seasoned with cracked Tellicherry pepper, roasted garlic, and steamed veggies.',
    specifications: { dietary: 'NON VEG', weight: '260g', calories: '340 kcal', spice_level: 'Medium' },
    price: 260,
    discount_type: 'FIXED',
    discount_value: 25,
    stock_quantity: 85,
    city: 'Bangalore',
    is_featured: true,
    sort_order: 6,
    imageIndices: [4, 1],
  },
  {
    categorySlug: 'non-veg',
    subcategorySlug: 'non-veg-starters-wraps',
    name: 'Mixzo Murgh Malai Tikka',
    slug: 'mixzo-murgh-malai-tikka',
    sku: 'MXZ-NVG-003',
    short_description: 'Creamy cardamom-marinated chicken morsels char-grilled in a clay tandoor.',
    description:
      'Melt-in-mouth boneless chicken pieces marinated in fresh cream, cheese, and green cardamom, served with mint dip.',
    specifications: { dietary: 'NON VEG', weight: '220g', calories: '370 kcal', spice_level: 'Mild' },
    price: 250,
    discount_type: 'PERCENTAGE',
    discount_value: 8,
    stock_quantity: 70,
    city: 'Bangalore',
    is_featured: false,
    sort_order: 7,
    imageIndices: [5, 2],
  },
  {
    categorySlug: 'non-veg',
    subcategorySlug: 'non-veg-starters-wraps',
    name: 'Mixzo Chicken Seekh Kathi Bites',
    slug: 'mixzo-chicken-seekh-kathi-bites',
    sku: 'MXZ-NVG-004',
    short_description: 'Spiced minced chicken seekh kebab bites rolled in flaky paratha.',
    description:
      'Juicy skewered chicken seekh kebabs sliced into bite-sized rolls with crunchy onion rings and green chutney.',
    specifications: { dietary: 'NON VEG', weight: '210g', calories: '390 kcal', spice_level: 'Medium' },
    price: 240,
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    stock_quantity: 65,
    city: 'Mumbai',
    is_featured: false,
    sort_order: 8,
    imageIndices: [7, 4],
  },

  {
    categorySlug: 'egg',
    subcategorySlug: 'egg-mains',
    name: 'Mixzo Dhaba Egg Curry Rice Bowl',
    slug: 'mixzo-dhaba-egg-curry-rice-bowl',
    sku: 'MXZ-EGG-001',
    short_description: '2 boiled masala-seared eggs simmered in onion-tomato dhaba gravy with steamed rice.',
    description:
      'Homestyle spiced egg curry crafted with roasted cumin, coriander, and caramelized onions over fluffy basmati rice.',
    specifications: { dietary: 'EGG', weight: '340g', calories: '450 kcal', spice_level: 'Medium' },
    price: 199,
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    stock_quantity: 100,
    city: 'Bangalore',
    is_featured: true,
    sort_order: 9,
    imageIndices: [6, 2],
  },
  {
    categorySlug: 'egg',
    subcategorySlug: 'egg-mains',
    name: 'Mixzo Egg Bhurji & Butter Pav Box',
    slug: 'mixzo-egg-bhurji-butter-pav-box',
    sku: 'MXZ-EGG-002',
    short_description: 'Mumbai-style spiced scrambled eggs cooked with green chilies, paired with 2 toasted pav.',
    description:
      'Fluffy 3-egg masala bhurji tossed with fresh tomatoes, coriander, and Amul butter alongside soft toasted pav buns.',
    specifications: { dietary: 'EGG', weight: '260g', calories: '410 kcal', spice_level: 'Medium' },
    price: 179,
    discount_type: 'FIXED',
    discount_value: 19,
    stock_quantity: 95,
    city: 'Mumbai',
    is_featured: true,
    sort_order: 10,
    imageIndices: [7, 3],
  },
  {
    categorySlug: 'egg',
    subcategorySlug: 'egg-bites-rolls',
    name: 'Mixzo Double Egg Masala Roll',
    slug: 'mixzo-double-egg-masala-roll',
    sku: 'MXZ-EGG-003',
    short_description: 'Flaky lachha paratha layered with double egg omelette, pickled onions, and mint sauce.',
    description:
      'Street-style double egg kathi roll packed with crisp veggies, chaat masala, and tangy mint-coriander dressing.',
    specifications: { dietary: 'EGG', weight: '220g', calories: '380 kcal', spice_level: 'Medium' },
    price: 159,
    discount_type: 'PERCENTAGE',
    discount_value: 10,
    stock_quantity: 120,
    city: 'Bangalore',
    is_featured: false,
    sort_order: 11,
    imageIndices: [0, 5],
  },
  {
    categorySlug: 'egg',
    subcategorySlug: 'egg-bites-rolls',
    name: 'Mixzo Pepper Roasted Egg Bites',
    slug: 'mixzo-pepper-roasted-egg-bites',
    sku: 'MXZ-EGG-004',
    short_description: '4 pan-tossed boiled egg halves glazed in cracked black pepper and curry leaf tadka.',
    description:
      'High-protein South Indian style pepper egg roast finished with crispy curry leaves and garlic.',
    specifications: { dietary: 'EGG', weight: '170g', calories: '240 kcal', spice_level: 'Medium-Hot' },
    price: 149,
    discount_type: 'PERCENTAGE',
    discount_value: 5,
    stock_quantity: 110,
    city: 'Hyderabad',
    is_featured: false,
    sort_order: 12,
    imageIndices: [1, 6],
  },
];

const computeSalePrice = (price, discountType, discountValue) => {
  const numPrice = Number(price);
  const numDiscount = Number(discountValue || 0);
  const sale =
    discountType === 'FIXED'
      ? numPrice - numDiscount
      : numPrice - (numPrice * numDiscount) / 100;
  return Number(Math.max(sale, 0).toFixed(2));
};

module.exports = {
  async up() {
    const db = require('../models');
    const {
      sequelize,
      User,
      Warehouse,
      Inventory,
      ProductCategory,
      Product,
      ProductImage,
      ProductBoxCategory,
      ProductBox,
      ProductBoxItem,
      MixzoCategory,
      MixzoSubcategory,
      MixzoProduct,
      MixzoProductImage,
    } = db;

    await sequelize.transaction(async (transaction) => {
      const now = new Date();

      const adminUser = await User.findOne({
        where: { account_type: ['SUPER_ADMIN', 'ADMIN'] },
        order: [['created_at', 'ASC']],
        transaction,
      });
      const adminUserId = adminUser ? adminUser.id : null;

      let warehouse = await Warehouse.findOne({
        where: { code: 'MAIN-WH' },
        transaction,
      });
      if (!warehouse) {
        warehouse = await Warehouse.findOne({
          where: { status: 'ACTIVE' },
          order: [['created_at', 'ASC']],
          transaction,
        });
      }

const existingProductCategories = await ProductCategory.findAll({ transaction });
      const productCategoryBySlug = new Map(
        existingProductCategories.map((c) => [c.slug.toLowerCase(), c])
      );

      if (!productCategoryBySlug.has('veg') || !productCategoryBySlug.has('non-veg')) {
        throw new Error('Expected existing Product Categories "veg" and "non-veg" were not found.');
      }

      const existingBoxCategories = await ProductBoxCategory.findAll({ transaction });
      const boxCategoryBySlug = new Map(
        existingBoxCategories.map((c) => [c.slug.toLowerCase(), c])
      );

      for (const requiredSlug of ['normal', 'kids', 'healthy', 'premium']) {
        if (!boxCategoryBySlug.has(requiredSlug)) {
          throw new Error(
            `Expected existing Product Box Category "${requiredSlug}" was not found.`
          );
        }
      }

const productsBySku = new Map();

      for (const item of PRODUCTS_DATA) {
        const category = productCategoryBySlug.get(item.categorySlug);
        let product = await Product.findOne({
          where: { [Op.or]: [{ sku: item.sku }, { slug: item.slug }] },
          transaction,
        });

        if (!product) {
          product = await Product.create(
            {
              category_id: category.id,
              name: item.name,
              slug: item.slug,
              sku: item.sku,
              short_description: item.short_description,
              description: item.description,
              base_price: item.base_price,
              sale_price: item.sale_price,
              tax_percentage: item.tax_percentage,
              product_type: item.product_type,
              status: 'ACTIVE',
              is_featured: item.is_featured,
              is_bestseller: item.is_bestseller,
              is_new_arrival: item.is_new_arrival,
              weight: item.weight,
              weight_unit: item.weight_unit,
              minimum_order_quantity: 1,
              maximum_order_quantity: 20,
              meta_title: item.name,
              meta_description: item.short_description,
              published_at: now,
              created_by: adminUserId,
              updated_by: adminUserId,
            },
            { transaction }
          );
        }

        productsBySku.set(item.sku, product);

        const existingImgCount = await ProductImage.count({
          where: { product_id: product.id },
          transaction,
        });

        if (existingImgCount === 0) {
          const itemImages = getImagesForKey(item.sku);
          await ProductImage.bulkCreate(
            itemImages.map((img, pos) => ({
              product_id: product.id,
              image_url: img.url,
              public_id: img.public_id,
              alt_text: item.name,
              image_type: pos === 0 ? 'MAIN' : 'GALLERY',
              display_order: pos,
              is_primary: pos === 0,
              is_active: true,
            })),
            { transaction }
          );
        }

        if (warehouse) {
          const existingInv = await Inventory.findOne({
            where: {
              product_type: 'PRODUCT',
              product_id: product.id,
              warehouse_id: warehouse.id,
            },
            transaction,
          });
          if (!existingInv) {
            await Inventory.create(
              {
                product_type: 'PRODUCT',
                product_id: product.id,
                warehouse_id: warehouse.id,
                quantity_on_hand: item.stock,
                quantity_reserved: 0,
                quantity_damaged: 0,
                reorder_level: 10,
              },
              { transaction }
            );
          }
        }
      }

for (const boxData of PRODUCT_BOXES_DATA) {
        const boxCategory = boxCategoryBySlug.get(boxData.categorySlug);
        let box = await ProductBox.findOne({
          where: { [Op.or]: [{ sku: boxData.sku }, { slug: boxData.slug }] },
          transaction,
        });

        const boxImages = getImagesForKey(boxData.sku);

        if (!box) {
          box = await ProductBox.create(
            {
              name: boxData.name,
              slug: boxData.slug,
              sku: boxData.sku,
              short_description: boxData.short_description,
              description: boxData.description,
              image_url: boxImages[0].url,
              cloudinary_public_id: boxImages[0].public_id,
              images: boxImages,
              category_id: boxCategory.id,
              subcategory: boxData.subcategory,
              city: boxData.city,
              price: boxData.price,
              compare_at_price: boxData.compare_at_price,
              status: 'PUBLISHED',
              is_featured: boxData.is_featured,
              sort_order: boxData.sort_order,
              meta_title: boxData.name,
              meta_description: boxData.short_description,
              created_by: adminUserId,
              updated_by: adminUserId,
            },
            { transaction }
          );
        }

        const existingBoxItems = await ProductBoxItem.count({
          where: { product_box_id: box.id },
          transaction,
        });

        if (existingBoxItems === 0) {
          await ProductBoxItem.bulkCreate(
            boxData.items.map((entry, idx) => ({
              product_box_id: box.id,
              product_id: productsBySku.get(entry.sku).id,
              quantity: entry.quantity,
              sort_order: idx,
            })),
            { transaction }
          );
        }

        if (warehouse) {
          const existingInv = await Inventory.findOne({
            where: {
              product_type: 'PRODUCT_BOX',
              product_box_id: box.id,
              warehouse_id: warehouse.id,
            },
            transaction,
          });
          if (!existingInv) {
            await Inventory.create(
              {
                product_type: 'PRODUCT_BOX',
                product_box_id: box.id,
                warehouse_id: warehouse.id,
                quantity_on_hand: 100,
                quantity_reserved: 0,
                quantity_damaged: 0,
                reorder_level: 10,
              },
              { transaction }
            );
          }
        }
      }

const mixzoCategoryBySlug = new Map();
      const mixzoSubcategoryByKey = new Map();

      for (const catData of MIXZO_CATEGORIES_DATA) {
        let category = await MixzoCategory.findOne({
          where: { slug: catData.slug },
          transaction,
        });

        if (!category) {
          const catImg = getImagesForKey(`CAT-${catData.slug.toUpperCase()}`)[0];
          category = await MixzoCategory.create(
            {
              name: catData.name,
              slug: catData.slug,
              description: catData.description,
              image_url: catImg?.url || null,
              cloudinary_public_id: catImg?.public_id || null,
              is_active: true,
              sort_order: catData.sort_order,
            },
            { transaction }
          );
        }

        mixzoCategoryBySlug.set(catData.slug, category);

        const subcatImageKeys = {
          'veg-mains': 'MXZ-VEG-001',
          'veg-snacks-sides': 'MXZ-VEG-003',
          'chicken-meat-mains': 'MXZ-NVG-001',
          'non-veg-starters-wraps': 'MXZ-NVG-003',
          'egg-mains': 'MXZ-EGG-001',
          'egg-bites-rolls': 'MXZ-EGG-003',
        };

        for (const subData of catData.subcategories) {
          let subcategory = await MixzoSubcategory.findOne({
            where: {
              category_id: category.id,
              slug: subData.slug,
            },
            transaction,
          });

          if (!subcategory) {
            const subImg = getImagesForKey(subcatImageKeys[subData.slug])[0];
            subcategory = await MixzoSubcategory.create(
              {
                category_id: category.id,
                name: subData.name,
                slug: subData.slug,
                description: subData.description,
                image_url: subImg?.url || null,
                cloudinary_public_id: subImg?.public_id || null,
                is_active: true,
                sort_order: subData.sort_order,
              },
              { transaction }
            );
          }

          mixzoSubcategoryByKey.set(`${catData.slug}:${subData.slug}`, subcategory);
        }
      }

for (const prodData of MIXZO_PRODUCTS_DATA) {
        const category = mixzoCategoryBySlug.get(prodData.categorySlug);
        const subcategory = mixzoSubcategoryByKey.get(
          `${prodData.categorySlug}:${prodData.subcategorySlug}`
        );

        let mixzoProduct = await MixzoProduct.findOne({
          where: { [Op.or]: [{ sku: prodData.sku }, { slug: prodData.slug }] },
          transaction,
        });

        if (!mixzoProduct) {
          const salePrice = computeSalePrice(
            prodData.price,
            prodData.discount_type,
            prodData.discount_value
          );

          mixzoProduct = await MixzoProduct.create(
            {
              category_id: category.id,
              subcategory_id: subcategory.id,
              name: prodData.name,
              slug: prodData.slug,
              sku: prodData.sku,
              short_description: prodData.short_description,
              description: prodData.description,
              specifications: prodData.specifications,
              price: prodData.price,
              discount_type: prodData.discount_type,
              discount_value: prodData.discount_value,
              sale_price: salePrice,
              stock_quantity: prodData.stock_quantity,
              city: prodData.city,
              is_featured: prodData.is_featured,
              is_active: true,
              sort_order: prodData.sort_order,
            },
            { transaction }
          );
        }

        const existingImgCount = await MixzoProductImage.count({
          where: { product_id: mixzoProduct.id },
          transaction,
        });

        if (existingImgCount === 0) {
          const mixzoImages = getImagesForKey(prodData.sku);
          await MixzoProductImage.bulkCreate(
            mixzoImages.map((img, pos) => ({
              product_id: mixzoProduct.id,
              image_url: img.url,
              cloudinary_public_id: img.public_id,
              alt_text: prodData.name,
              is_primary: pos === 0,
              sort_order: pos,
            })),
            { transaction }
          );
        }

        if (warehouse) {
          const existingInv = await Inventory.findOne({
            where: {
              product_type: 'MIXZO_PRODUCT',
              mixzo_product_id: mixzoProduct.id,
              warehouse_id: warehouse.id,
            },
            transaction,
          });
          if (!existingInv) {
            await Inventory.create(
              {
                product_type: 'MIXZO_PRODUCT',
                mixzo_product_id: mixzoProduct.id,
                warehouse_id: warehouse.id,
                quantity_on_hand: prodData.stock_quantity,
                quantity_reserved: 0,
                quantity_damaged: 0,
                reorder_level: 10,
              },
              { transaction }
            );
          }
        }
      }
    });
  },

  async down() {
    const db = require('../models');
    const {
      sequelize,
      Inventory,
      Product,
      ProductImage,
      ProductBox,
      ProductBoxItem,
      MixzoCategory,
      MixzoSubcategory,
      MixzoProduct,
      MixzoProductImage,
    } = db;

    await sequelize.transaction(async (transaction) => {
      const mixzoSkus = MIXZO_PRODUCTS_DATA.map((p) => p.sku);
      const mixzoProducts = await MixzoProduct.findAll({
        where: { sku: { [Op.in]: mixzoSkus } },
        transaction,
      });
      const mixzoProductIds = mixzoProducts.map((p) => p.id);

      if (mixzoProductIds.length) {
        await Inventory.destroy({
          where: { product_type: 'MIXZO_PRODUCT', mixzo_product_id: { [Op.in]: mixzoProductIds } },
          transaction,
        });
        await MixzoProductImage.destroy({
          where: { product_id: { [Op.in]: mixzoProductIds } },
          transaction,
        });
        await MixzoProduct.destroy({
          where: { id: { [Op.in]: mixzoProductIds } },
          transaction,
        });
      }

      const mixzoCatSlugs = MIXZO_CATEGORIES_DATA.map((c) => c.slug);
      const mixzoCats = await MixzoCategory.findAll({
        where: { slug: { [Op.in]: mixzoCatSlugs } },
        transaction,
      });
      const mixzoCatIds = mixzoCats.map((c) => c.id);

      if (mixzoCatIds.length) {
        await MixzoSubcategory.destroy({
          where: { category_id: { [Op.in]: mixzoCatIds } },
          transaction,
        });
        await MixzoCategory.destroy({
          where: { id: { [Op.in]: mixzoCatIds } },
          transaction,
        });
      }

      const boxSkus = PRODUCT_BOXES_DATA.map((b) => b.sku);
      const boxes = await ProductBox.findAll({
        where: { sku: { [Op.in]: boxSkus } },
        transaction,
      });
      const boxIds = boxes.map((b) => b.id);

      if (boxIds.length) {
        await Inventory.destroy({
          where: { product_type: 'PRODUCT_BOX', product_box_id: { [Op.in]: boxIds } },
          transaction,
        });
        await ProductBoxItem.destroy({
          where: { product_box_id: { [Op.in]: boxIds } },
          transaction,
        });
        await ProductBox.destroy({
          where: { id: { [Op.in]: boxIds } },
          transaction,
        });
      }

      const prodSkus = PRODUCTS_DATA.map((p) => p.sku);
      const products = await Product.findAll({
        where: { sku: { [Op.in]: prodSkus } },
        transaction,
      });
      const productIds = products.map((p) => p.id);

      if (productIds.length) {
        await Inventory.destroy({
          where: { product_type: 'PRODUCT', product_id: { [Op.in]: productIds } },
          transaction,
        });
        await ProductImage.destroy({
          where: { product_id: { [Op.in]: productIds } },
          transaction,
        });
        await Product.destroy({
          where: { id: { [Op.in]: productIds } },
          transaction,
        });
      }
    });
  },
};
