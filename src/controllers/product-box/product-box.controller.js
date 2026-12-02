const productBoxService = require('../../services/product-box.service');
const productBoxCustomiseService = require('../../services/product-box-customise.service');

const handle = (callback) => async (req, res, next) => {
    try {
        const result = await callback(req);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const createProductBox = handle((req) =>
    productBoxService.createProductBox(
        req.body,
        req.user.id
    )
);

const getProductBoxes = handle((req) =>
    productBoxService.getProductBoxes(req.query)
);

const getProductBoxBySlug = handle((req) =>
    productBoxService.getProductBoxBySlug(req.params.slug)
);

const getPublicProductBoxById = handle((req) =>
    productBoxService.getPublicProductBoxById(req.params.id)
);

const getAllProductBoxes = handle((req) =>
    productBoxService.getAllProductBoxes(req.query)
);

const getProductBoxById = handle((req) =>
    productBoxService.getProductBoxById(req.params.id)
);

const updateProductBox = handle((req) =>
    productBoxService.updateProductBox(
        req.params.id,
        req.body,
        req.user.id
    )
);

const updateProductBoxStatus = handle((req) =>
    productBoxService.updateProductBoxStatus(
        req.params.id,
        req.body.status,
        req.user.id
    )
);

const deleteProductBox = handle((req) =>
    productBoxService.deleteProductBox(req.params.id)
);

const getCustomizedProductBox = handle((req) =>
    productBoxCustomiseService.getCustomizedProductBox(
        req.params.id,
        req.user?.id || null
    )
);

const addProductToCustomizedBox = handle((req) =>
    productBoxCustomiseService.addProductToCustomizedBox(
        req.params.id,
        req.body,
        req.user.id
    )
);

const removeProductFromCustomizedBox = handle((req) =>
    productBoxCustomiseService.removeProductFromCustomizedBox(
        req.params.id,
        req.params.productId,
        req.user.id
    )
);

module.exports = {
    createProductBox,
    getProductBoxes,
    getProductBoxBySlug,
    getPublicProductBoxById,
    getAllProductBoxes,
    getProductBoxById,
    updateProductBox,
    updateProductBoxStatus,
    deleteProductBox,
    getCustomizedProductBox,
    addProductToCustomizedBox,
    removeProductFromCustomizedBox,
};