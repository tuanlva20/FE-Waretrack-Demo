/**
 * @fileoverview TypeScript-style JSDoc types for Order Management System
 */

/**
 * @typedef {Object} Order
 * @property {number} id - Order ID
 * @property {string} code - Order code (e.g., "DH088706")
 * @property {string} status - Order status
 * @property {string} createdAt - Order creation timestamp
 * @property {string} updatedAt - Order last update timestamp
 * @property {string} expectedDeliveryDate - Expected delivery date
 * @property {string} notes - Order notes
 * @property {string} salesChannel - Sales channel (Bán Nhanh, Bán Giao Hàng)
 * @property {number} totalAmount - Total order amount
 * @property {number} paidAmount - Amount paid by customer
 * @property {number} discountAmount - Order discount amount
 * @property {Customer} customer - Customer information
 * @property {User} receiver - Order receiver
 * @property {User} creator - Order creator
 * @property {string} priceTable - Price table used
 * @property {OrderItem[]} items - Order items
 * @property {string} promotionNotes - Promotion notes
 * @property {boolean} hasInvoice - Order has invoice or not
 * @property {number} invoiceId - Invoice ID (if exists)
 * @property {string} invoiceNumber - Invoice number (if exists)
 * @property {string} invoiceStatus - Invoice status (if exists)
 */

/**
 * @typedef {Object} OrderItem
 * @property {number} id - Order item ID
 * @property {number} orderId - Parent order ID
 * @property {number} goodsId - Goods ID
 * @property {string} goodsCode - Goods code
 * @property {string} goodsName - Goods name
 * @property {number} quantity - Item quantity
 * @property {number} unitPrice - Unit price
 * @property {number} discount - Item discount
 * @property {number} salePrice - Final sale price
 * @property {number} totalPrice - Total price (quantity * salePrice)
 * @property {string} unitName - Unit name
 * @property {boolean} isPromotion - Is promotion item
 * @property {string} promotionType - Promotion type (KM, etc.)
 * @property {number} stock - Current stock
 * @property {string} description - Item description
 */

/**
 * @typedef {Object} Customer
 * @property {number} id - Customer ID
 * @property {string} code - Customer code
 * @property {string} name - Customer name
 * @property {string} phone - Customer phone
 * @property {string} email - Customer email
 * @property {string} address - Customer address
 * @property {string} city - Customer city
 * @property {string} district - Customer district
 * @property {string} ward - Customer ward
 * @property {boolean} isActive - Customer active status
 * @property {string} createdAt - Customer creation date
 * @property {string} updatedAt - Customer last update date
 */

/**
 * @typedef {Object} User
 * @property {number} id - User ID
 * @property {string} name - User name
 * @property {string} code - User code
 * @property {string} phone - User phone
 * @property {string} email - User email
 * @property {string} role - User role
 * @property {boolean} isActive - User active status
 */

/**
 * @typedef {Object} OrderListFilters
 * @property {number} page - Page number (1-based)
 * @property {number} pageSize - Items per page
 * @property {string} search - Search term (order code, customer name)
 * @property {string} status - Order status filter
 * @property {string} salesChannel - Sales channel filter
 * @property {string} startDate - Start date filter
 * @property {string} endDate - End date filter
 * @property {string} sortBy - Sort field
 * @property {string} sortDirection - Sort direction (asc/desc)
 */

/**
 * @typedef {Object} OrderListResponse
 * @property {Order[]} orders - List of orders
 * @property {Object} pagination - Pagination info
 * @property {number} pagination.page - Current page
 * @property {number} pagination.pageSize - Items per page
 * @property {number} pagination.total - Total items
 * @property {number} pagination.totalPages - Total pages
 */

/**
 * @typedef {Object} OrderFormData
 * @property {string} code - Order code (auto-generated if empty)
 * @property {string} status - Order status
 * @property {string} expectedDeliveryDate - Expected delivery date
 * @property {string} notes - Order notes
 * @property {string} salesChannel - Sales channel
 * @property {number} customerId - Customer ID
 * @property {number} receiverId - Receiver ID
 * @property {number} creatorId - Creator ID
 * @property {string} priceTable - Price table
 * @property {number} discountAmount - Order discount amount
 * @property {number} paidAmount - Amount paid
 * @property {string} promotionNotes - Promotion notes
 * @property {OrderItemFormData[]} items - Order items
 */

/**
 * @typedef {Object} OrderItemFormData
 * @property {number} goodsId - Goods ID
 * @property {number} quantity - Item quantity
 * @property {number} unitPrice - Unit price
 * @property {number} discount - Item discount
 * @property {number} salePrice - Final sale price
 * @property {boolean} isPromotion - Is promotion item
 * @property {string} promotionType - Promotion type
 */

/**
 * @typedef {Object} OrderStatusUpdate
 * @property {string} status - New status
 * @property {string} notes - Status update notes
 * @property {string} deliveryDate - Delivery date (for delivery status)
 * @property {number} driverId - Driver ID (for delivery status)
 * @property {number} paidAmount - Paid amount (for completion)
 * @property {string} paymentMethod - Payment method
 * @property {string} paymentNotes - Payment notes
 */

/**
 * @typedef {Object} CustomerFormData
 * @property {string} code - Customer code
 * @property {string} name - Customer name
 * @property {string} phone - Customer phone
 * @property {string} email - Customer email
 * @property {string} address - Customer address
 * @property {string} city - Customer city
 * @property {string} district - Customer district
 * @property {string} ward - Customer ward
 */

/**
 * Order status constants
 */
export const ORDER_STATUS = {
  TEMPORARY: 'Phiếu tạm',
  CONFIRMED: 'Đã xác nhận',
  DELIVERING: 'Đang giao hàng',
  COMPLETED: 'Hoàn thành',
  DEBT: 'Còn công nợ',
  CANCELLED: 'Đã hủy'
};

/**
 * Sales channel constants
 */
export const SALES_CHANNEL = {
  QUICK_SALE: 'Bán Nhanh',
  DELIVERY_SALE: 'Bán Giao Hàng'
};

/**
 * Order status colors for UI
 */
export const ORDER_STATUS_COLORS = {
  [ORDER_STATUS.TEMPORARY]: 'default',
  [ORDER_STATUS.CONFIRMED]: 'info',
  [ORDER_STATUS.DELIVERING]: 'warning',
  [ORDER_STATUS.COMPLETED]: 'success',
  [ORDER_STATUS.DEBT]: 'warning',
  [ORDER_STATUS.CANCELLED]: 'error'
};

/**
 * Order status workflow progression
 */
export const ORDER_STATUS_WORKFLOW = {
  [ORDER_STATUS.TEMPORARY]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.DELIVERING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.DELIVERING]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.DEBT, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.COMPLETED]: [],
  [ORDER_STATUS.DEBT]: [ORDER_STATUS.COMPLETED],
  [ORDER_STATUS.CANCELLED]: []
};
