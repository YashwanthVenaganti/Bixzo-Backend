'use strict';

const multer = require('multer');

const uploadSectionImages = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 20,
  },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) {
      return callback(new Error('Only image files are allowed'));
    }

    callback(null, true);
  },
});

module.exports = {
  uploadSectionImages,
};
