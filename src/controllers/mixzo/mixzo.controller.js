const mixzoService = require('../../services/mixzo.service');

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
  (req) => mixzoService.createCustomBox(req.user.id, req.body),
  'Custom box created successfully',
  201
);

exports.getMyCustomBoxes = handle(
  (req) => mixzoService.getMyCustomBoxes(req.user.id),
  'Your custom boxes fetched successfully'
);

exports.getCustomBoxById = handle(
  (req) => mixzoService.getCustomBoxById(req.params.id, req.user.id),
  'Custom box fetched successfully'
);

exports.deleteCustomBox = handle(
  (req) => mixzoService.deleteCustomBox(req.params.id, req.user.id),
  'Custom box deleted successfully'
);
