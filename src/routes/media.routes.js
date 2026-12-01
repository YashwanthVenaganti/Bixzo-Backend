const express = require('express');
const router = express.Router();

const multer = require('multer');

const mediaController = require('../controllers/media/media.controller');

const { protect } = require('../middlewares/auth.middleware');
const {
    authorizePermission,
} = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
    uploadMediaSchema,
    updateMediaSchema,
    mediaIdSchema,
    mediaListSchema,
} = require('../validators/media/media.validator');

const allowedMimeTypes = [

    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',

'video/mp4',
    'video/webm',

'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
];

const fileFilter = (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    return cb(new Error('Unsupported media file type.'), false);
};

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
        fileSize: 20 * 1024 * 1024,
        files: 1,
    },
});

router.use(protect);

router.get(
    '/folders',
    authorizePermission('admin.media.view'),
    mediaController.getMediaFolders
);

router.post(
    '/upload',
    authorizePermission('admin.media.upload'),
    upload.single('file'),
    validate(uploadMediaSchema),
    mediaController.uploadMedia
);

router.get(
    '/',
    authorizePermission('admin.media.view'),
    validate(mediaListSchema, 'query'),
    mediaController.getAllMedia
);

router.get(
    '/:id',
    authorizePermission('admin.media.view'),
    validate(mediaIdSchema, 'params'),
    mediaController.getMediaById
);

router.put(
    '/:id',
    authorizePermission('admin.media.update'),
    validate(mediaIdSchema, 'params'),
    validate(updateMediaSchema),
    mediaController.updateMedia
);

router.delete(
    '/:id',
    authorizePermission('admin.media.delete'),
    validate(mediaIdSchema, 'params'),
    mediaController.deleteMedia
);

module.exports = router;