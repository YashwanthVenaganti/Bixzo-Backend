'use strict';

const SIDEBAR_GROUPS = [
  {
    group: 'OVERVIEW',
    items: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: 'Dashboard',
        permission_code: 'SIDEBAR_DASHBOARD',
        related_permissions: ['DASHBOARD_VIEW'],
      },
    ],
  },
  {
    group: 'CATALOG',
    items: [
      {
        key: 'products',
        label: 'Products',
        path: '/products',
        icon: 'Inventory2',
        permission_code: 'SIDEBAR_PRODUCTS',
        related_permissions: [
          'products.view',
          'products.create',
          'products.update',
          'products.delete',
          'PRODUCT_VIEW',
          'PRODUCT_CREATE',
          'PRODUCT_UPDATE',
          'PRODUCT_DELETE',
          'PRODUCT_PUBLISH',
        ],
      },
      {
        key: 'categories',
        label: 'Categories',
        path: '/categories',
        icon: 'Category',
        permission_code: 'SIDEBAR_CATEGORIES',
        related_permissions: [
          'products.view',
          'products.create',
          'products.update',
          'products.delete',
          'PRODUCT_CATEGORY_VIEW',
          'PRODUCT_CATEGORY_CREATE',
          'PRODUCT_CATEGORY_UPDATE',
          'PRODUCT_CATEGORY_DELETE',
        ],
      },
      {
        key: 'product-boxes',
        label: 'Product Boxes',
        path: '/product-boxes',
        icon: 'Redeem',
        permission_code: 'SIDEBAR_PRODUCT_BOXES',
        related_permissions: [
          'admin.product_boxes.view',
          'admin.product_boxes.create',
          'admin.product_boxes.update',
          'admin.product_boxes.delete',
          'PRODUCT_BOX_VIEW',
          'PRODUCT_BOX_CREATE',
          'PRODUCT_BOX_UPDATE',
          'PRODUCT_BOX_DELETE',
          'PRODUCT_BOX_PUBLISH',
        ],
      },
      {
        key: 'product-box-categories',
        label: 'Product Box Categories',
        path: '/product-box-categories',
        icon: 'Category',
        permission_code: 'SIDEBAR_PRODUCT_BOX_CATEGORIES',
        related_permissions: [
          'admin.product_boxes.view',
          'admin.product_boxes.create',
          'admin.product_boxes.update',
          'admin.product_boxes.delete',
        ],
      },
      {
        key: 'mixzo',
        label: 'MIXZO',
        path: '/mixzo',
        icon: 'ShoppingBag',
        permission_code: 'SIDEBAR_MIXZO',
        related_permissions: [
          'admin.mixzo.products.create',
          'admin.mixzo.products.update',
          'admin.mixzo.products.delete',
          'admin.mixzo.templates.create',
          'admin.mixzo.templates.update',
          'admin.mixzo.templates.delete',
          'MIXZO_VIEW',
          'MIXZO_CREATE',
          'MIXZO_UPDATE',
          'MIXZO_DELETE',
        ],
      },
      {
        key: 'mixzo-categories',
        label: 'Mixzo Categories',
        path: '/mixzo/categories',
        icon: 'Category',
        permission_code: 'SIDEBAR_MIXZO_CATEGORIES',
        related_permissions: [
          'admin.mixzo.categories.create',
          'admin.mixzo.categories.update',
          'admin.mixzo.categories.delete',
          'admin.mixzo.subcategories.create',
          'admin.mixzo.subcategories.update',
          'admin.mixzo.subcategories.delete',
        ],
      },
    ],
  },
  {
    group: 'SALES',
    items: [
      {
        key: 'orders',
        label: 'Orders',
        path: '/orders',
        icon: 'ShoppingCart',
        permission_code: 'SIDEBAR_ORDERS',
        related_permissions: [
          'ORDER_VIEW',
          'ORDER_CREATE',
          'ORDER_UPDATE',
          'ORDER_CANCEL',
          'ORDER_STATUS_UPDATE',
          'ORDER_REFUND',
        ],
      },
      {
        key: 'customers',
        label: 'Customers',
        path: '/customers',
        icon: 'People',
        permission_code: 'SIDEBAR_CUSTOMERS',
        related_permissions: [
          'USER_VIEW',
          'CUSTOMER_REPORT_VIEW',
        ],
      },
      {
        key: 'payments',
        label: 'Payments',
        path: '/payments',
        icon: 'Assessment',
        permission_code: 'SIDEBAR_PAYMENTS',
        related_permissions: [
          'PAYMENT_VIEW',
          'PAYMENT_CREATE',
          'PAYMENT_UPDATE',
          'PAYMENT_MANAGE',
          'PAYMENT_REFUND',
        ],
      },
      {
        key: 'invoices',
        label: 'Invoices',
        path: '/invoices',
        icon: 'Web',
        permission_code: 'SIDEBAR_INVOICES',
        related_permissions: [
          'INVOICE_VIEW',
          'INVOICE_CREATE',
          'INVOICE_DOWNLOAD',
          'INVOICE_UPDATE',
          'INVOICE_DELETE',
        ],
      },
      {
        key: 'coupons',
        label: 'Coupons',
        path: '/coupons',
        icon: 'LocalOffer',
        permission_code: 'SIDEBAR_COUPONS',
        related_permissions: [
          'admin.coupons.view',
          'admin.coupons.create',
          'admin.coupons.update',
          'admin.coupons.delete',
          'COUPON_VIEW',
          'COUPON_CREATE',
          'COUPON_UPDATE',
          'COUPON_DELETE',
        ],
      },
    ],
  },
  {
    group: 'OPERATIONS',
    items: [
      {
        key: 'inventory',
        label: 'Inventory',
        path: '/inventory',
        icon: 'Warehouse',
        permission_code: 'SIDEBAR_INVENTORY',
        related_permissions: [
          'admin.inventory.view',
          'admin.inventory.warehouses.view',
          'admin.inventory.warehouses.create',
          'admin.inventory.warehouses.update',
          'admin.inventory.warehouses.delete',
          'admin.inventory.stock_in',
          'admin.inventory.stock_out',
          'admin.inventory.reserve',
          'admin.inventory.release',
          'admin.inventory.adjust',
          'admin.inventory.damage',
          'admin.inventory.transfer',
          'admin.inventory.movements.view',
          'INVENTORY_VIEW',
          'INVENTORY_UPDATE',
          'INVENTORY_ADJUST',
        ],
      },
      {
        key: 'deliveries',
        label: 'Deliveries',
        path: '/deliveries',
        icon: 'LocalShipping',
        permission_code: 'SIDEBAR_DELIVERIES',
        related_permissions: [
          'admin.deliveries.view',
          'admin.deliveries.create',
          'admin.deliveries.update',
          'admin.deliveries.delete',
          'DELIVERY_VIEW',
          'DELIVERY_CREATE',
          'DELIVERY_UPDATE',
          'DELIVERY_MANAGE',
          'DELIVERY_DELETE',
        ],
      },
    ],
  },
  {
    group: 'CONTENT & MARKETING',
    items: [
      {
        key: 'media',
        label: 'Media Library',
        path: '/media',
        icon: 'PermMedia',
        permission_code: 'SIDEBAR_MEDIA',
        related_permissions: [
          'admin.media.view',
          'admin.media.upload',
          'admin.media.update',
          'admin.media.delete',
          'MEDIA_VIEW',
          'MEDIA_UPLOAD',
          'MEDIA_UPDATE',
          'MEDIA_DELETE',
        ],
      },
      {
        key: 'enquiries',
        label: 'Enquiries',
        path: '/enquiries',
        icon: 'ContactMail',
        permission_code: 'SIDEBAR_ENQUIRIES',
        related_permissions: [
          'admin.enquiries.view',
          'admin.enquiries.update',
          'admin.enquiries.delete',
          'ENQUIRY_VIEW',
          'ENQUIRY_UPDATE',
          'ENQUIRY_DELETE',
        ],
      },
      {
        key: 'newsletter',
        label: 'Newsletter',
        path: '/newsletter',
        icon: 'Email',
        permission_code: 'SIDEBAR_NEWSLETTER',
        related_permissions: [
          'admin.newsletter.view',
          'admin.newsletter.update',
          'admin.newsletter.delete',
          'NEWSLETTER_VIEW',
          'NEWSLETTER_UPDATE',
          'NEWSLETTER_DELETE',
        ],
      },
      {
        key: 'cms',
        label: 'CMS Pages',
        path: '/cms',
        icon: 'Web',
        permission_code: 'SIDEBAR_CMS',
        related_permissions: [
          'cms.view',
          'cms.create',
          'cms.update',
          'cms.delete',
          'cms.publish',
          'CMS_PAGE_VIEW',
          'CMS_PAGE_CREATE',
          'CMS_PAGE_UPDATE',
          'CMS_PAGE_DELETE',
          'CMS_PAGE_PUBLISH',
        ],
      },
      {
        key: 'seo',
        label: 'SEO',
        path: '/seo',
        icon: 'Search',
        permission_code: 'SIDEBAR_SEO',
        related_permissions: [
          'admin.seo.view',
          'admin.seo.create',
          'admin.seo.update',
          'admin.seo.delete',
          'SEO_VIEW',
          'SEO_CREATE',
          'SEO_UPDATE',
          'SEO_DELETE',
        ],
      },
    ],
  },
  {
    group: 'ADMINISTRATION',
    items: [
      {
        key: 'reports',
        label: 'Reports',
        path: '/reports',
        icon: 'Assessment',
        permission_code: 'SIDEBAR_REPORTS',
        related_permissions: [
          'DASHBOARD_VIEW',
          'USER_VIEW',
          'REPORT_VIEW',
          'REPORT_EXPORT',
          'REPORT_ORDER_VIEW',
          'REPORT_PRODUCT_VIEW',
          'REPORT_INVENTORY_VIEW',
          'REPORT_CUSTOMER_VIEW',
          'REPORT_SALES_VIEW',
          'CUSTOMER_REPORT_VIEW',
          'SALES_REPORT_VIEW',
          'INVENTORY_REPORT_VIEW',
        ],
      },
      {
        key: 'settings',
        label: 'Settings',
        path: '/settings',
        icon: 'Settings',
        permission_code: 'SIDEBAR_SETTINGS',
        related_permissions: [
          'SETTINGS_VIEW',
          'SETTINGS_UPDATE',
          'admin.roles.view',
          'admin.roles.create',
          'admin.roles.update',
          'admin.roles.delete',
          'admin.permissions.view',
          'admin.permissions.delete',
          'admin.users.view',
          'admin.users.create',
          'admin.users.update',
          'admin.users.delete',
          'admin.users.assign_role',
          'admin.users.view_roles',
          'admin.users.remove_role',
          'admin.users.manage_permissions',
          'admin.activity_logs.view',
        ],
      },
    ],
  },
];

const SIDEBAR_ITEMS = SIDEBAR_GROUPS.flatMap((group) =>
  group.items.map((item) => ({
    ...item,
    group: group.group,
  }))
);

const SIDEBAR_BY_KEY = new Map(SIDEBAR_ITEMS.map((item) => [item.key, item]));
const SIDEBAR_BY_CODE = new Map(
  SIDEBAR_ITEMS.map((item) => [item.permission_code, item])
);
const VALID_SIDEBAR_KEYS = SIDEBAR_ITEMS.map((item) => item.key);

const expandEffectivePermissions = (permissionCodes = []) => {
  const expanded = new Set(permissionCodes);

  for (const code of permissionCodes) {
    const sidebarItem = SIDEBAR_BY_CODE.get(code);
    if (sidebarItem) {
      for (const rel of sidebarItem.related_permissions) {
        expanded.add(rel);
      }
    }
  }

  return Array.from(expanded);
};

const buildSidebarForPermissions = (
  permissionCodes = [],
  isFullAdmin = false
) => {
  const codeSet = new Set(permissionCodes);

  return SIDEBAR_GROUPS.map((group) => {
    const items = group.items
      .filter((item) => {
        if (isFullAdmin) return true;
        if (codeSet.has(item.permission_code)) return true;
        return item.related_permissions.some((rel) => codeSet.has(rel));
      })
      .map(({ key, label, path, icon, permission_code }) => ({
        key,
        label,
        path,
        icon,
        permission_code,
      }));

    return {
      group: group.group,
      items,
    };
  }).filter((group) => group.items.length > 0);
};

const resolveSidebarKeysToCodes = (sidebarKeys = []) => {
  const codes = [];
  const invalidKeys = [];

  for (const rawKey of sidebarKeys) {
    const key = String(rawKey).trim();
    const item = SIDEBAR_BY_KEY.get(key);
    if (!item) {
      invalidKeys.push(rawKey);
    } else {
      codes.push(item.permission_code);
    }
  }

  return { codes, invalidKeys };
};

module.exports = {
  SIDEBAR_GROUPS,
  SIDEBAR_ITEMS,
  VALID_SIDEBAR_KEYS,
  expandEffectivePermissions,
  buildSidebarForPermissions,
  resolveSidebarKeysToCodes,
};
