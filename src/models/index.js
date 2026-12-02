const { sequelize, connectDB } = require('../config/database');
const { Sequelize, DataTypes } = require('sequelize');

const User = require('./auth/User')(sequelize, DataTypes);
const UserVerification = require('./auth/UserVerification')(sequelize, DataTypes);
const RefreshToken = require('./auth/RefreshToken')(sequelize, DataTypes);
const PasswordResetToken = require('./auth/PasswordResetToken')(sequelize, DataTypes);
const UserAddress = require('./auth/UserAddress')(sequelize, DataTypes);
const UserSession = require('./auth/UserSession')(sequelize, DataTypes);

const Role = require('./admin/Role')(sequelize, DataTypes);
const Permission = require('./admin/Permission')(sequelize, DataTypes);
const UserRole = require('./admin/UserRole')(sequelize, DataTypes);
const RolePermission = require('./admin/RolePermission')(sequelize, DataTypes);
const UserPermission = require('./admin/UserPermission')(sequelize, DataTypes);
const AdminActivityLog = require('./admin/AdminActivityLog')(sequelize, DataTypes);

const Page = require('./cms/Page')(sequelize, DataTypes);
const PageSection = require('./cms/PageSection')(sequelize, DataTypes);
const PageSectionImage = require('./cms/PageSectionImage')(sequelize, DataTypes);
const NavigationMenu = require('./cms/NavigationMenu')(sequelize, DataTypes);
const NavigationItem = require('./cms/NavigationItem')(sequelize, DataTypes);
const SiteSetting = require('./cms/SiteSetting')(sequelize, DataTypes);

const Testimonial = require('./testimonial/Testimonial')(sequelize, DataTypes);

const SocialMedia = require('./social-media/SocialMedia')(sequelize, DataTypes);

const ProductCategory = require('./products/ProductCategory')(sequelize, DataTypes);
const Product = require('./products/Product')(sequelize, DataTypes);
const ProductVariant = require('./products/ProductVariant')(sequelize, DataTypes);
const ProductImage = require('./products/ProductImage')(sequelize, DataTypes);
const ProductAttribute = require('./products/ProductAttribute')(sequelize, DataTypes);
const ProductAttributeValue = require('./products/ProductAttributeValue')(sequelize, DataTypes);
const ProductBoxCategory = require(
    './products/product-box-category.model'
)(sequelize, DataTypes);

const ContactEnquiry = require('./communication/ContactEnquiry')(
    sequelize,
    DataTypes
);

const NewsletterSubscriber = require(
    './communication/NewsletterSubscriber'
)(sequelize, DataTypes);

const NewsletterTemplate = require(
    './communication/NewsletterTemplate'
)(sequelize, DataTypes);

const Delivery = require('./delivery/Delivery')(
    sequelize,
    DataTypes
);

const Warehouse = require('./inventory/Warehouse')(
    sequelize,
    DataTypes
);

const Inventory = require('./inventory/Inventory')(
    sequelize,
    DataTypes
);

const StockMovement = require('./inventory/StockMovement')(
    sequelize,
    DataTypes
);

const Media = require('./media/Media')(
    sequelize,
    DataTypes
);

const MixzoCategory = require('./mixzo/MixzoCategory')(sequelize, DataTypes);
const MixzoSubcategory = require('./mixzo/MixzoSubcategory')(sequelize, DataTypes);
const MixzoProduct = require('./mixzo/MixzoProduct')(sequelize, DataTypes);
const MixzoProductImage = require('./mixzo/MixzoProductImage')(sequelize, DataTypes);
const MixzoBoxTemplate = require('./mixzo/MixzoBoxTemplate')(sequelize, DataTypes);
const MixzoBoxTemplateProduct = require('./mixzo/MixzoBoxTemplateProduct')(sequelize, DataTypes);
const MixzoCustomBox = require('./mixzo/MixzoCustomBox')(sequelize, DataTypes);
const MixzoCustomBoxItem = require('./mixzo/MixzoCustomBoxItem')(sequelize, DataTypes);

const Cart = require('./orders/Cart')(sequelize, DataTypes);
const CartItem = require('./orders/CartItem')(sequelize, DataTypes);
const GuestCart = require('./orders/GuestCart')(sequelize, DataTypes);
const GuestCartItem = require('./orders/GuestCartItem')(sequelize, DataTypes);
const Order = require('./orders/Order')(sequelize, DataTypes);
const OrderItem = require('./orders/OrderItem')(sequelize, DataTypes);
const Invoice = require('./orders/Invoice')(sequelize, DataTypes);
const Payment = require('./orders/Payment')(sequelize, DataTypes);

const ProductBox = require('./products/ProductBox')(
    sequelize,
    DataTypes
);

const ProductBoxItem = require('./products/ProductBoxItem')(
    sequelize,
    DataTypes
);

const CustomizedProductBox = require('./products/CustomizedProductBox')(
    sequelize,
    DataTypes
);

const CustomizedProductBoxItem = require('./products/CustomizedProductBoxItem')(
    sequelize,
    DataTypes
);

const SeoMetadata = require('./seo/SeoMetadata')(
    sequelize,
    DataTypes
);

const Coupon = require('./orders/Coupon')(sequelize, DataTypes);
const CouponUsage = require('./orders/CouponUsage')(sequelize, DataTypes);

const db = {
    sequelize,
    connectDB,
    Sequelize,
    DataTypes,

User,
    UserVerification,
    RefreshToken,
    PasswordResetToken,
    UserAddress,
    UserSession,

Role,
    Permission,
    UserRole,
    RolePermission,
    UserPermission,
    AdminActivityLog,

Page,
    PageSection,
    PageSectionImage,
    NavigationMenu,
    NavigationItem,
    SiteSetting,

ProductCategory,
    Product,
    ProductVariant,
    ProductImage,
    ProductAttribute,
    ProductAttributeValue,
    ProductBoxCategory,

    ContactEnquiry,
    NewsletterSubscriber,
    NewsletterTemplate,

    Delivery,

    Warehouse,
    Inventory,
    StockMovement,

    Media,

    MixzoCategory,
    MixzoSubcategory,
    MixzoProduct,
    MixzoProductImage,
    MixzoBoxTemplate,
    MixzoBoxTemplateProduct,
    MixzoCustomBox,
    MixzoCustomBoxItem,

    Cart,
    CartItem,
    GuestCart,
    GuestCartItem,
    Order,
    OrderItem,
    Invoice,

    Payment,

    ProductBox,
    ProductBoxItem,
    CustomizedProductBox,
    CustomizedProductBoxItem,

    SeoMetadata,

    Coupon,
    CouponUsage,

    Testimonial,
    SocialMedia,

};

User.hasMany(UserVerification, {
    foreignKey: 'user_id',
    as: 'verifications',
    onDelete: 'CASCADE',
});

UserVerification.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

User.hasMany(RefreshToken, {
    foreignKey: 'user_id',
    as: 'refreshTokens',
    onDelete: 'CASCADE',
});

RefreshToken.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

User.hasMany(PasswordResetToken, {
    foreignKey: 'user_id',
    as: 'passwordResetTokens',
    onDelete: 'CASCADE',
});

PasswordResetToken.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

User.hasMany(UserAddress, {
    foreignKey: 'user_id',
    as: 'addresses',
    onDelete: 'CASCADE',
});

UserAddress.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

User.hasMany(UserSession, {
    foreignKey: 'user_id',
    as: 'sessions',
    onDelete: 'CASCADE',
});

UserSession.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

UserSession.hasMany(RefreshToken, {
    foreignKey: 'session_id',
    as: 'refreshTokens',
    onDelete: 'SET NULL',
});

RefreshToken.belongsTo(UserSession, {
    foreignKey: 'session_id',
    as: 'session',
});

RefreshToken.belongsTo(RefreshToken, {
    foreignKey: 'replaced_by_token_id',
    as: 'replacedBy',
});

RefreshToken.hasOne(RefreshToken, {
    foreignKey: 'replaced_by_token_id',
    as: 'previousToken',
});

User.hasMany(UserRole, {
    foreignKey: 'user_id',
    as: 'userRoles',
    onDelete: 'CASCADE',
});

UserRole.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

Role.hasMany(UserRole, {
    foreignKey: 'role_id',
    as: 'userRoles',
    onDelete: 'CASCADE',
});

UserRole.belongsTo(Role, {
    foreignKey: 'role_id',
    as: 'role',
});

UserRole.belongsTo(User, {
    foreignKey: 'assigned_by',
    as: 'assignedBy',
});

Role.hasMany(RolePermission, {
    foreignKey: 'role_id',
    as: 'rolePermissions',
    onDelete: 'CASCADE',
});

RolePermission.belongsTo(Role, {
    foreignKey: 'role_id',
    as: 'role',
});

Permission.hasMany(RolePermission, {
    foreignKey: 'permission_id',
    as: 'rolePermissions',
    onDelete: 'CASCADE',
});

RolePermission.belongsTo(Permission, {
    foreignKey: 'permission_id',
    as: 'permission',
});

RolePermission.belongsTo(User, {
    foreignKey: 'assigned_by',
    as: 'assignedBy',
});

User.hasMany(UserPermission, {
    foreignKey: 'user_id',
    as: 'userPermissions',
    onDelete: 'CASCADE',
});

UserPermission.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

Permission.hasMany(UserPermission, {
    foreignKey: 'permission_id',
    as: 'userPermissions',
    onDelete: 'CASCADE',
});

UserPermission.belongsTo(Permission, {
    foreignKey: 'permission_id',
    as: 'permission',
});

UserPermission.belongsTo(User, {
    foreignKey: 'assigned_by',
    as: 'assignedBy',
});

User.hasMany(AdminActivityLog, {
    foreignKey: 'admin_user_id',
    as: 'adminActivityLogs',
});

AdminActivityLog.belongsTo(User, {
    foreignKey: 'admin_user_id',
    as: 'admin',
});

Page.hasMany(PageSection, {
    foreignKey: 'page_id',
    as: 'sections',
    onDelete: 'CASCADE',
});

PageSection.belongsTo(Page, {
    foreignKey: 'page_id',
    as: 'page',
});

PageSection.hasMany(PageSectionImage, {
    foreignKey: 'section_id',
    as: 'images',
    onDelete: 'CASCADE',
});

PageSectionImage.belongsTo(PageSection, {
    foreignKey: 'section_id',
    as: 'section',
});

NavigationMenu.hasMany(NavigationItem, {
    foreignKey: 'menu_id',
    as: 'items',
    onDelete: 'CASCADE',
});

NavigationItem.belongsTo(NavigationMenu, {
    foreignKey: 'menu_id',
    as: 'menu',
});

NavigationItem.hasMany(NavigationItem, {
    foreignKey: 'parent_id',
    as: 'children',
});

NavigationItem.belongsTo(NavigationItem, {
    foreignKey: 'parent_id',
    as: 'parent',
});

ProductCategory.hasMany(ProductCategory, {
    foreignKey: 'parent_id',
    as: 'children',
});

ProductCategory.belongsTo(ProductCategory, {
    foreignKey: 'parent_id',
    as: 'parent',
});

ProductCategory.hasMany(Product, {
    foreignKey: 'category_id',
    as: 'products',
});

Product.belongsTo(ProductCategory, {
    foreignKey: 'category_id',
    as: 'category',
});

Product.hasMany(ProductVariant, {
    foreignKey: 'product_id',
    as: 'variants',
    onDelete: 'CASCADE',
});

ProductVariant.belongsTo(Product, {
    foreignKey: 'product_id',
    as: 'product',
});

Product.hasMany(ProductImage, {
    foreignKey: 'product_id',
    as: 'images',
    onDelete: 'CASCADE',
});

ProductImage.belongsTo(Product, {
    foreignKey: 'product_id',
    as: 'product',
});

ProductVariant.hasMany(ProductImage, {
    foreignKey: 'variant_id',
    as: 'images',
});

ProductImage.belongsTo(ProductVariant, {
    foreignKey: 'variant_id',
    as: 'variant',
});

ProductAttribute.hasMany(ProductAttributeValue, {
    foreignKey: 'attribute_id',
    as: 'values',
    onDelete: 'CASCADE',
});

ProductAttributeValue.belongsTo(ProductAttribute, {
    foreignKey: 'attribute_id',
    as: 'attribute',
});

Warehouse.hasMany(Inventory, {
    foreignKey: 'warehouse_id',
    as: 'inventories',
});

Inventory.belongsTo(Warehouse, {
    foreignKey: 'warehouse_id',
    as: 'warehouse',
});

Inventory.hasMany(StockMovement, {
    foreignKey: 'inventory_id',
    as: 'movements',
    onDelete: 'CASCADE',
});

StockMovement.belongsTo(Inventory, {
    foreignKey: 'inventory_id',
    as: 'inventory',
});

StockMovement.belongsTo(Warehouse, {
    foreignKey: 'source_warehouse_id',
    as: 'sourceWarehouse',
});

StockMovement.belongsTo(Warehouse, {
    foreignKey: 'destination_warehouse_id',
    as: 'destinationWarehouse',
});

Product.hasMany(Inventory, {
    foreignKey: 'product_id',
    as: 'inventories',
    onDelete: 'CASCADE',
});

Inventory.belongsTo(Product, {
    foreignKey: 'product_id',
    as: 'product',
});

ProductBox.hasMany(Inventory, {
    foreignKey: 'product_box_id',
    as: 'inventories',
    onDelete: 'CASCADE',
});

Inventory.belongsTo(ProductBox, {
    foreignKey: 'product_box_id',
    as: 'productBox',
});

MixzoProduct.hasMany(Inventory, {
    foreignKey: 'mixzo_product_id',
    as: 'inventories',
    onDelete: 'CASCADE',
});

Inventory.belongsTo(MixzoProduct, {
    foreignKey: 'mixzo_product_id',
    as: 'mixzoProduct',
});

ProductVariant.hasMany(Inventory, {
    foreignKey: 'product_variant_id',
    as: 'inventories',
    onDelete: 'SET NULL',
});

Inventory.belongsTo(ProductVariant, {
    foreignKey: 'product_variant_id',
    as: 'productVariant',
});

MixzoCategory.hasMany(MixzoSubcategory, {
    foreignKey: 'category_id',
    as: 'subcategories',
});

MixzoSubcategory.belongsTo(MixzoCategory, {
    foreignKey: 'category_id',
    as: 'category',
});

MixzoCategory.hasMany(MixzoProduct, {
    foreignKey: 'category_id',
    as: 'products',
});

MixzoProduct.belongsTo(MixzoCategory, {
    foreignKey: 'category_id',
    as: 'category',
});

MixzoSubcategory.hasMany(MixzoProduct, {
    foreignKey: 'subcategory_id',
    as: 'products',
});

MixzoProduct.belongsTo(MixzoSubcategory, {
    foreignKey: 'subcategory_id',
    as: 'subcategory',
});

MixzoProduct.hasMany(MixzoProductImage, {
    foreignKey: 'product_id',
    as: 'images',
    onDelete: 'CASCADE',
});

MixzoProductImage.belongsTo(MixzoProduct, {
    foreignKey: 'product_id',
    as: 'product',
});

MixzoBoxTemplate.belongsToMany(MixzoProduct, {
    through: MixzoBoxTemplateProduct,
    foreignKey: 'template_id',
    otherKey: 'product_id',
    as: 'allowedProducts',
});

MixzoProduct.belongsToMany(MixzoBoxTemplate, {
    through: MixzoBoxTemplateProduct,
    foreignKey: 'product_id',
    otherKey: 'template_id',
    as: 'allowedTemplates',
});

MixzoBoxTemplate.hasMany(MixzoBoxTemplateProduct, {
    foreignKey: 'template_id',
    as: 'templateProducts',
    onDelete: 'CASCADE',
});

MixzoBoxTemplateProduct.belongsTo(MixzoBoxTemplate, {
    foreignKey: 'template_id',
    as: 'template',
});

MixzoBoxTemplateProduct.belongsTo(MixzoProduct, {
    foreignKey: 'product_id',
    as: 'product',
});

MixzoBoxTemplate.hasMany(MixzoCustomBox, {
    foreignKey: 'template_id',
    as: 'customBoxes',
});

MixzoCustomBox.belongsTo(MixzoBoxTemplate, {
    foreignKey: 'template_id',
    as: 'template',
});

MixzoCustomBox.hasMany(MixzoCustomBoxItem, {
    foreignKey: 'custom_box_id',
    as: 'items',
    onDelete: 'CASCADE',
});

MixzoCustomBoxItem.belongsTo(MixzoCustomBox, {
    foreignKey: 'custom_box_id',
    as: 'customBox',
});

MixzoCustomBoxItem.belongsTo(MixzoProduct, {
    foreignKey: 'product_id',
    as: 'product',
});

Cart.hasMany(CartItem, {
    foreignKey: 'cart_id',
    as: 'items',
    onDelete: 'CASCADE',
});

CartItem.belongsTo(Cart, {
    foreignKey: 'cart_id',
    as: 'cart',
});

GuestCart.hasMany(GuestCartItem, {
    foreignKey: 'guest_cart_id',
    as: 'items',
    onDelete: 'CASCADE',
});

GuestCartItem.belongsTo(GuestCart, {
    foreignKey: 'guest_cart_id',
    as: 'guestCart',
});

Order.hasMany(OrderItem, {
    foreignKey: 'order_id',
    as: 'items',
    onDelete: 'CASCADE',
});

OrderItem.belongsTo(Order, {
    foreignKey: 'order_id',
    as: 'order',
});

Order.hasOne(Invoice, {
    foreignKey: 'order_id',
    as: 'invoice',
});

Invoice.belongsTo(Order, {
    foreignKey: 'order_id',
    as: 'order',
});

Order.hasMany(Payment, {
    foreignKey: 'order_id',
    as: 'payments',
    onDelete: 'CASCADE',
});

Payment.belongsTo(Order, {
    foreignKey: 'order_id',
    as: 'order',
});

ProductBox.hasMany(ProductBoxItem, {
    foreignKey: 'product_box_id',
    as: 'items',
    onDelete: 'CASCADE',
});

ProductBoxItem.belongsTo(ProductBox, {
    foreignKey: 'product_box_id',
    as: 'productBox',
});

Product.hasMany(ProductBoxItem, {
    foreignKey: 'product_id',
    as: 'productBoxItems',
});

ProductBoxItem.belongsTo(Product, {
    foreignKey: 'product_id',
    as: 'product',
});

User.hasMany(Payment, {
    foreignKey: 'user_id',
    as: 'payments',
});

Payment.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});
User.hasMany(Order, {
    foreignKey: 'user_id',
    as: 'orders',
});

Order.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'customer',
});

Coupon.hasMany(CouponUsage, {
    foreignKey: 'coupon_id',
    as: 'usages',
});

CouponUsage.belongsTo(Coupon, {
    foreignKey: 'coupon_id',
    as: 'coupon',
});

User.hasMany(CouponUsage, {
    foreignKey: 'user_id',
    as: 'couponUsages',
});

CouponUsage.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

Order.hasOne(CouponUsage, {
    foreignKey: 'order_id',
    as: 'couponUsage',
});

CouponUsage.belongsTo(Order, {
    foreignKey: 'order_id',
    as: 'order',
});

Coupon.hasMany(Cart, {
    foreignKey: 'coupon_id',
    as: 'carts',
});

Cart.belongsTo(Coupon, {
    foreignKey: 'coupon_id',
    as: 'coupon',
});

ProductBoxCategory.hasMany(ProductBoxCategory, {
    foreignKey: 'parent_id',
    as: 'children',
});

ProductBoxCategory.belongsTo(ProductBoxCategory, {
    foreignKey: 'parent_id',
    as: 'parent',
});

ProductBoxCategory.hasMany(ProductBox, {
    foreignKey: 'category_id',
    as: 'productBoxes',
});

ProductBox.belongsTo(ProductBoxCategory, {
    foreignKey: 'category_id',
    as: 'category',
});

ProductBoxCategory.hasMany(ProductBox, {
    foreignKey: 'subcategory_id',
    as: 'subcategoryProductBoxes',
});

ProductBox.belongsTo(ProductBoxCategory, {
    foreignKey: 'subcategory_id',
    as: 'subcategory_details',
});

ProductBoxCategory.hasMany(ProductBox, {
    foreignKey: 'sub_subcategory_id',
    as: 'subSubcategoryProductBoxes',
});

ProductBox.belongsTo(ProductBoxCategory, {
    foreignKey: 'sub_subcategory_id',
    as: 'sub_subcategory',
});

NewsletterTemplate.belongsTo(User, {
    foreignKey: 'created_by',
    as: 'creator',
});

User.hasMany(CustomizedProductBox, {
    foreignKey: 'user_id',
    as: 'customizedProductBoxes',
    onDelete: 'CASCADE',
});

CustomizedProductBox.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

ProductBox.hasMany(CustomizedProductBox, {
    foreignKey: 'product_box_id',
    as: 'customizations',
    onDelete: 'CASCADE',
});

CustomizedProductBox.belongsTo(ProductBox, {
    foreignKey: 'product_box_id',
    as: 'productBox',
});

CustomizedProductBox.hasMany(CustomizedProductBoxItem, {
    foreignKey: 'customized_product_box_id',
    as: 'items',
    onDelete: 'CASCADE',
});

CustomizedProductBoxItem.belongsTo(CustomizedProductBox, {
    foreignKey: 'customized_product_box_id',
    as: 'customizedProductBox',
});

Product.hasMany(CustomizedProductBoxItem, {
    foreignKey: 'product_id',
    as: 'customizedProductBoxItems',
});

CustomizedProductBoxItem.belongsTo(Product, {
    foreignKey: 'product_id',
    as: 'product',
});

module.exports = db;
