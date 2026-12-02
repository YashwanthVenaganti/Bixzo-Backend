const mixzoService = require('../../services/mixzo.service');
const { randomUUID } = require('crypto');
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isProduction = process.env.NODE_ENV === 'production';
const guestCookieOptions = { httpOnly: true, secure: isProduction, sameSite: isProduction ? 'none' : 'lax', path: '/', maxAge: 30 * 24 * 60 * 60 * 1000 };
const extractGuestToken = (req) => [req.body?.guest_token, req.query?.guest_token, req.headers['x-guest-token'], req.cookies?.guest_cart_token].find((v) => typeof v === 'string' && UUID_REGEX.test(v.trim()))?.trim() || null;

const sendSuccess = (res, message, data, status = 200) =>
  res.status(status).json({
    success: true,
    message,
    data,
  });

const handle = (fn, message, status = 200) =>
  async (req, res, next) => {
    try {
      const data = await fn(req);
      if (!req.user && data?.guest_token) {
        res.setHeader('X-Guest-Token', data.guest_token);
        res.cookie('guest_cart_token', data.guest_token, guestCookieOptions);
      }
      return sendSuccess(res, message, data, status);
    } catch (error) {
      next(error);
    }
  };

exports.createCategory = handle(
  (req) => mixzoService.createCategory(req.body, req.file),
  'Category created successfully',
  201
);

exports.getCategories = handle(
  (req) => mixzoService.getCategories(req.query.include_inactive === 'true'),
  'Categories fetched successfully'
);

exports.getCategoryById = handle(
  (req) => mixzoService.getCategoryById(req.params.id),
  'Category fetched successfully'
);

exports.updateCategory = handle(
  (req) => mixzoService.updateCategory(req.params.id, req.body, req.file),
  'Category updated successfully'
);

exports.deleteCategory = handle(
  (req) => mixzoService.deleteCategory(req.params.id),
  'Category deleted successfully'
);

exports.createSubcategory = handle(
  (req) => mixzoService.createSubcategory(req.body, req.file),
  'Subcategory created successfully',
  201
);

exports.getSubcategories = handle(
  (req) => mixzoService.getSubcategories(
    req.query.category_id,
    req.query.include_inactive === 'true'
  ),
  'Subcategories fetched successfully'
);

exports.getSubcategoryById = handle(
  (req) => mixzoService.getSubcategoryById(req.params.id),
  'Subcategory fetched successfully'
);

exports.updateSubcategory = handle(
  (req) => mixzoService.updateSubcategory(req.params.id, req.body, req.file),
  'Subcategory updated successfully'
);

exports.deleteSubcategory = handle(
  (req) => mixzoService.deleteSubcategory(req.params.id),
  'Subcategory deleted successfully'
);

exports.createProduct = handle(
  (req) => mixzoService.createProduct(req.body, req.files || []),
  'Product created successfully',
  201
);

exports.getProducts = handle(
  (req) => mixzoService.getProducts(req.query),
  'Products fetched successfully'
);

exports.getProductById = handle(
  (req) => mixzoService.getProductById(req.params.id),
  'Product fetched successfully'
);

exports.getProductsByCategory = handle(
  (req) => mixzoService.getProductsByCategory(req.params.categoryId, req.query),
  'Category products fetched successfully'
);

exports.getProductsBySubcategory = handle(
  (req) => mixzoService.getProductsBySubcategory(
    req.params.subcategoryId,
    req.query
  ),
  'Subcategory products fetched successfully'
);

exports.updateProduct = handle(
  (req) => mixzoService.updateProduct(
    req.params.id,
    req.body,
    req.files || []
  ),
  'Product updated successfully'
);

exports.deleteProduct = handle(
  (req) => mixzoService.deleteProduct(req.params.id),
  'Product deleted successfully'
);

exports.deleteProductImage = handle(
  (req) => mixzoService.deleteProductImage(
    req.params.id,
    req.params.imageId
  ),
  'Product image deleted successfully'
);

exports.setPrimaryProductImage = handle(
  (req) => mixzoService.setPrimaryProductImage(
    req.params.id,
    req.params.imageId
  ),
  'Primary product image updated successfully'
);

exports.createBoxTemplate = handle(
  (req) => mixzoService.createBoxTemplate(req.body),
  'Box template created successfully',
  201
);

exports.getBoxTemplates = handle(
  (req) => mixzoService.getBoxTemplates(
    req.query.include_inactive === 'true'
  ),
  'Box templates fetched successfully'
);

exports.getBoxTemplateById = handle(
  (req) => mixzoService.getBoxTemplateById(req.params.id),
  'Box template fetched successfully'
);

exports.updateBoxTemplate = handle(
  (req) => mixzoService.updateBoxTemplate(req.params.id, req.body),
  'Box template updated successfully'
);

exports.deleteBoxTemplate = handle(
  (req) => mixzoService.deleteBoxTemplate(req.params.id),
  'Box template deleted successfully'
);

exports.setTemplateProducts = handle(
  (req) => mixzoService.setTemplateProducts(
    req.params.id,
    req.body.products
  ),
  'Template products updated successfully'
);

exports.createCustomBox = handle(
  (req) => mixzoService.createCustomBox(req.user?.id || null, req.body, req.user ? null : (extractGuestToken(req) || randomUUID())),
  'Custom box created successfully',
  201
);

exports.getMyCustomBoxes = handle(
  (req) => mixzoService.getMyCustomBoxes(req.user?.id || null, extractGuestToken(req)),
  'Your custom boxes fetched successfully'
);

exports.getCustomBoxById = handle(
  (req) => mixzoService.getCustomBoxById(req.params.id, req.user?.id || null, extractGuestToken(req)),
  'Custom box fetched successfully'
);

exports.deleteCustomBox = handle(
  (req) => mixzoService.deleteCustomBox(req.params.id, req.user?.id || null, extractGuestToken(req)),
  'Custom box deleted successfully'
);
