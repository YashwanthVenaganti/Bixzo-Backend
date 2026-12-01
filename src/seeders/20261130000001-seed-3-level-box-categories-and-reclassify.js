'use strict';

const { randomUUID } = require('crypto');
const slugify = require('slugify');
const { Op } = require('sequelize');

const toSlug = (value) =>
  slugify(String(value || ''), {
    lower: true,
    strict: true,
    trim: true,
  });

const DIET_SUBCATEGORIES = [
  { name: 'VEG', slugKey: 'veg', description: '100% Vegetarian boxes', display_order: 1 },
  { name: 'NON VEG', slugKey: 'non-veg', description: 'Non-Vegetarian boxes', display_order: 2 },
  { name: 'EGG', slugKey: 'egg', description: 'Egg-based boxes', display_order: 3 },
];

const SUB_SUBCATEGORIES_BY_ROOT = {
  normal: ['Everyday Meals', 'Office Lunch', 'Value Combos', 'Daily Tiffins'],
  kids: ['School & Tiffin', 'Kids Party Combos', 'After-School Snacks', 'Junior Meals', 'Gift Hampers', 'Kids'],
  healthy: ['Clean Eating', 'Fitness & Protein', 'Low-Calorie Meals', 'Balanced Bowls'],
  premium: ['Gourmet Curations', 'Executive Dining', 'Festive Hampers', 'Chef Reserves'],
  'curated-boxes': ['Gift Hampers', 'Festive Hampers', 'Everyday Meals'],
};

const EGG_PRODUCTS_DATA = [
  {
    name: 'Dhaba Egg Curry Rice Bowl',
    slug: 'dhaba-egg-curry-rice-bowl',
    sku: 'BXZ-PRD-EGG-001',
    short_description: '2 masala-seared boiled eggs simmered in dhaba onion-tomato gravy with rice.',
    description: 'Homestyle spiced egg curry paired with fragrant steamed basmati rice.',
    base_price: 209,
    sale_price: 179,
    weight: 330,
    image: {
      url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934358/bixzo/mixzo/products/mxz-egg-001-1.jpg',
      public_id: 'bixzo/products/bxz-prd-egg-001-1',
    },
  },
  {
    name: 'Mumbai Egg Bhurji & Pav Pack',
    slug: 'mumbai-egg-bhurji-pav-pack',
    sku: 'BXZ-PRD-EGG-002',
    short_description: 'Fluffy spiced scrambled eggs cooked with butter, onions, and toasted pav.',
    description: 'Street-style Mumbai egg bhurji served alongside soft buttered pav buns.',
    base_price: 179,
    sale_price: 149,
    weight: 260,
    image: {
      url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934363/bixzo/mixzo/products/mxz-egg-002-1.jpg',
      public_id: 'bixzo/products/bxz-prd-egg-002-1',
    },
  },
  {
    name: 'Double Egg Masala Kathi Roll',
    slug: 'double-egg-masala-kathi-roll',
    sku: 'BXZ-PRD-EGG-003',
    short_description: 'Flaky paratha wrapped with double-egg omelette, pickled onions, and mint chutney.',
    description: 'Hearty grab-and-go double egg kathi roll layered with tangy chaat spice.',
    base_price: 189,
    sale_price: 159,
    weight: 240,
    image: {
      url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934365/bixzo/mixzo/products/mxz-egg-003-1.jpg',
      public_id: 'bixzo/products/bxz-prd-egg-003-1',
    },
  },
  {
    name: 'Pepper Roasted Egg Bites',
    slug: 'pepper-roasted-egg-bites',
    sku: 'BXZ-PRD-EGG-004',
    short_description: '4 pan-tossed boiled egg halves glazed in cracked black pepper and curry leaves.',
    description: 'High-protein South Indian style pepper egg roast bites.',
    base_price: 159,
    sale_price: 135,
    weight: 180,
    image: {
      url: 'https://res.cloudinary.com/ftppkqgm/image/upload/v1795934370/bixzo/mixzo/products/mxz-egg-004-1.jpg',
      public_id: 'bixzo/products/bxz-prd-egg-004-1',
    },
  },
];

async function upsertBoxCategory(ProductBoxCategory, { parentId, name, slug, description, displayOrder, adminUserId }, transaction) {
  let category = await ProductBoxCategory.findOne({
    where: {
      [Op.or]: [
        { slug },
        {
          parent_id: parentId || null,
          name: { [Op.iLike]: name },
        },
      ],
    },
    transaction,
  });

  if (!category) {
    category = await ProductBoxCategory.create(
      {
        parent_id: parentId || null,
        name,
        slug,
        description: description || `${name} category`,
        display_order: displayOrder ?? 0,
        is_active: true,
        created_by: adminUserId,
        updated_by: adminUserId,
      },
      { transaction }
    );
  }

  return category;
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
    } = db;

    await sequelize.transaction(async (transaction) => {
      const now = new Date();

      const adminUser = await User.findOne({
        where: { account_type: ['SUPER_ADMIN', 'ADMIN'] },
        order: [['created_at', 'ASC']],
        transaction,
      });
      const adminUserId = adminUser ? adminUser.id : null;

const prodCats = await ProductCategory.findAll({ transaction });
      const prodCatBySlug = new Map(prodCats.map((c) => [c.slug.toLowerCase(), c]));
      const eggProdCat = prodCatBySlug.get('egg');

      if (eggProdCat) {
        const existingEggCount = await Product.count({
          where: { category_id: eggProdCat.id },
          transaction,
        });

        if (existingEggCount === 0) {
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

          for (const item of EGG_PRODUCTS_DATA) {
            let product = await Product.findOne({
              where: { [Op.or]: [{ sku: item.sku }, { slug: item.slug }] },
              transaction,
            });

            if (!product) {
              product = await Product.create(
                {
                  category_id: eggProdCat.id,
                  name: item.name,
                  slug: item.slug,
                  sku: item.sku,
                  short_description: item.short_description,
                  description: item.description,
                  base_price: item.base_price,
                  sale_price: item.sale_price,
                  tax_percentage: 5,
                  product_type: 'READY_MADE',
                  status: 'ACTIVE',
                  is_featured: false,
                  is_bestseller: false,
                  is_new_arrival: true,
                  weight: item.weight,
                  weight_unit: 'GRAM',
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

              await ProductImage.create(
                {
                  product_id: product.id,
                  image_url: item.image.url,
                  public_id: item.image.public_id,
                  alt_text: item.name,
                  image_type: 'MAIN',
                  display_order: 0,
                  is_primary: true,
                  is_active: true,
                },
                { transaction }
              );

              if (warehouse) {
                await Inventory.create(
                  {
                    product_type: 'PRODUCT',
                    product_id: product.id,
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
        }
      }

const rootCategories = await ProductBoxCategory.findAll({
        where: { parent_id: null },
        order: [['display_order', 'ASC'], ['name', 'ASC']],
        transaction,
      });

      const rootById = new Map(rootCategories.map((r) => [r.id, r]));
      const level2Map = new Map();
      const level3Map = new Map();
      const level3ListByLevel2 = new Map();

      for (const root of rootCategories) {
        const subSubNames =
          SUB_SUBCATEGORIES_BY_ROOT[root.slug] ||
          ['Everyday Meals', 'Office Lunch', 'Gift Hampers'];

        for (const diet of DIET_SUBCATEGORIES) {
          const level2Slug = `${root.slug}-${diet.slugKey}`;
          const level2 = await upsertBoxCategory(
            ProductBoxCategory,
            {
              parentId: root.id,
              name: diet.name,
              slug: level2Slug,
              description: `${root.name} - ${diet.description}`,
              displayOrder: diet.display_order,
              adminUserId,
            },
            transaction
          );

          level2Map.set(`${root.id}:${diet.slugKey}`, level2);
          const list = [];

          for (let idx = 0; idx < subSubNames.length; idx += 1) {
            const subSubName = subSubNames[idx];
            const subSubSlug = `${level2.slug}-${toSlug(subSubName)}`;
            const level3 = await upsertBoxCategory(
              ProductBoxCategory,
              {
                parentId: level2.id,
                name: subSubName,
                slug: subSubSlug,
                description: `${root.name} ${diet.name} - ${subSubName}`,
                displayOrder: idx + 1,
                adminUserId,
              },
              transaction
            );

            level3Map.set(`${level2.id}:${subSubName.toLowerCase()}`, level3);
            list.push(level3);
          }

          level3ListByLevel2.set(level2.id, list);
        }
      }

const allProducts = await Product.findAll({
        include: [{ model: ProductCategory, as: 'category', attributes: ['slug'] }],
        attributes: ['id', 'sku', 'category_id'],
        order: [['created_at', 'ASC']],
        transaction,
      });

      const productsByDiet = {
        veg: [],
        'non-veg': [],
        egg: [],
      };
      const productDietById = new Map();

      for (const p of allProducts) {
        const dietSlug = p.category?.slug?.toLowerCase();
        if (dietSlug && productsByDiet[dietSlug]) {
          productsByDiet[dietSlug].push(p.id);
          productDietById.set(p.id, dietSlug);
        }
      }

const allBoxes = await ProductBox.findAll({
        include: [
          {
            model: ProductBoxItem,
            as: 'items',
            attributes: ['id', 'product_id', 'sort_order'],
          },
        ],
        order: [['sort_order', 'ASC'], ['created_at', 'ASC']],
        transaction,
      });

      const bulkBoxIdsToReplaceItems = [];
      const newBulkBoxItems = [];
      const bulkIndexByRoot = new Map();

      for (const box of allBoxes) {
        const root = rootById.get(box.category_id);
        if (!root) continue;

        const isBulkBox = String(box.sku || '').startsWith('BXZ-BLK-BOX-');

        if (!isBulkBox) {

          let dietKey = 'veg';
          const itemDiets = (box.items || []).map((i) =>
            productDietById.get(i.product_id)
          );

          if (itemDiets.includes('non-veg')) {
            dietKey = 'non-veg';
          } else if (itemDiets.includes('egg')) {
            dietKey = 'egg';
          }

          const level2 = level2Map.get(`${root.id}:${dietKey}`);
          const label = (box.subcategory || '').trim();
          let level3 = label
            ? level3Map.get(`${level2.id}:${label.toLowerCase()}`)
            : null;

          if (!level3 && label) {

            const existingList = level3ListByLevel2.get(level2.id) || [];
            level3 = await upsertBoxCategory(
              ProductBoxCategory,
              {
                parentId: level2.id,
                name: label,
                slug: `${level2.slug}-${toSlug(label)}`,
                description: `${root.name} ${level2.name} - ${label}`,
                displayOrder: existingList.length + 1,
                adminUserId,
              },
              transaction
            );
            level3Map.set(`${level2.id}:${label.toLowerCase()}`, level3);
            existingList.push(level3);
            level3ListByLevel2.set(level2.id, existingList);
          }

          if (!level3) {
            const list = level3ListByLevel2.get(level2.id) || [];
            level3 = list[0] || null;
          }

          await box.update(
            {
              subcategory_id: level2.id,
              sub_subcategory_id: level3 ? level3.id : null,
              subcategory: level3 ? level3.name : box.subcategory,
            },
            { transaction }
          );
        } else {

          const rootIdx = bulkIndexByRoot.get(root.id) || 0;
          bulkIndexByRoot.set(root.id, rootIdx + 1);

          const dietOrder = ['veg', 'non-veg', 'egg'];
          const dietKey = dietOrder[rootIdx % dietOrder.length];
          const level2 = level2Map.get(`${root.id}:${dietKey}`);

          const rootSubSubNames =
            SUB_SUBCATEGORIES_BY_ROOT[root.slug] || ['Everyday Meals', 'Office Lunch'];

          const cleanSubSubNames = rootSubSubNames.filter((n) => n !== 'Kids');
          const chosenName =
            cleanSubSubNames[Math.floor(rootIdx / dietOrder.length) % cleanSubSubNames.length];
          const level3 = level3Map.get(`${level2.id}:${chosenName.toLowerCase()}`);

          await sequelize.query(
            `UPDATE product_boxes
             SET subcategory_id = :subcategoryId,
                 sub_subcategory_id = :subSubcategoryId,
                 subcategory = :subcategoryName
             WHERE id = :boxId`,
            {
              replacements: {
                subcategoryId: level2.id,
                subSubcategoryId: level3 ? level3.id : null,
                subcategoryName: level3 ? level3.name : box.subcategory,
                boxId: box.id,
              },
              transaction,
              logging: false,
            }
          );

const pool =
            productsByDiet[dietKey].length >= 3
              ? productsByDiet[dietKey]
              : productsByDiet.veg;

          if (pool.length > 0) {
            bulkBoxIdsToReplaceItems.push(box.id);
            const p1 = pool[rootIdx % pool.length];
            const p2 = pool[(rootIdx + 1) % pool.length];
            const p3 =
              dietKey === 'veg'
                ? pool[(rootIdx + 2) % pool.length]
                : productsByDiet.veg[rootIdx % productsByDiet.veg.length] ||
                  pool[(rootIdx + 2) % pool.length];

            const uniqueProducts = Array.from(new Set([p1, p2, p3]));
            uniqueProducts.forEach((productId, sortOrder) => {
              newBulkBoxItems.push({
                id: randomUUID(),
                product_box_id: box.id,
                product_id: productId,
                quantity: sortOrder === 0 ? 1 : (rootIdx % 2) + 1,
                sort_order: sortOrder,
                created_at: now,
                updated_at: now,
              });
            });
          }
        }
      }

      if (bulkBoxIdsToReplaceItems.length > 0) {
        const CHUNK = 500;
        for (let i = 0; i < bulkBoxIdsToReplaceItems.length; i += CHUNK) {
          await ProductBoxItem.destroy({
            where: {
              product_box_id: {
                [Op.in]: bulkBoxIdsToReplaceItems.slice(i, i + CHUNK),
              },
            },
            transaction,
            logging: false,
          });
        }

        for (let i = 0; i < newBulkBoxItems.length; i += CHUNK) {
          await ProductBoxItem.bulkCreate(
            newBulkBoxItems.slice(i, i + CHUNK),
            { transaction, logging: false }
          );
        }
      }
    });
  },

  async down() {

    const db = require('../models');
    await db.sequelize.query(
      'UPDATE product_boxes SET subcategory_id = NULL, sub_subcategory_id = NULL'
    );
  },
};
