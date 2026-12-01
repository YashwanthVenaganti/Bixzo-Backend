const seoService = require('../../services/seo.service');

const handle = (callback, statusCode = 200) => {
  return async (req, res, next) => {
    try {
      const result = await callback(req);

      return res.status(statusCode).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
};

const getPublicSeoByEntityType = handle((req) =>
  seoService.getPublicSeoByEntityType(req.params.entityType)
);

const getPublicSeo = handle((req) =>
  seoService.getPublicSeo(req.params.entityType, req.params.entityId)
);

const getAllSeo = handle((req) => seoService.getAllSeo(req.query));

const getSeoById = handle((req) => seoService.getSeoById(req.params.id));

const getSeoListByEntityType = handle((req) =>
  seoService.getSeoListByEntityType(req.params.entityType)
);

const getSeoByEntity = handle((req) =>
  seoService.getSeoByEntity(req.params.entityType, req.params.entityId)
);

const createSeo = handle(
  (req) => seoService.createSeo(req.body, req.user.id),
  201
);

const updateSeo = handle((req) =>
  seoService.updateSeo(req.params.id, req.body, req.user.id)
);

const upsertSeo = handle(
  (req) => seoService.upsertSeo(req.body, req.user.id),
  200
);

const updateSeoStatus = handle((req) =>
  seoService.updateSeoStatus(req.params.id, req.body.is_active, req.user.id)
);

const deleteSeo = handle((req) => seoService.deleteSeo(req.params.id));

module.exports = {
  getPublicSeoByEntityType,
  getPublicSeo,
  getAllSeo,
  getSeoById,
  getSeoListByEntityType,
  getSeoByEntity,
  createSeo,
  updateSeo,
  upsertSeo,
  updateSeoStatus,
  deleteSeo,
};