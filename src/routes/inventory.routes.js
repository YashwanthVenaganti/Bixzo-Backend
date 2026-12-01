const express = require('express');
const router = express.Router();

const inventoryController = require(
  '../controllers/inventory/inventory.controller'
);

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require(
  '../middlewares/permission.middleware'
);
const { validate } = require('../middlewares/validate.middleware');

const {
  createWarehouseSchema,
  updateWarehouseSchema,
  warehouseIdSchema,
  warehouseListSchema,
  inventoryIdSchema,
  inventoryListSchema,
  inventorySummarySchema,
  inventoryProductListSchema,
  stockOperationSchema,
  stockAdjustmentSchema,
  stockTransferSchema,
  stockMovementListSchema,
} = require('../validators/inventory/inventory.validator');

router.use(protect);

router.post(
  '/warehouses',
  authorizePermission('admin.inventory.warehouses.create'),
  validate(createWarehouseSchema),
  inventoryController.createWarehouse
);

router.get(
  '/warehouses',
  authorizePermission('admin.inventory.warehouses.view'),
  validate(warehouseListSchema, 'query'),
  inventoryController.getAllWarehouses
);

router.get(
  '/warehouses/:id',
  authorizePermission('admin.inventory.warehouses.view'),
  validate(warehouseIdSchema, 'params'),
  inventoryController.getWarehouseById
);

router.put(
  '/warehouses/:id',
  authorizePermission('admin.inventory.warehouses.update'),
  validate(warehouseIdSchema, 'params'),
  validate(updateWarehouseSchema),
  inventoryController.updateWarehouse
);

router.delete(
  '/warehouses/:id',
  authorizePermission('admin.inventory.warehouses.delete'),
  validate(warehouseIdSchema, 'params'),
  inventoryController.deleteWarehouse
);

router.get(
  '/products',
  authorizePermission('admin.inventory.view'),
  validate(inventoryProductListSchema, 'query'),
  inventoryController.getInventoryProducts
);

router.get(
  '/summary',
  authorizePermission('admin.inventory.view'),
  validate(inventorySummarySchema, 'query'),
  inventoryController.getInventorySummary
);

router.get(
  '/low-stock',
  authorizePermission('admin.inventory.view'),
  validate(inventoryListSchema, 'query'),
  inventoryController.getLowStockInventory
);

router.get(
  '/',
  authorizePermission('admin.inventory.view'),
  validate(inventoryListSchema, 'query'),
  inventoryController.getAllInventory
);

router.post(
  '/stock-in',
  authorizePermission('admin.inventory.stock_in'),
  validate(stockOperationSchema),
  inventoryController.stockIn
);

router.post(
  '/stock-out',
  authorizePermission('admin.inventory.stock_out'),
  validate(stockOperationSchema),
  inventoryController.stockOut
);

router.post(
  '/reserve',
  authorizePermission('admin.inventory.reserve'),
  validate(stockOperationSchema),
  inventoryController.reserveStock
);

router.post(
  '/release',
  authorizePermission('admin.inventory.release'),
  validate(stockOperationSchema),
  inventoryController.releaseStock
);

router.post(
  '/adjust',
  authorizePermission('admin.inventory.adjust'),
  validate(stockAdjustmentSchema),
  inventoryController.adjustStock
);

router.post(
  '/set-stock',
  authorizePermission('admin.inventory.adjust'),
  validate(stockAdjustmentSchema),
  inventoryController.adjustStock
);

router.post(
  '/damage',
  authorizePermission('admin.inventory.damage'),
  validate(stockOperationSchema),
  inventoryController.markDamagedStock
);

router.post(
  '/transfer',
  authorizePermission('admin.inventory.transfer'),
  validate(stockTransferSchema),
  inventoryController.transferStock
);

router.get(
  '/movements',
  authorizePermission('admin.inventory.movements.view'),
  validate(stockMovementListSchema, 'query'),
  inventoryController.getStockMovements
);

router.get(
  '/:id',
  authorizePermission('admin.inventory.view'),
  validate(inventoryIdSchema, 'params'),
  inventoryController.getInventoryById
);

module.exports = router;
