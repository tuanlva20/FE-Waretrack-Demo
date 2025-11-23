/**
 * Purchase Import Status Enum
 */
export const PurchaseImportStatus = {
  TEMPORARY: 'Phiếu tạm',
  COMPLETED: 'Đã nhập hàng',
  CANCELLED: 'Đã hủy'
};

/**
 * Purchase Import Status Colors
 */
export const PurchaseImportStatusColors = {
  [PurchaseImportStatus.TEMPORARY]: 'warning',
  [PurchaseImportStatus.COMPLETED]: 'success',
  [PurchaseImportStatus.CANCELLED]: 'error'
};

/**
 * Purchase Import Model
 * @typedef {Object} PurchaseImport
 * @property {string} id - Purchase import ID
 * @property {string} code - Purchase import code (PN000970, PN000971...)
 * @property {string} purchaseOrderCode - Purchase order code (optional)
 * @property {string} supplierId - Supplier ID
 * @property {string} supplierName - Supplier name
 * @property {string} supplierAddress - Supplier address
 * @property {string} supplierPhone - Supplier phone
 * @property {string} status - Purchase import status
 * @property {number} totalAmount - Total amount (Tổng tiền hàng)
 * @property {number} discount - Discount amount (Giảm giá)
 * @property {number} supplierPayable - Amount to pay supplier (Cần trả NCC)
 * @property {number} importCost - Import cost to supplier (Chi phí nhập hà NCC)
 * @property {number} otherCost - Other costs (Chi phí nhập khác)
 * @property {number} totalItems - Total number of unique items (Tổng số mặt hàng)
 * @property {number} totalQuantity - Total quantity of all items (Tổng số lượng)
 * @property {string} notes - Notes (Ghi chú)
 * @property {string} importedBy - Name of person who imported
 * @property {string} importedById - ID of person who imported
 * @property {Date} importDate - Import date/time (Thời gian)
 * @property {Date} createdAt - Creation date/time (Thời gian tạo)
 * @property {Date} updatedAt - Last update date/time
 * @property {Array<PurchaseImportItem>} items - Purchase import items
 */

/**
 * Purchase Import Item Model
 * @typedef {Object} PurchaseImportItem
 * @property {string} id - Item ID
 * @property {string} goodsId - Goods ID
 * @property {string} goodsCode - Goods code (Mã hàng)
 * @property {string} goodsName - Goods name (Tên hàng)
 * @property {string} unitName - Unit name (ĐVT)
 * @property {number} quantity - Quantity (Số lượng)
 * @property {number} unitPrice - Unit price (Đơn giá)
 * @property {number} discount - Discount (Giảm giá)
 * @property {number} amount - Amount (Thành tiền)
 * @property {string} note - Note
 */

/**
 * Purchase Import Filter Model
 * @typedef {Object} PurchaseImportFilter
 * @property {number} page - Current page number
 * @property {number} pageSize - Number of items per page
 * @property {string} search - Search query
 * @property {string} status - Filter by status
 * @property {string} supplierId - Filter by supplier
 * @property {string} startDate - Filter start date
 * @property {string} endDate - Filter end date
 * @property {string} sortBy - Sort field
 * @property {string} sortDirection - Sort direction (asc/desc)
 */

/**
 * Purchase Import Summary Model
 * @typedef {Object} PurchaseImportSummary
 * @property {number} totalAmount - Total amount
 * @property {number} discount - Total discount
 * @property {number} supplierPayable - Total amount to pay supplier
 * @property {number} importCost - Total import cost
 * @property {number} otherCost - Total other costs
 * @property {number} totalItems - Total number of items
 * @property {number} totalQuantity - Total quantity
 */

export default {
  PurchaseImportStatus,
  PurchaseImportStatusColors
};
