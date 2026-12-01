const inventoryService = require('../../services/inventory.service');

const createWarehouse = async (req, res, next) => {
  try {
    const warehouse = await inventoryService.createWarehouse(req.body);

    return res.status(201).json({
      success: true,
      message: 'Warehouse created successfully.',
      data: warehouse,
    });
  } catch (error) {
    next(error);
  }
};

const getAllWarehouses = async (req, res, next) => {
  try {
    const warehouses = await inventoryService.getAllWarehouses(req.query);

    return res.status(200).json({
      success: true,
      message: 'Warehouses retrieved successfully.',
      data: warehouses,
    });
  } catch (error) {
    next(error);
  }
};

const getWarehouseById = async (req, res, next) => {
  try {
    const warehouse = await inventoryService.getWarehouseById(req.params.id);

    return res.status(200).json({
      success: true,
      data: warehouse,
    });
  } catch (error) {
    next(error);
  }
};

const updateWarehouse = async (req, res, next) => {
  try {
    const warehouse = await inventoryService.updateWarehouse(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Warehouse updated successfully.',
      data: warehouse,
    });
  } catch (error) {
    next(error);
  }
};

const deleteWarehouse = async (req, res, next) => {
  try {
    await inventoryService.deleteWarehouse(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Warehouse deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const getInventoryProducts = async (req, res, next) => {
  try {
    const result = await inventoryService.getInventoryProducts(req.query);

    return res.status(200).json({
      success: true,
      message: 'Inventory products retrieved successfully.',
      data: result.rows,
      pagination: {
        total: result.count,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.count / result.limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getInventorySummary = async (req, res, next) => {
  try {
    const summary = await inventoryService.getInventorySummary(req.query);

    return res.status(200).json({
      success: true,
      message: 'Inventory summary retrieved successfully.',
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

const getAllInventory = async (req, res, next) => {
  try {
    const result = await inventoryService.getAllInventory(req.query);

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Inventory retrieved successfully.',
      data: result.rows,
      summary: result.summary,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getInventoryById = async (req, res, next) => {
  try {
    const inventory = await inventoryService.getInventoryById(req.params.id);

    return res.status(200).json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    next(error);
  }
};

const getLowStockInventory = async (req, res, next) => {
  try {
    const result = await inventoryService.getLowStockInventory(req.query);

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Low-stock inventory retrieved successfully.',
      data: result.rows,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const stockIn = async (req, res, next) => {
  try {
    const inventory = await inventoryService.stockIn({
      ...req.body,
      performed_by: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock added successfully.',
      data: inventory,
    });
  } catch (error) {
    next(error);
  }
};

const stockOut = async (req, res, next) => {
  try {
    const inventory = await inventoryService.stockOut({
      ...req.body,
      performed_by: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock removed successfully.',
      data: inventory,
    });
  } catch (error) {
    next(error);
  }
};

const reserveStock = async (req, res, next) => {
  try {
    const inventory = await inventoryService.reserveStock({
      ...req.body,
      performed_by: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock reserved successfully.',
      data: inventory,
    });
  } catch (error) {
    next(error);
  }
};

const releaseStock = async (req, res, next) => {
  try {
    const inventory = await inventoryService.releaseStock({
      ...req.body,
      performed_by: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Reserved stock released successfully.',
      data: inventory,
    });
  } catch (error) {
    next(error);
  }
};

const adjustStock = async (req, res, next) => {
  try {
    const inventory = await inventoryService.adjustStock({
      ...req.body,
      performed_by: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock adjusted successfully.',
      data: inventory,
    });
  } catch (error) {
    next(error);
  }
};

const markDamagedStock = async (req, res, next) => {
  try {
    const inventory = await inventoryService.markDamagedStock({
      ...req.body,
      performed_by: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Damaged stock recorded successfully.',
      data: inventory,
    });
  } catch (error) {
    next(error);
  }
};

const transferStock = async (req, res, next) => {
  try {
    const result = await inventoryService.transferStock({
      ...req.body,
      performed_by: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock transferred successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getStockMovements = async (req, res, next) => {
  try {
    const result = await inventoryService.getStockMovements(req.query);

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Stock movements retrieved successfully.',
      data: result.rows,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createWarehouse,
  getAllWarehouses,
  getWarehouseById,
  updateWarehouse,
  deleteWarehouse,
  getInventoryProducts,
  getInventorySummary,
  getAllInventory,
  getInventoryById,
  getLowStockInventory,
  stockIn,
  stockOut,
  reserveStock,
  releaseStock,
  adjustStock,
  markDamagedStock,
  transferStock,
  getStockMovements,
};
