/**
 * @fileoverview TypeScript-style JSDoc types for Invoice Management System
 */

/**
 * @typedef {Object} Invoice
 * @property {number} id - Invoice ID
 * @property {string} invoiceNumber - Invoice number
 * @property {string} invoiceDate - Invoice date (ISO 8601)
 * @property {string} invoiceType - Invoice type
 * @property {string} invoiceSymbol - Invoice symbol
 * @property {string} status - Invoice status
 * @property {boolean} isIssued - Is issued
 * @property {boolean} isSentToTax - Is sent to tax authority
 * @property {string} taxCode - Tax authority code
 * @property {number} orderId - Linked order ID
 * @property {string} orderCode - Linked order code
 * @property {number} customerId - Customer ID
 * @property {import('./order').Customer} customer - Customer info
 * @property {number} totalAmount - Total amount before tax
 * @property {number} taxAmount - Tax amount
 * @property {number} discountAmount - Discount amount
 * @property {number} finalAmount - Final amount after tax
 * @property {string} paymentStatus - Payment status
 * @property {number} paidAmount - Paid amount
 * @property {InvoiceItem[]} items - Invoice items
 * @property {string} notes - Notes
 * @property {number} createdBy - Creator user ID
 * @property {string} createdAt - Created timestamp (ISO 8601)
 * @property {string} updatedAt - Updated timestamp (ISO 8601)
 * @property {number} issuedBy - Issuer user ID
 * @property {string} issuedAt - Issued timestamp (ISO 8601)
 * @property {string} sentToCustomerAt - Sent to customer timestamp
 * @property {boolean} emailSent - Email sent status
 */

/**
 * @typedef {Object} InvoiceItem
 * @property {number} id - Invoice item ID
 * @property {number} invoiceId - Invoice ID
 * @property {number} goodsId - Goods ID
 * @property {string} goodsCode - Goods code
 * @property {string} goodsName - Goods name
 * @property {string} unit - Unit name
 * @property {number} quantity - Quantity
 * @property {number} unitPrice - Unit price
 * @property {number} discount - Discount
 * @property {number} taxRate - Tax rate (%)
 * @property {number} taxAmount - Tax amount
 * @property {number} totalAmount - Total amount
 */

/**
 * @typedef {Object} InvoiceListFilters
 * @property {number} page - Page number (1-based)
 * @property {number} pageSize - Items per page
 * @property {string} search - Search term
 * @property {string} status - Invoice status filter
 * @property {string} paymentStatus - Payment status filter
 * @property {boolean} isIssued - Is issued filter
 * @property {string} startDate - Start date filter
 * @property {string} endDate - End date filter
 * @property {number} customerId - Customer ID filter
 * @property {string} sortBy - Sort field
 * @property {string} sortDirection - Sort direction (asc/desc)
 */

/**
 * @typedef {Object} InvoiceListResponse
 * @property {Invoice[]} invoices - List of invoices
 * @property {Object} pagination - Pagination info
 * @property {number} pagination.page - Current page
 * @property {number} pagination.pageSize - Items per page
 * @property {number} pagination.total - Total items
 * @property {number} pagination.totalPages - Total pages
 */

/**
 * @typedef {Object} InvoiceCreateRequest
 * @property {number} orderId - Order ID (required)
 * @property {string} invoiceDate - Invoice date (ISO 8601)
 * @property {string} invoiceSymbol - Invoice symbol
 * @property {string} notes - Notes
 */

/**
 * @typedef {Object} InvoiceIssueRequest
 * @property {number[]} invoiceIds - Invoice IDs to issue (required)
 * @property {string} invoiceDate - Invoice date (ISO 8601)
 * @property {string} invoiceSymbol - Invoice symbol
 * @property {boolean} sendEmail - Send email to customer
 * @property {boolean} sendToTaxAuthority - Send to tax authority
 */

/**
 * @typedef {Object} InvoiceBulkCreateRequest
 * @property {number[]} orderIds - Order IDs (required)
 * @property {string} invoiceDate - Invoice date (ISO 8601)
 * @property {string} invoiceSymbol - Invoice symbol
 * @property {boolean} autoIssue - Auto issue after creation
 */

/**
 * Invoice status constants
 */
export const INVOICE_STATUS = {
  DRAFT: 'Hóa đơn nháp',
  TAX_APPROVED: 'Đã cấp mã',
  CANCELLED: 'Đã hủy'
};

/**
 * Payment status constants
 */
export const PAYMENT_STATUS = {
  UNPAID: 'Chưa thanh toán',
  PARTIAL: 'Thanh toán một phần',
  PAID: 'Đã thanh toán'
};

/**
 * Invoice status colors for UI
 */
export const INVOICE_STATUS_COLORS = {
  [INVOICE_STATUS.DRAFT]: 'default',
  [INVOICE_STATUS.TAX_APPROVED]: 'success',
  [INVOICE_STATUS.CANCELLED]: 'error'
};

/**
 * Payment status colors for UI
 */
export const PAYMENT_STATUS_COLORS = {
  [PAYMENT_STATUS.UNPAID]: 'error',
  [PAYMENT_STATUS.PARTIAL]: 'warning',
  [PAYMENT_STATUS.PAID]: 'success'
};
