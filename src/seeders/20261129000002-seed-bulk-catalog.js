'use strict';

const { randomUUID } = require('crypto');
const { Op } = require('sequelize');

const CHUNK_SIZE = 500;

const CITIES = ['Bangalore', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Chennai', 'Delhi', 'Pune'];

const IMAGES_BY_GROUP = {
  veg: [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934241/bixzo/products/bxz-prd-veg-001-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934244/bixzo/products/bxz-prd-veg-001-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-001-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934246/bixzo/products/bxz-prd-veg-002-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934247/bixzo/products/bxz-prd-veg-002-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-002-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934249/bixzo/products/bxz-prd-veg-003-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934251/bixzo/products/bxz-prd-veg-003-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-003-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934253/bixzo/products/bxz-prd-veg-004-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934255/bixzo/products/bxz-prd-veg-004-2.jpg', public_id: 'bixzo/products/bxz-prd-veg-004-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934257/bixzo/products/bxz-prd-veg-005-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-005-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934260/bixzo/products/bxz-prd-veg-006-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-006-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934263/bixzo/products/bxz-prd-veg-007-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-007-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934267/bixzo/products/bxz-prd-veg-008-1.jpg', public_id: 'bixzo/products/bxz-prd-veg-008-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934324/bixzo/mixzo/products/mxz-veg-001-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934327/bixzo/mixzo/products/mxz-veg-002-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934331/bixzo/mixzo/products/mxz-veg-003-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934335/bixzo/mixzo/products/mxz-veg-004-1.jpg', public_id: 'bixzo/mixzo/products/mxz-veg-004-1' },
  ],
  'non-veg': [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934269/bixzo/products/bxz-prd-nvg-001-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934270/bixzo/products/bxz-prd-nvg-001-2.jpg', public_id: 'bixzo/products/bxz-prd-nvg-001-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934272/bixzo/products/bxz-prd-nvg-002-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934274/bixzo/products/bxz-prd-nvg-002-2.jpg', public_id: 'bixzo/products/bxz-prd-nvg-002-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934276/bixzo/products/bxz-prd-nvg-003-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934280/bixzo/products/bxz-prd-nvg-004-1.jpg', public_id: 'bixzo/products/bxz-prd-nvg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934340/bixzo/mixzo/products/mxz-nvg-001-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934344/bixzo/mixzo/products/mxz-nvg-002-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934351/bixzo/mixzo/products/mxz-nvg-003-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934355/bixzo/mixzo/products/mxz-nvg-004-1.jpg', public_id: 'bixzo/mixzo/products/mxz-nvg-004-1' },
  ],
  egg: [
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934358/bixzo/mixzo/products/mxz-egg-001-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-001-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934360/bixzo/mixzo/products/mxz-egg-001-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-001-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934363/bixzo/mixzo/products/mxz-egg-002-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-002-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934364/bixzo/mixzo/products/mxz-egg-002-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-002-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934365/bixzo/mixzo/products/mxz-egg-003-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-003-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934368/bixzo/mixzo/products/mxz-egg-003-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-003-2' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934370/bixzo/mixzo/products/mxz-egg-004-1.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-004-1' },
    { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934372/bixzo/mixzo/products/mxz-egg-004-2.jpg', public_id: 'bixzo/mixzo/products/mxz-egg-004-2' },
  ],
  boxes: {
    normal: [
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934286/product-boxes/bxz-box-nrm-001-1.jpg', public_id: 'product-boxes/bxz-box-nrm-001-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934288/product-boxes/bxz-box-nrm-001-2.jpg', public_id: 'product-boxes/bxz-box-nrm-001-2' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934290/product-boxes/bxz-box-nrm-002-1.jpg', public_id: 'product-boxes/bxz-box-nrm-002-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934292/product-boxes/bxz-box-nrm-002-2.jpg', public_id: 'product-boxes/bxz-box-nrm-002-2' },
    ],
    kids: [
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934294/product-boxes/bxz-box-kid-001-1.jpg', public_id: 'product-boxes/bxz-box-kid-001-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934296/product-boxes/bxz-box-kid-001-2.jpg', public_id: 'product-boxes/bxz-box-kid-001-2' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934299/product-boxes/bxz-box-kid-002-1.jpg', public_id: 'product-boxes/bxz-box-kid-002-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934302/product-boxes/bxz-box-kid-002-2.jpg', public_id: 'product-boxes/bxz-box-kid-002-2' },
    ],
    healthy: [
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934303/product-boxes/bxz-box-hlt-001-1.jpg', public_id: 'product-boxes/bxz-box-hlt-001-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934305/product-boxes/bxz-box-hlt-001-2.jpg', public_id: 'product-boxes/bxz-box-hlt-001-2' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934306/product-boxes/bxz-box-hlt-002-1.jpg', public_id: 'product-boxes/bxz-box-hlt-002-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934309/product-boxes/bxz-box-hlt-002-2.jpg', public_id: 'product-boxes/bxz-box-hlt-002-2' },
    ],
    premium: [
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934310/product-boxes/bxz-box-prm-001-1.jpg', public_id: 'product-boxes/bxz-box-prm-001-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934312/product-boxes/bxz-box-prm-001-2.jpg', public_id: 'product-boxes/bxz-box-prm-001-2' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934314/product-boxes/bxz-box-prm-002-1.jpg', public_id: 'product-boxes/bxz-box-prm-002-1' },
      { url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934316/product-boxes/bxz-box-prm-002-2.jpg', public_id: 'product-boxes/bxz-box-prm-002-2' },
    ],
  },
};

const VEG_DISHES = [
  'Paneer Butter Masala Bowl',
  'Kadai Paneer & Jeera Rice',
  'Dal Makhani & Butter Naan',
  'Millet & Quinoa Power Salad',
  'Crispy Punjabi Samosa Pack',
  'Roasted Makhana & Almond Mix',
  'Cheese & Sweet Corn Sandwich',
  'Fresh Fruit & Granola Cup',
  'Truffle Mushroom Risotto',
  'Hara Bhara Kebab Platter',
  'Palak Paneer Homestyle Bowl',
  'Peri-Peri Paneer Skewers',
  'Chole Kulche Express Bowl',
  'Rajma Chawal Comfort Bowl',
  'Vegetable Dum Biryani Cup',
  'Masala Chaas & Mint Cooler',
];

const NON_VEG_DISHES = [
  'Butter Chicken Signature Bowl',
  'Herb Grilled Chicken Protein Box',
  'Crispy Chicken Popcorn Bites',
  'Smoked Chicken & Herb Wrap',
  'Hyderabadi Chicken Biryani Cup',
  'Pepper Garlic Grilled Chicken',
  'Murgh Malai Tikka Platter',
  'Chicken Seekh Kathi Bites',
  'Tandoori Chicken Tikka Bowl',
  'Chicken Chettinad Rice Bowl',
];

const EGG_DISHES = [
  'Dhaba Egg Curry Rice Bowl',
  'Mumbai Egg Bhurji & Pav Box',
  'Double Egg Masala Kathi Roll',
  'Pepper Roasted Egg Bites',
  'Chettinad Egg Masala Bowl',
  'Herb Omelette & Toast Box',
  'Masala Boiled Egg Protein Pack',
  'Egg Mughlai Paratha Wrap',
];

const PREP_STYLES = [
  'Classic',
  'Homestyle',
  'Chef Special',
  'Express',
  'Light',
  'Spicy',
  'Signature',
  'Artisan',
  'Roasted',
  'Delight',
];

const PORTIONS = ['Mini', 'Regular', 'Large', 'Family', 'Solo', 'Combo', 'Select', 'Reserve'];

const BOX_TITLES = {
  normal: [
    'Everyday Value Meal Box',
    'Classic Office Lunch Box',
    'Homestyle Daily Combo Box',
    'Quick Tiffin Meal Box',
    'Comfort Thali Box',
  ],
  kids: [
    'Little Champ Tiffin Box',
    'Junior Party Snack Box',
    'Happy Cub Lunch Box',
    'School Break Treat Box',
    'Playdate Mini Bento Box',
  ],
  healthy: [
    'Lean Green Millet Box',
    'High-Protein Fitness Box',
    'Clean Eating Macro Box',
    'Low-Carb Power Bowl Box',
    'Active Wellness Meal Box',
  ],
  premium: [
    'Royal Gourmet Feast Box',
    'Chef Signature Reserve Box',
    'Executive Boardroom Box',
    'Celebration Luxury Hamper',
    'Artisan Tasting Meal Box',
  ],
};

const BOX_SUBCATEGORIES = {
  normal: ['Everyday Meals', 'Office Lunch', 'Value Combos', 'Daily Tiffins'],
  kids: ['School & Tiffin', 'Kids Party Combos', 'After-School Snacks', 'Junior Meals'],
  healthy: ['Clean Eating', 'Fitness & Protein', 'Low-Calorie Meals', 'Balanced Bowls'],
  premium: ['Gourmet Curations', 'Executive Dining', 'Festive Hampers', 'Chef Reserves'],
};

const MIXZO_TEMPLATES_DATA = [
  {
    name: 'Classic 3-Item Bento Box',
    slug: 'classic-3-item-bento-box',
    description: 'Build your everyday 3-item Mixzo bento with any combination of mains, sides, and bites.',
    base_price: 49,
    min_items: 3,
    max_items: 3,
    pricing_mode: 'BASE_PLUS_PRODUCTS',
    allow_extra_products: true,
    sort_order: 1,
    image: IMAGES_BY_GROUP.boxes.normal[0],
  },
  {
    name: 'Balanced 4-Item Meal Box',
    slug: 'balanced-4-item-meal-box',
    description: 'Mix and match 4 Mixzo dishes for a complete balanced lunch or dinner.',
    base_price: 59,
    min_items: 4,
    max_items: 4,
    pricing_mode: 'BASE_PLUS_PRODUCTS',
    allow_extra_products: true,
    sort_order: 2,
    image: IMAGES_BY_GROUP.boxes.healthy[0],
  },
  {
    name: 'Protein Power 5-Item Box',
    slug: 'protein-power-5-item-box',
    description: 'Curate 5 high-protein Veg, Egg, or Non-Veg Mixzo items with zero base fee.',
    base_price: 0,
    min_items: 5,
    max_items: 5,
    pricing_mode: 'PRODUCTS_ONLY',
    allow_extra_products: false,
    sort_order: 3,
    image: IMAGES_BY_GROUP.boxes.healthy[2],
  },
  {
    name: 'Family Feast 8-Item Box',
    slug: 'family-feast-8-item-box',
    description: 'Large sharing Mixzo box for 6 to 8 items ideal for teams, parties, and families.',
    base_price: 99,
    min_items: 6,
    max_items: 8,
    pricing_mode: 'BASE_PLUS_PRODUCTS',
    allow_extra_products: true,
    sort_order: 4,
    image: IMAGES_BY_GROUP.boxes.premium[0],
  },
];

const pad4 = (n) => String(n).padStart(4, '0');

async function bulkInsertInChunks(model, rows, transaction) {
  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);
    await model.bulkCreate(chunk, {
      transaction,
      logging: false,
    });
  }
}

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
      MixzoBoxTemplate,
      MixzoBoxTemplateProduct,
    } = db;

    const PRODUCT_COUNT = 1200;
    const BOX_COUNT = 1050;
    const MIXZO_PRODUCT_COUNT = 1200;

    await sequelize.transaction(async (transaction) => {
      const now = new Date();

      const alreadySeeded = await Product.count({
        where: { sku: { [Op.like]: 'BXZ-BLK-PRD-%' } },
        transaction,
      });

      if (alreadySeeded > 0) {
        console.log('Bulk catalog already seeded; skipping duplicate insert.');
        return;
      }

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

const prodCats = await ProductCategory.findAll({ transaction });
      const prodCatBySlug = new Map(prodCats.map((c) => [c.slug.toLowerCase(), c]));
      const vegProdCat = prodCatBySlug.get('veg');
      const nonVegProdCat = prodCatBySlug.get('non-veg');

      if (!vegProdCat || !nonVegProdCat) {
        throw new Error('Existing Product Categories "veg" and "non-veg" are required.');
      }

      const boxCats = await ProductBoxCategory.findAll({ transaction });
      const boxCatBySlug = new Map(boxCats.map((c) => [c.slug.toLowerCase(), c]));
      const boxCategorySlugs = ['normal', 'kids', 'healthy', 'premium'];
      for (const slug of boxCategorySlugs) {
        if (!boxCatBySlug.has(slug)) {
          throw new Error(`Existing Product Box Category "${slug}" is required.`);
        }
      }

      const mixzoCats = await MixzoCategory.findAll({
        include: [{ model: MixzoSubcategory, as: 'subcategories' }],
        transaction,
      });
      const mixzoCatBySlug = new Map(mixzoCats.map((c) => [c.slug.toLowerCase(), c]));
      for (const slug of ['veg', 'non-veg', 'egg']) {
        const cat = mixzoCatBySlug.get(slug);
        if (!cat || !cat.subcategories || cat.subcategories.length === 0) {
          throw new Error(`Existing Mixzo Category "${slug}" with subcategories is required.`);
        }
      }

const productRows = [];
      const productImageRows = [];
      const productInventoryRows = [];

      for (let i = 1; i <= PRODUCT_COUNT; i += 1) {
        const isVeg = i % 3 !== 0;
        const catSlug = isVeg ? 'veg' : 'non-veg';
        const category = isVeg ? vegProdCat : nonVegProdCat;
        const dishPool = isVeg ? VEG_DISHES : NON_VEG_DISHES;
        const dish = dishPool[i % dishPool.length];
        const prep = PREP_STYLES[Math.floor(i / dishPool.length) % PREP_STYLES.length];
        const portion = PORTIONS[Math.floor(i / (dishPool.length * PREP_STYLES.length)) % PORTIONS.length];

        const id = randomUUID();
        const code = pad4(i);
        const sku = `BXZ-BLK-PRD-${code}`;
        const name = `${prep} ${dish} - ${portion} #${code}`;
        const slug = `bxz-prd-${catSlug}-${code}`;
        const basePrice = 99 + ((i * 17) % 350);
        const salePrice = Number((basePrice * (i % 4 === 0 ? 0.85 : 0.9)).toFixed(2));
        const status = i % 20 === 0 ? 'DRAFT' : 'ACTIVE';

        productRows.push({
          id,
          category_id: category.id,
          name,
          slug,
          sku,
          short_description: `Freshly prepared ${prep.toLowerCase()} ${dish.toLowerCase()} (${portion.toLowerCase()} serving).`,
          description: `Crafted daily in Bixzo kitchens: ${name}, packed hygienically in food-grade meal containers.`,
          base_price: basePrice,
          sale_price: salePrice,
          tax_percentage: 5,
          product_type: i % 5 === 0 ? 'CUSTOMIZABLE' : 'READY_MADE',
          status,
          is_featured: i % 10 === 0,
          is_bestseller: i % 8 === 0,
          is_new_arrival: i % 12 === 0,
          weight: 180 + ((i * 25) % 270),
          weight_unit: dish.includes('Chaas') ? 'ML' : 'GRAM',
          minimum_order_quantity: 1,
          maximum_order_quantity: 25,
          meta_title: name,
          meta_description: `Order ${name} online from Bixzo.`,
          published_at: status === 'ACTIVE' ? now : null,
          created_by: adminUserId,
          updated_by: adminUserId,
          created_at: now,
          updated_at: now,
        });

        const imgPool = IMAGES_BY_GROUP[catSlug];
        const primaryImg = imgPool[i % imgPool.length];
        productImageRows.push({
          id: randomUUID(),
          product_id: id,
          image_url: primaryImg.url,
          public_id: primaryImg.public_id,
          alt_text: name,
          image_type: 'MAIN',
          display_order: 0,
          is_primary: true,
          is_active: true,
          created_at: now,
          updated_at: now,
        });

        if (i % 2 === 0) {
          const secondaryImg = imgPool[(i + 1) % imgPool.length];
          productImageRows.push({
            id: randomUUID(),
            product_id: id,
            image_url: secondaryImg.url,
            public_id: secondaryImg.public_id,
            alt_text: name,
            image_type: 'GALLERY',
            display_order: 1,
            is_primary: false,
            is_active: true,
            created_at: now,
            updated_at: now,
          });
        }

        if (warehouse) {
          productInventoryRows.push({
            id: randomUUID(),
            product_type: 'PRODUCT',
            product_id: id,
            warehouse_id: warehouse.id,
            quantity_on_hand: 25 + ((i * 11) % 200),
            quantity_reserved: 0,
            quantity_damaged: 0,
            reorder_level: 10,
            created_at: now,
            updated_at: now,
          });
        }
      }

      await bulkInsertInChunks(Product, productRows, transaction);
      await bulkInsertInChunks(ProductImage, productImageRows, transaction);
      if (productInventoryRows.length) {
        await bulkInsertInChunks(Inventory, productInventoryRows, transaction);
      }

const boxRows = [];
      const boxItemRows = [];
      const boxInventoryRows = [];

      for (let i = 1; i <= BOX_COUNT; i += 1) {
        const catSlug = boxCategorySlugs[(i - 1) % boxCategorySlugs.length];
        const boxCategory = boxCatBySlug.get(catSlug);
        const titlePool = BOX_TITLES[catSlug];
        const subcatPool = BOX_SUBCATEGORIES[catSlug];

        const title = titlePool[i % titlePool.length];
        const prep = PREP_STYLES[Math.floor(i / titlePool.length) % PREP_STYLES.length];
        const subcategory = subcatPool[i % subcatPool.length];
        const city = CITIES[i % CITIES.length];
        const code = pad4(i);
        const id = randomUUID();
        const sku = `BXZ-BLK-BOX-${code}`;
        const name = `${prep} ${title} #${code}`;
        const slug = `bxz-box-${catSlug}-${code}`;

        const basePrice =
          catSlug === 'premium'
            ? 549 + ((i * 23) % 400)
            : catSlug === 'healthy'
              ? 369 + ((i * 19) % 250)
              : catSlug === 'kids'
                ? 249 + ((i * 15) % 180)
                : 299 + ((i * 17) % 220);
        const compareAt = Number((basePrice * 1.2).toFixed(2));

        const imgPool = IMAGES_BY_GROUP.boxes[catSlug];
        const img1 = imgPool[i % imgPool.length];
        const img2 = imgPool[(i + 1) % imgPool.length];

        boxRows.push({
          id,
          name,
          slug,
          sku,
          short_description: `${name} curated under ${boxCategory.name} (${subcategory}) for ${city}.`,
          description: `Ready-to-serve ${boxCategory.name} curated box featuring fresh Bixzo dishes, packed for convenient delivery in ${city}.`,
          image_url: img1.url,
          cloudinary_public_id: img1.public_id,
          images: [img1, img2],
          category_id: boxCategory.id,
          subcategory,
          city,
          price: basePrice,
          compare_at_price: compareAt,
          status: i % 20 === 0 ? 'DRAFT' : 'PUBLISHED',
          is_featured: i % 7 === 0,
          sort_order: i,
          meta_title: name,
          meta_description: `Order ${name} in ${city}.`,
          created_by: adminUserId,
          updated_by: adminUserId,
          created_at: now,
          updated_at: now,
        });

const idx1 = (i * 3) % productRows.length;
        const idx2 = (idx1 + 17) % productRows.length;
        const idx3 = (idx1 + 53) % productRows.length;

        [idx1, idx2, idx3].forEach((pIdx, sortOrder) => {
          boxItemRows.push({
            id: randomUUID(),
            product_box_id: id,
            product_id: productRows[pIdx].id,
            quantity: sortOrder === 0 ? 1 : (i % 2) + 1,
            sort_order: sortOrder,
            created_at: now,
            updated_at: now,
          });
        });

        if (warehouse) {
          boxInventoryRows.push({
            id: randomUUID(),
            product_type: 'PRODUCT_BOX',
            product_box_id: id,
            warehouse_id: warehouse.id,
            quantity_on_hand: 20 + ((i * 9) % 150),
            quantity_reserved: 0,
            quantity_damaged: 0,
            reorder_level: 10,
            created_at: now,
            updated_at: now,
          });
        }
      }

      await bulkInsertInChunks(ProductBox, boxRows, transaction);
      await bulkInsertInChunks(ProductBoxItem, boxItemRows, transaction);
      if (boxInventoryRows.length) {
        await bulkInsertInChunks(Inventory, boxInventoryRows, transaction);
      }

const mixzoRows = [];
      const mixzoImageRows = [];
      const mixzoInventoryRows = [];
      const mixzoSlugs = ['veg', 'non-veg', 'egg'];

      for (let i = 1; i <= MIXZO_PRODUCT_COUNT; i += 1) {
        const catSlug = mixzoSlugs[(i - 1) % mixzoSlugs.length];
        const category = mixzoCatBySlug.get(catSlug);
        const subcat = category.subcategories[i % category.subcategories.length];

        const dishPool =
          catSlug === 'veg'
            ? VEG_DISHES
            : catSlug === 'non-veg'
              ? NON_VEG_DISHES
              : EGG_DISHES;
        const dish = dishPool[i % dishPool.length];
        const prep = PREP_STYLES[Math.floor(i / dishPool.length) % PREP_STYLES.length];
        const portion = PORTIONS[Math.floor(i / (dishPool.length * PREP_STYLES.length)) % PORTIONS.length];

        const id = randomUUID();
        const code = pad4(i);
        const sku = `MXZ-BLK-${code}`;
        const name = `Mixzo ${prep} ${dish} (${portion}) #${code}`;
        const slug = `mixzo-${catSlug}-${code}`;

        const price = 120 + ((i * 13) % 280);
        const discountType = i % 3 === 0 ? 'FIXED' : 'PERCENTAGE';
        const discountValue = discountType === 'FIXED' ? 15 + (i % 25) : 5 + ((i * 3) % 16);
        const rawSale =
          discountType === 'FIXED'
            ? price - discountValue
            : price - (price * discountValue) / 100;
        const salePrice = Number(Math.max(rawSale, 50).toFixed(2));
        const stockQuantity = 20 + ((i * 7) % 140);
        const city = CITIES[i % CITIES.length];

        mixzoRows.push({
          id,
          category_id: category.id,
          subcategory_id: subcat.id,
          name,
          slug,
          sku,
          short_description: `${name} — fresh ${category.name} item ready for custom Mixzo boxes.`,
          description: `Crafted for Mixzo build-your-own boxes: ${name} available in ${city}.`,
          specifications: {
            dietary: category.name,
            weight: `${180 + ((i * 20) % 220)}g`,
            calories: `${220 + ((i * 19) % 360)} kcal`,
            spice_level: i % 3 === 0 ? 'Mild' : i % 3 === 1 ? 'Medium' : 'Medium-Hot',
          },
          price,
          discount_type: discountType,
          discount_value: discountValue,
          sale_price: salePrice,
          stock_quantity: stockQuantity,
          city,
          is_featured: i % 8 === 0,
          is_active: true,
          sort_order: i + 100,
          views_count: (i * 17) % 500,
          sold_count: (i * 5) % 120,
          created_at: now,
          updated_at: now,
        });

        const imgPool = IMAGES_BY_GROUP[catSlug];
        const img1 = imgPool[i % imgPool.length];
        mixzoImageRows.push({
          id: randomUUID(),
          product_id: id,
          image_url: img1.url,
          cloudinary_public_id: `seed/bulk/mixzo/${sku.toLowerCase()}-1`,
          alt_text: name,
          is_primary: true,
          sort_order: 0,
          created_at: now,
          updated_at: now,
        });

        if (i % 2 === 0) {
          const img2 = imgPool[(i + 1) % imgPool.length];
          mixzoImageRows.push({
            id: randomUUID(),
            product_id: id,
            image_url: img2.url,
            cloudinary_public_id: `seed/bulk/mixzo/${sku.toLowerCase()}-2`,
            alt_text: name,
            is_primary: false,
            sort_order: 1,
            created_at: now,
            updated_at: now,
          });
        }

        if (warehouse) {
          mixzoInventoryRows.push({
            id: randomUUID(),
            product_type: 'MIXZO_PRODUCT',
            mixzo_product_id: id,
            warehouse_id: warehouse.id,
            quantity_on_hand: stockQuantity,
            quantity_reserved: 0,
            quantity_damaged: 0,
            reorder_level: 10,
            created_at: now,
            updated_at: now,
          });
        }
      }

      await bulkInsertInChunks(MixzoProduct, mixzoRows, transaction);
      await bulkInsertInChunks(MixzoProductImage, mixzoImageRows, transaction);
      if (mixzoInventoryRows.length) {
        await bulkInsertInChunks(Inventory, mixzoInventoryRows, transaction);
      }

const templateRows = [];
      const templateProductRows = [];

      for (const tplData of MIXZO_TEMPLATES_DATA) {
        let tpl = await MixzoBoxTemplate.findOne({
          where: { slug: tplData.slug },
          transaction,
        });

        if (!tpl) {
          const tplId = randomUUID();
          templateRows.push({
            id: tplId,
            name: tplData.name,
            slug: tplData.slug,
            description: tplData.description,
            image_url: tplData.image.url,
            cloudinary_public_id: tplData.image.public_id,
            base_price: tplData.base_price,
            min_items: tplData.min_items,
            max_items: tplData.max_items,
            pricing_mode: tplData.pricing_mode,
            allow_extra_products: tplData.allow_extra_products,
            is_active: true,
            sort_order: tplData.sort_order,
            created_at: now,
            updated_at: now,
          });

for (let j = 0; j < 30; j += 1) {
            const mp = mixzoRows[(j * 13 + tplData.sort_order) % mixzoRows.length];
            templateProductRows.push({
              id: randomUUID(),
              template_id: tplId,
              product_id: mp.id,
              min_quantity: 0,
              max_quantity: 5,
              is_required: false,
              created_at: now,
              updated_at: now,
            });
          }
        }
      }

      if (templateRows.length) {
        await bulkInsertInChunks(MixzoBoxTemplate, templateRows, transaction);
        await bulkInsertInChunks(MixzoBoxTemplateProduct, templateProductRows, transaction);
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
      MixzoProduct,
      MixzoProductImage,
      MixzoBoxTemplate,
      MixzoBoxTemplateProduct,
    } = db;

    await sequelize.transaction(async (transaction) => {
      const tplSlugs = MIXZO_TEMPLATES_DATA.map((t) => t.slug);
      const tpls = await MixzoBoxTemplate.findAll({
        where: { slug: { [Op.in]: tplSlugs } },
        attributes: ['id'],
        transaction,
      });
      const tplIds = tpls.map((t) => t.id);
      if (tplIds.length) {
        await MixzoBoxTemplateProduct.destroy({
          where: { template_id: { [Op.in]: tplIds } },
          transaction,
        });
        await MixzoBoxTemplate.destroy({
          where: { id: { [Op.in]: tplIds } },
          transaction,
        });
      }

      const mixzoProds = await MixzoProduct.findAll({
        where: { sku: { [Op.like]: 'MXZ-BLK-%' } },
        attributes: ['id'],
        transaction,
      });
      const mixzoIds = mixzoProds.map((p) => p.id);
      if (mixzoIds.length) {
        await Inventory.destroy({
          where: { product_type: 'MIXZO_PRODUCT', mixzo_product_id: { [Op.in]: mixzoIds } },
          transaction,
        });
        await MixzoProductImage.destroy({
          where: { product_id: { [Op.in]: mixzoIds } },
          transaction,
        });
        await MixzoProduct.destroy({
          where: { id: { [Op.in]: mixzoIds } },
          transaction,
        });
      }

      const boxes = await ProductBox.findAll({
        where: { sku: { [Op.like]: 'BXZ-BLK-BOX-%' } },
        attributes: ['id'],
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

      const products = await Product.findAll({
        where: { sku: { [Op.like]: 'BXZ-BLK-PRD-%' } },
        attributes: ['id'],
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
