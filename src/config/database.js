
const { Sequelize } = require('sequelize');
const pg = require('pg');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    dialectModule: pg,
    pool: {
      max: Number(process.env.DB_POOL_MAX) || 20,
      min: Number(process.env.DB_POOL_MIN) || 2,
      acquire: 30000,
      idle: 10000,
    },
    logging:
      process.env.DB_LOGGING === 'true'
        ? console.log
        : false,
  }
);

const connectDB = async () => {
  await sequelize.authenticate();
  console.log('PostgreSQL connected successfully');

  try {
    await sequelize.query(`
      ALTER TYPE "enum_users_account_type"
      ADD VALUE IF NOT EXISTS 'SUPER_ADMIN';
    `);
    await sequelize.query(`
      ALTER TYPE "enum_users_account_type"
      ADD VALUE IF NOT EXISTS 'STAFF';
    `);
  } catch (error) {
  }

  try {
    await sequelize.query(`
      ALTER TABLE mixzo_products
      ADD COLUMN IF NOT EXISTS city VARCHAR(100) NULL;

      CREATE INDEX IF NOT EXISTS mixzo_products_city_idx
      ON mixzo_products (city);
    `);
  } catch (error) {
  }

  try {
    await sequelize.query(`
      ALTER TABLE mixzo_custom_boxes
      ALTER COLUMN user_id DROP NOT NULL;

      ALTER TABLE mixzo_custom_boxes
      ALTER COLUMN template_id DROP NOT NULL;

      ALTER TABLE mixzo_custom_boxes
      ADD COLUMN IF NOT EXISTS guest_token UUID NULL;

      CREATE INDEX IF NOT EXISTS mixzo_custom_boxes_guest_token_idx
      ON mixzo_custom_boxes (guest_token);
    `);
  } catch (error) {
  }

  try {
    await sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_type
          WHERE typname = 'enum_guest_carts_status'
        ) THEN
          CREATE TYPE "enum_guest_carts_status"
          AS ENUM ('ACTIVE', 'CONVERTED', 'ABANDONED');
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_type
          WHERE typname = 'enum_guest_cart_items_item_type'
        ) THEN
          CREATE TYPE "enum_guest_cart_items_item_type"
          AS ENUM (
            'BIXZO_PRODUCT',
            'PRODUCT_BOX',
            'MIXZO_PRODUCT',
            'MIXZO_CUSTOM_BOX'
          );
        END IF;
      END$$;

      CREATE TABLE IF NOT EXISTS guest_carts (
        id UUID PRIMARY KEY,
        guest_token UUID NOT NULL UNIQUE,
        status "enum_guest_carts_status" NOT NULL DEFAULT 'ACTIVE',
        converted_user_id UUID NULL
          REFERENCES users(id)
          ON UPDATE CASCADE
          ON DELETE SET NULL,
        expires_at TIMESTAMPTZ NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS guest_carts_status_idx
      ON guest_carts (status);

      CREATE TABLE IF NOT EXISTS guest_cart_items (
        id UUID PRIMARY KEY,
        guest_cart_id UUID NOT NULL
          REFERENCES guest_carts(id)
          ON UPDATE CASCADE
          ON DELETE CASCADE,
        item_type "enum_guest_cart_items_item_type" NOT NULL,
        reference_id UUID NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        unit_price NUMERIC(12, 2) NOT NULL,
        line_total NUMERIC(12, 2) NOT NULL,
        item_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS guest_cart_items_guest_cart_id_idx
      ON guest_cart_items (guest_cart_id);

      CREATE INDEX IF NOT EXISTS guest_cart_items_type_ref_idx
      ON guest_cart_items (item_type, reference_id);
    `);
  } catch (error) {
  }

  try {
    await sequelize.query(`
      ALTER TABLE carts
      ADD COLUMN IF NOT EXISTS checkout_details
      JSONB NOT NULL DEFAULT '{}'::jsonb;

      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS delivery_date DATE NULL;

      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS delivery_time_slot VARCHAR(100) NULL;

      ALTER TABLE product_boxes
      ADD COLUMN IF NOT EXISTS sub_subcategory VARCHAR(150) NULL;

      CREATE INDEX IF NOT EXISTS product_boxes_sub_subcategory_idx
      ON product_boxes (sub_subcategory);
    `);
  } catch (error) {
  }

  try {
    await sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_type
          WHERE typname = 'enum_newsletter_templates_status'
        ) THEN
          CREATE TYPE "enum_newsletter_templates_status"
          AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');
        END IF;
      END$$;

      CREATE TABLE IF NOT EXISTS newsletter_templates (
        id UUID PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        html_content TEXT NOT NULL,
        text_content TEXT NULL,
        status "enum_newsletter_templates_status"
          NOT NULL DEFAULT 'ACTIVE',
        created_by UUID NULL,
        last_sent_at TIMESTAMPTZ NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS page_section_images (
        id UUID PRIMARY KEY,
        section_id UUID NOT NULL
          REFERENCES page_sections(id) ON DELETE CASCADE,
        media_id UUID NULL,
        image_url VARCHAR(1000) NOT NULL,
        public_id VARCHAR(255) NULL,
        title VARCHAR(200) NULL,
        alt_text VARCHAR(255) NULL,
        caption VARCHAR(500) NULL,
        link_url VARCHAR(500) NULL,
        display_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_by UUID NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS user_permissions (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        permission_id UUID NOT NULL
          REFERENCES permissions(id) ON DELETE CASCADE,
        assigned_by UUID NULL,
        assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (user_id, permission_id)
      );

      CREATE TABLE IF NOT EXISTS testimonials (
        id UUID PRIMARY KEY,
        testimonial TEXT NOT NULL,
        customer_name VARCHAR(150) NOT NULL,
        organization VARCHAR(200) NULL,
        display_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS testimonials_display_order_idx
      ON testimonials (display_order);

      CREATE INDEX IF NOT EXISTS testimonials_is_active_idx
      ON testimonials (is_active);

      CREATE TABLE IF NOT EXISTS social_media (
        id UUID PRIMARY KEY,
        image_url VARCHAR(1000) NOT NULL,
        public_id VARCHAR(255) NULL,
        href VARCHAR(1000) NOT NULL,
        display_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS social_media_display_order_idx
      ON social_media (display_order);

      CREATE INDEX IF NOT EXISTS social_media_is_active_idx
      ON social_media (is_active);
    `);
  } catch (error) {
  }

  try {
    await sequelize.query(`
      DROP INDEX IF EXISTS
      "customized_product_box_items_customized_product_box_id_product_";

      DROP INDEX IF EXISTS
      "customized_product_box_items_product_id";
    `);
  } catch (error) {
  }

  try {
    const { randomUUID } = require('crypto');
    const { SIDEBAR_ITEMS } = require('./sidebar-permissions');
    const now = new Date();

    const defaultRoles = [
      {
        id: randomUUID(),
        name: 'Super Admin',
        code: 'SUPER_ADMIN',
        description: 'Full access to all BIXZO administrative features.',
      },
      {
        id: randomUUID(),
        name: 'Admin',
        code: 'ADMIN',
        description: 'Full administrative access to all features.',
      },
      {
        id: randomUUID(),
        name: 'Customer',
        code: 'CUSTOMER',
        description: 'Default storefront customer role.',
      },
    ];

    const roleValues = defaultRoles
      .map(
        (_, i) =>
          `(:id${i}, :name${i}, :code${i}, :desc${i}, true, true, :now, :now)`
      )
      .join(', ');

    const roleReplacements = { now };

    defaultRoles.forEach((role, i) => {
      roleReplacements[`id${i}`] = role.id;
      roleReplacements[`name${i}`] = role.name;
      roleReplacements[`code${i}`] = role.code;
      roleReplacements[`desc${i}`] = role.description;
    });

    await sequelize.query(
      `
      INSERT INTO roles (
        id,
        name,
        code,
        description,
        is_system,
        is_active,
        created_at,
        updated_at
      )
      VALUES ${roleValues}
      ON CONFLICT (code) DO NOTHING
      `,
      { replacements: roleReplacements }
    );

    if (SIDEBAR_ITEMS.length > 0) {
      const permValues = SIDEBAR_ITEMS
        .map(
          (_, i) =>
            `(:id${i}, :name${i}, :code${i}, 'SIDEBAR', :desc${i}, true, :now, :now)`
        )
        .join(', ');

      const permReplacements = { now };

      SIDEBAR_ITEMS.forEach((item, i) => {
        permReplacements[`id${i}`] = randomUUID();
        permReplacements[`name${i}`] = `Sidebar: ${item.label}`;
        permReplacements[`code${i}`] = item.permission_code;
        permReplacements[`desc${i}`] =
          `Access to ${item.label} (${item.path}) sidebar menu`;
      });

      await sequelize.query(
        `
        INSERT INTO permissions (
          id,
          name,
          code,
          module,
          description,
          is_active,
          created_at,
          updated_at
        )
        VALUES ${permValues}
        ON CONFLICT (code) DO NOTHING
        `,
        { replacements: permReplacements }
      );
    }

    await sequelize.query(
      `
      INSERT INTO role_permissions (
        id,
        role_id,
        permission_id,
        assigned_at,
        created_at,
        updated_at
      )
      SELECT
        md5(r.id::text || ':' || p.id::text)::uuid,
        r.id,
        p.id,
        :now,
        :now,
        :now
      FROM roles r
      CROSS JOIN permissions p
      WHERE r.code IN ('SUPER_ADMIN', 'ADMIN')
        AND p.is_active = true
      ON CONFLICT (role_id, permission_id) DO NOTHING
      `,
      { replacements: { now } }
    );
  } catch (error) {
  }
};

module.exports = {
  sequelize,
  connectDB,
};
