'use strict';

const { randomUUID } = require('crypto');

const permissionDefinitions = [

  ['DASHBOARD_VIEW', 'View Dashboard', 'DASHBOARD'],

['USER_VIEW', 'View Users', 'USERS'],
  ['USER_CREATE', 'Create Users', 'USERS'],
  ['USER_UPDATE', 'Update Users', 'USERS'],
  ['USER_DELETE', 'Delete Users', 'USERS'],
  ['USER_MANAGE', 'Manage Users', 'USERS'],

['PRODUCT_VIEW', 'View Products', 'PRODUCTS'],
  ['PRODUCT_CREATE', 'Create Products', 'PRODUCTS'],
  ['PRODUCT_UPDATE', 'Update Products', 'PRODUCTS'],
  ['PRODUCT_DELETE', 'Delete Products', 'PRODUCTS'],
  ['PRODUCT_PUBLISH', 'Publish Products', 'PRODUCTS'],

['PRODUCT_CATEGORY_VIEW', 'View Product Categories', 'PRODUCT_CATEGORIES'],
  ['PRODUCT_CATEGORY_CREATE', 'Create Product Categories', 'PRODUCT_CATEGORIES'],
  ['PRODUCT_CATEGORY_UPDATE', 'Update Product Categories', 'PRODUCT_CATEGORIES'],
  ['PRODUCT_CATEGORY_DELETE', 'Delete Product Categories', 'PRODUCT_CATEGORIES'],

['PRODUCT_BOX_VIEW', 'View Product Boxes', 'PRODUCT_BOXES'],
  ['PRODUCT_BOX_CREATE', 'Create Product Boxes', 'PRODUCT_BOXES'],
  ['PRODUCT_BOX_UPDATE', 'Update Product Boxes', 'PRODUCT_BOXES'],
  ['PRODUCT_BOX_DELETE', 'Delete Product Boxes', 'PRODUCT_BOXES'],
  ['PRODUCT_BOX_PUBLISH', 'Publish Product Boxes', 'PRODUCT_BOXES'],

['MIXZO_VIEW', 'View MIXZO Configurations', 'MIXZO'],
  ['MIXZO_CREATE', 'Create MIXZO Configurations', 'MIXZO'],
  ['MIXZO_UPDATE', 'Update MIXZO Configurations', 'MIXZO'],
  ['MIXZO_DELETE', 'Delete MIXZO Configurations', 'MIXZO'],

['INVENTORY_VIEW', 'View Inventory', 'INVENTORY'],
  ['INVENTORY_UPDATE', 'Update Inventory', 'INVENTORY'],
  ['INVENTORY_ADJUST', 'Adjust Inventory', 'INVENTORY'],
  ['INVENTORY_WAREHOUSE_VIEW', 'View Warehouses', 'INVENTORY'],
  ['INVENTORY_WAREHOUSE_CREATE', 'Create Warehouses', 'INVENTORY'],
  ['INVENTORY_WAREHOUSE_UPDATE', 'Update Warehouses', 'INVENTORY'],
  ['INVENTORY_WAREHOUSE_DELETE', 'Delete Warehouses', 'INVENTORY'],
  ['INVENTORY_STOCK_IN', 'Stock In', 'INVENTORY'],
  ['INVENTORY_STOCK_OUT', 'Stock Out', 'INVENTORY'],
  ['INVENTORY_STOCK_RESERVE', 'Reserve Stock', 'INVENTORY'],
  ['INVENTORY_STOCK_RELEASE', 'Release Reserved Stock', 'INVENTORY'],
  ['INVENTORY_STOCK_ADJUST', 'Adjust Stock', 'INVENTORY'],
  ['INVENTORY_STOCK_DAMAGE', 'Record Damaged Stock', 'INVENTORY'],
  ['INVENTORY_STOCK_TRANSFER', 'Transfer Stock', 'INVENTORY'],
  ['INVENTORY_MOVEMENT_VIEW', 'View Stock Movements', 'INVENTORY'],

['ORDER_VIEW', 'View Orders', 'ORDERS'],
  ['ORDER_CREATE', 'Create Orders', 'ORDERS'],
  ['ORDER_UPDATE', 'Update Orders', 'ORDERS'],
  ['ORDER_CANCEL', 'Cancel Orders', 'ORDERS'],
  ['ORDER_STATUS_UPDATE', 'Update Order Status', 'ORDERS'],
  ['ORDER_REFUND', 'Process Order Refunds', 'ORDERS'],
  ['CART_VIEW', 'View Carts', 'ORDERS'],
  ['CART_MANAGE', 'Manage Carts', 'ORDERS'],

['PAYMENT_VIEW', 'View Payments', 'PAYMENTS'],
  ['PAYMENT_CREATE', 'Create Payments', 'PAYMENTS'],
  ['PAYMENT_UPDATE', 'Update Payments', 'PAYMENTS'],
  ['PAYMENT_MANAGE', 'Manage Payments', 'PAYMENTS'],
  ['PAYMENT_REFUND', 'Process Payment Refunds', 'PAYMENTS'],

['INVOICE_VIEW', 'View Invoices', 'INVOICES'],
  ['INVOICE_CREATE', 'Create Invoices', 'INVOICES'],
  ['INVOICE_DOWNLOAD', 'Download Invoices', 'INVOICES'],
  ['INVOICE_UPDATE', 'Update Invoices', 'INVOICES'],
  ['INVOICE_DELETE', 'Delete Invoices', 'INVOICES'],

['DELIVERY_VIEW', 'View Deliveries', 'DELIVERY'],
  ['DELIVERY_CREATE', 'Create Deliveries', 'DELIVERY'],
  ['DELIVERY_UPDATE', 'Update Deliveries', 'DELIVERY'],
  ['DELIVERY_MANAGE', 'Manage Deliveries', 'DELIVERY'],
  ['DELIVERY_DELETE', 'Delete Deliveries', 'DELIVERY'],

['CMS_PAGE_VIEW', 'View CMS Pages', 'CMS'],
  ['CMS_PAGE_CREATE', 'Create CMS Pages', 'CMS'],
  ['CMS_PAGE_UPDATE', 'Update CMS Pages', 'CMS'],
  ['CMS_PAGE_DELETE', 'Delete CMS Pages', 'CMS'],
  ['CMS_PAGE_PUBLISH', 'Publish CMS Pages', 'CMS'],

['MEDIA_VIEW', 'View Media', 'MEDIA'],
  ['MEDIA_UPLOAD', 'Upload Media', 'MEDIA'],
  ['MEDIA_UPDATE', 'Update Media', 'MEDIA'],
  ['MEDIA_DELETE', 'Delete Media', 'MEDIA'],
  ['MEDIA_MANAGE', 'Manage Media', 'MEDIA'],

['SEO_VIEW', 'View SEO Settings', 'SEO'],
  ['SEO_CREATE', 'Create SEO Settings', 'SEO'],
  ['SEO_UPDATE', 'Update SEO Settings', 'SEO'],
  ['SEO_DELETE', 'Delete SEO Settings', 'SEO'],
  ['SEO_MANAGE', 'Manage SEO Settings', 'SEO'],

['COUPON_VIEW', 'View Coupons', 'COUPONS'],
  ['COUPON_CREATE', 'Create Coupons', 'COUPONS'],
  ['COUPON_UPDATE', 'Update Coupons', 'COUPONS'],
  ['COUPON_DELETE', 'Delete Coupons', 'COUPONS'],

['ENQUIRY_VIEW', 'View Contact Enquiries', 'COMMUNICATION'],
  ['ENQUIRY_UPDATE', 'Update Contact Enquiries', 'COMMUNICATION'],
  ['ENQUIRY_DELETE', 'Delete Contact Enquiries', 'COMMUNICATION'],

['NEWSLETTER_VIEW', 'View Newsletter Subscribers', 'COMMUNICATION'],
  ['NEWSLETTER_UPDATE', 'Update Newsletter Subscribers', 'COMMUNICATION'],
  ['NEWSLETTER_DELETE', 'Delete Newsletter Subscribers', 'COMMUNICATION'],

['REPORT_VIEW', 'View Reports', 'REPORTS'],
  ['REPORT_EXPORT', 'Export Reports', 'REPORTS'],
  ['REPORT_ORDER_VIEW', 'View Order Reports', 'REPORTS'],
  ['REPORT_PRODUCT_VIEW', 'View Product Reports', 'REPORTS'],
  ['REPORT_INVENTORY_VIEW', 'View Inventory Reports', 'REPORTS'],
  ['REPORT_CUSTOMER_VIEW', 'View Customer Reports', 'REPORTS'],
  ['REPORT_SALES_VIEW', 'View Sales Reports', 'REPORTS'],

['ADMIN_VIEW', 'View Administrators', 'ADMIN'],
  ['ADMIN_CREATE', 'Create Administrators', 'ADMIN'],
  ['ADMIN_UPDATE', 'Update Administrators', 'ADMIN'],
  ['ADMIN_DELETE', 'Delete Administrators', 'ADMIN'],
  ['ROLE_VIEW', 'View Roles', 'ADMIN'],
  ['ROLE_CREATE', 'Create Roles', 'ADMIN'],
  ['ROLE_UPDATE', 'Update Roles', 'ADMIN'],
  ['ROLE_DELETE', 'Delete Roles', 'ADMIN'],
  ['PERMISSION_MANAGE', 'Manage Permissions', 'ADMIN'],

['SETTINGS_VIEW', 'View Settings', 'SETTINGS'],
  ['SETTINGS_UPDATE', 'Update Settings', 'SETTINGS'],

['CUSTOMER_REPORT_VIEW', 'View Customer Reports', 'REPORTS'],
  ['CUSTOMER_REPORT_EXPORT', 'Export Customer Reports', 'REPORTS'],

['SALES_REPORT_VIEW', 'View Sales Reports', 'REPORTS'],
  ['INVENTORY_REPORT_VIEW', 'View Inventory Reports', 'REPORTS'],

['SIDEBAR_DASHBOARD', 'Sidebar: Dashboard', 'SIDEBAR'],
  ['SIDEBAR_PRODUCTS', 'Sidebar: Products', 'SIDEBAR'],
  ['SIDEBAR_CATEGORIES', 'Sidebar: Categories', 'SIDEBAR'],
  ['SIDEBAR_PRODUCT_BOXES', 'Sidebar: Product Boxes', 'SIDEBAR'],
  ['SIDEBAR_PRODUCT_BOX_CATEGORIES', 'Sidebar: Product Box Categories', 'SIDEBAR'],
  ['SIDEBAR_MIXZO', 'Sidebar: MIXZO', 'SIDEBAR'],
  ['SIDEBAR_MIXZO_CATEGORIES', 'Sidebar: Mixzo Categories', 'SIDEBAR'],
  ['SIDEBAR_ORDERS', 'Sidebar: Orders', 'SIDEBAR'],
  ['SIDEBAR_CUSTOMERS', 'Sidebar: Customers', 'SIDEBAR'],
  ['SIDEBAR_PAYMENTS', 'Sidebar: Payments', 'SIDEBAR'],
  ['SIDEBAR_INVOICES', 'Sidebar: Invoices', 'SIDEBAR'],
  ['SIDEBAR_COUPONS', 'Sidebar: Coupons', 'SIDEBAR'],
  ['SIDEBAR_INVENTORY', 'Sidebar: Inventory', 'SIDEBAR'],
  ['SIDEBAR_DELIVERIES', 'Sidebar: Deliveries', 'SIDEBAR'],
  ['SIDEBAR_MEDIA', 'Sidebar: Media Library', 'SIDEBAR'],
  ['SIDEBAR_ENQUIRIES', 'Sidebar: Enquiries', 'SIDEBAR'],
  ['SIDEBAR_NEWSLETTER', 'Sidebar: Newsletter', 'SIDEBAR'],
  ['SIDEBAR_CMS', 'Sidebar: CMS Pages', 'SIDEBAR'],
  ['SIDEBAR_SEO', 'Sidebar: SEO', 'SIDEBAR'],
  ['SIDEBAR_REPORTS', 'Sidebar: Reports', 'SIDEBAR'],
  ['SIDEBAR_SETTINGS', 'Sidebar: Settings', 'SIDEBAR'],
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const existingPermissions = await queryInterface.sequelize.query(
      'SELECT code FROM permissions',
      {
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    const existingCodes = new Set(
      existingPermissions.map((permission) => permission.code)
    );

    const newPermissions = permissionDefinitions
      .filter(([code]) => !existingCodes.has(code))
      .map(([code, name, module]) => ({
        id: randomUUID(),
        name,
        code,
        module,
        description: `Permission to ${name.toLowerCase()}.`,
        is_active: true,
        created_at: now,
        updated_at: now,
      }));

    if (newPermissions.length > 0) {
      await queryInterface.bulkInsert('permissions', newPermissions);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('permissions', {
      code: permissionDefinitions.map(([code]) => code),
    });
  },
};
