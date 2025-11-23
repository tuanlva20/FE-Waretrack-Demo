/**
 * @fileoverview Types and enums for Inventory Check management
 */

/**
 * Inventory Check Status Enum
 * @readonly
 * @enum {string}
 */
export const INVENTORY_CHECK_STATUS = {
  TEMPORARY: 'Phiếu tạm',
  BALANCED: 'Đã cân bằng kho'
};

/**
 * @typedef {Object} InventoryCheckItem
 * @property {number} id - Item ID
 * @property {number} goodsId - Goods ID
 * @property {string} goodsCode - Goods code
 * @property {string} goodsName - Goods name
 * @property {string} unitName - Unit name
 * @property {number} systemStock - Stock quantity in system
 * @property {number} actualStock - Actual stock quantity
 * @property {number} differenceStock - Difference (actual - system)
 * @property {number} unitPrice - Unit price
 * @property {number} differenceValue - Difference value (differenceStock * unitPrice)
 * @property {string} note - Note for this item
 */

/**
 * @typedef {Object} InventoryCheck
 * @property {number} id - Inventory check ID
 * @property {string} code - Inventory check code
 * @property {string} status - Status (from INVENTORY_CHECK_STATUS)
 * @property {Date|string} createdAt - Creation date
 * @property {Date|string} balancedAt - Balance date (when status changed to BALANCED)
 * @property {number} creatorId - Creator user ID
 * @property {Object} creator - Creator user object
 * @property {string} creator.name - Creator name
 * @property {string} creator.code - Creator code
 * @property {number} totalSystemStock - Total system stock quantity
 * @property {number} totalActualStock - Total actual stock quantity
 * @property {number} totalDifferenceStock - Total difference stock
 * @property {number} totalDifferenceValue - Total difference value
 * @property {string} notes - General notes
 * @property {InventoryCheckItem[]} items - List of inventory check items
 */

/**
 * @typedef {Object} InventoryCheckListFilters
 * @property {number} page - Page number (1-based)
 * @property {number} pageSize - Items per page
 * @property {string} search - Search term (code)
 * @property {string} status - Filter by status
 * @property {string} startDate - Start date filter (ISO string)
 * @property {string} endDate - End date filter (ISO string)
 * @property {string} sortBy - Sort field
 * @property {string} sortDirection - Sort direction (asc/desc)
 */

/**
 * @typedef {Object} InventoryCheckListResponse
 * @property {InventoryCheck[]} inventoryChecks - List of inventory checks
 * @property {number} total - Total count
 * @property {number} page - Current page (1-based)
 * @property {number} pageSize - Items per page
 * @property {number} totalPages - Total pages
 */

/**
 * @typedef {Object} InventoryCheckFormData
 * @property {string} code - Inventory check code (optional, auto-generated if empty)
 * @property {string} notes - General notes
 * @property {InventoryCheckItemFormData[]} items - List of items
 */

/**
 * @typedef {Object} InventoryCheckItemFormData
 * @property {number} goodsId - Goods ID
 * @property {string} goodsCode - Goods code
 * @property {string} goodsName - Goods name
 * @property {string} unitName - Unit name
 * @property {number} systemStock - System stock quantity
 * @property {number} actualStock - Actual stock quantity
 * @property {number} unitPrice - Unit price
 * @property {string} note - Item note
 */
