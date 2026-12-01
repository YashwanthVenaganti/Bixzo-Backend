const Joi = require('joi');

const uploadMediaSchema = Joi.object({
    folder: Joi.string()
        .max(255)
        .optional(),

    title: Joi.string()
        .max(255)
        .allow('', null)
        .optional(),

    alt_text: Joi.string()
        .allow('', null)
        .optional(),

    caption: Joi.string()
        .allow('', null)
        .optional(),
});

const updateMediaSchema = Joi.object({
    title: Joi.string().max(255).optional(),
    alt_text: Joi.string().allow('', null).optional(),
    caption: Joi.string().allow('', null).optional(),
    folder: Joi.string().max(255).optional(),
}).min(1);

const mediaIdSchema = Joi.object({
    id: Joi.string().uuid().required(),
});

const mediaListSchema = Joi.object({
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional(),
    search: Joi.string().allow('').optional(),
    media_type: Joi.string()
        .valid('IMAGE', 'VIDEO', 'DOCUMENT', 'OTHER')
        .optional(),
    folder: Joi.string().optional(),
});

module.exports = {
    uploadMediaSchema,
    updateMediaSchema,
    mediaIdSchema,
    mediaListSchema,
};