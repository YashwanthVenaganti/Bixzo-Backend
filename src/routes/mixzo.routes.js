const express = require('express');
const multer = require('multer');

const router = express.Router();

const controller = require('../controllers/mixzo/mixzo.controller');

const { protect, optionalProtect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
  idSchema,
  categoryIdSchema,
  subcategoryIdSchema,
  productImageParamsSchema,
  categorySchema,
  updateCategorySchema,
  subcategorySchema,
  updateSubcategorySchema,
  productSchema,
  updateProductSchema,
  productListSchema,
  boxTemplateSchema,
  updateBoxTemplateSchema,
  templateProductsSchema,
  customBoxSchema,
} = require('../validators/mixzo/mixzo.validator');

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, WEBP and GIF images are allowed'));
    }

    cb(null, true);
  },
});

const uploadProductImages = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) return next(err);

if (!req.files) {
      req.files = req.file ? [req.file] : [];
    } else if (!Array.isArray(req.files)) {
      req.files = Object.values(req.files).flat();
    } else if (req.files.length === 0 && req.file) {
      req.files = [req.file];
    }

    if (req.files.length > 0 && !req.file) {
      req.file = req.files[0];
    }

    next();
  });
};

const uploadSingleImage = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) return next(err);

    if (!req.files) {
      req.files = req.file ? [req.file] : [];
    } else if (!Array.isArray(req.files)) {
      req.files = Object.values(req.files).flat();
    } else if (req.files.length === 0 && req.file) {
      req.files = [req.file];
    }

    if (req.files.length > 0) {
      req.file = req.files[0];
    }

    next();
  });
};

router.get('/categories', controller.getCategories);

router.get(
  '/categories/:id',
  validate(idSchema, 'params'),
  controller.getCategoryById
);

router.get('/subcategories', controller.getSubcategories);

router.get(
  '/subcategories/:id',
  validate(idSchema, 'params'),
  controller.getSubcategoryById
);

router.get(
  '/products',
  validate(productListSchema, 'query'),
  controller.getProducts
);

router.get(
  '/products/category/:categoryId',
  validate(categoryIdSchema, 'params'),
  validate(productListSchema, 'query'),
  controller.getProductsByCategory
);

router.get(
  '/products/subcategory/:subcategoryId',
  validate(subcategoryIdSchema, 'params'),
  validate(productListSchema, 'query'),
  controller.getProductsBySubcategory
);

router.get(
  '/products/:id',
  validate(idSchema, 'params'),
  controller.getProductById
);

router.get('/box-templates', controller.getBoxTemplates);

router.get(
  '/box-templates/:id',
  validate(idSchema, 'params'),
  controller.getBoxTemplateById
);

router.post(
  '/admin/categories',
  protect,
  authorizePermission('admin.mixzo.categories.create'),
  uploadSingleImage,
  validate(categorySchema),
  controller.createCategory
);

router.put(
  '/admin/categories/:id',
  protect,
  authorizePermission('admin.mixzo.categories.update'),
  validate(idSchema, 'params'),
  uploadSingleImage,
  validate(updateCategorySchema),
  controller.updateCategory
);

router.delete(
  '/admin/categories/:id',
  protect,
  authorizePermission('admin.mixzo.categories.delete'),
  validate(idSchema, 'params'),
  controller.deleteCategory
);

router.post(
  '/admin/subcategories',
  protect,
  authorizePermission('admin.mixzo.subcategories.create'),
  uploadSingleImage,
  validate(subcategorySchema),
  controller.createSubcategory
);

router.put(
  '/admin/subcategories/:id',
  protect,
  authorizePermission('admin.mixzo.subcategories.update'),
  validate(idSchema, 'params'),
  uploadSingleImage,
  validate(updateSubcategorySchema),
  controller.updateSubcategory
);

router.delete(
  '/admin/subcategories/:id',
  protect,
  authorizePermission('admin.mixzo.subcategories.delete'),
  validate(idSchema, 'params'),
  controller.deleteSubcategory
);

router.post(
  '/admin/products',
  protect,
  authorizePermission('admin.mixzo.products.create'),
  uploadProductImages,
  validate(productSchema),
  controller.createProduct
);

router.put(
  '/admin/products/:id',
  protect,
  authorizePermission('admin.mixzo.products.update'),
  validate(idSchema, 'params'),
  uploadProductImages,
  validate(updateProductSchema),
  controller.updateProduct
);

router.delete(
  '/admin/products/:id',
  protect,
  authorizePermission('admin.mixzo.products.delete'),
  validate(idSchema, 'params'),
  controller.deleteProduct
);

router.delete(
  '/admin/products/:id/images/:imageId',
  protect,
  authorizePermission('admin.mixzo.products.update'),
  validate(productImageParamsSchema, 'params'),
  controller.deleteProductImage
);

router.patch(
  '/admin/products/:id/images/:imageId/primary',
  protect,
  authorizePermission('admin.mixzo.products.update'),
  validate(productImageParamsSchema, 'params'),
  controller.setPrimaryProductImage
);

router.post(
  '/admin/box-templates',
  protect,
  authorizePermission('admin.mixzo.templates.create'),
  validate(boxTemplateSchema),
  controller.createBoxTemplate
);

router.put(
  '/admin/box-templates/:id',
  protect,
  authorizePermission('admin.mixzo.templates.update'),
  validate(idSchema, 'params'),
  validate(updateBoxTemplateSchema),
  controller.updateBoxTemplate
);

router.delete(
  '/admin/box-templates/:id',
  protect,
  authorizePermission('admin.mixzo.templates.delete'),
  validate(idSchema, 'params'),
  controller.deleteBoxTemplate
);

router.put(
  '/admin/box-templates/:id/products',
  protect,
  authorizePermission('admin.mixzo.templates.update'),
  validate(idSchema, 'params'),
  validate(templateProductsSchema),
  controller.setTemplateProducts
);

router.post(
  '/custom-boxes',
  optionalProtect,
  validate(customBoxSchema),
  controller.createCustomBox
);

router.get(
  '/custom-boxes/my-boxes',
  optionalProtect,
  controller.getMyCustomBoxes
);

router.get(
  '/custom-boxes/:id',
  optionalProtect,
  validate(idSchema, 'params'),
  controller.getCustomBoxById
);

router.delete(
  '/custom-boxes/:id',
  optionalProtect,
  validate(idSchema, 'params'),
  controller.deleteCustomBox
);

module.exports = router;
