/**
 * @fileoverview TypeScript-style JSDoc types for Fund Management System (Sổ quỹ)
 */

/**
 * @typedef {Object} FundTransaction
 * @property {number} id - Transaction ID
 * @property {string} code - Transaction code (e.g., "TTH0001839", "TCH0001840")
 * @property {string} type - Transaction type: "receipt" (thu) or "payment" (chi)
 * @property {string} transactionDate - Transaction date (ISO format)
 * @property {FundCategory} category - Transaction category
 * @property {number} amount - Transaction amount (VND)
 * @property {Person} person - Person who pays/receives
 * @property {Employee} employee - Employee who handles the transaction
 * @property {string} notes - Transaction notes
 * @property {boolean} isAccountingConfirmed - Accounting confirmation status
 * @property {string} createdAt - Creation timestamp
 * @property {string} updatedAt - Last update timestamp
 * @property {User} createdBy - User who created the transaction
 */

/**
 * @typedef {Object} FundCategory
 * @property {number} id - Category ID
 * @property {string} name - Category name
 * @property {string} type - Category type: "receipt" or "payment"
 * @property {boolean} isDefault - Is default category
 * @property {number} order - Display order
 */

/**
 * @typedef {Object} Person
 * @property {number} id - Person ID
 * @property {string} name - Person name
 * @property {string} type - Person type: "customer", "supplier", "other"
 * @property {string} phone - Phone number
 * @property {string} address - Address
 */

/**
 * @typedef {Object} Employee
 * @property {number} id - Employee ID
 * @property {string} name - Employee name
 * @property {string} role - Employee role
 * @property {boolean} isActive - Active status
 */

/**
 * @typedef {Object} User
 * @property {number} id - User ID
 * @property {string} name - User name
 */

/**
 * @typedef {Object} FundStatistics
 * @property {number} openingBalance - Quỹ đầu kỳ
 * @property {number} totalReceipt - Tổng thu trong kỳ
 * @property {number} totalPayment - Tổng chi trong kỳ
 * @property {number} closingBalance - Tồn quỹ
 * @property {Object} period - Period info
 * @property {string} period.startDate - Period start date
 * @property {string} period.endDate - Period end date
 */

/**
 * @typedef {Object} FundTransactionListFilters
 * @property {number} page - Page number (1-based)
 * @property {number} pageSize - Items per page
 * @property {string} search - Search term (code, person name, notes)
 * @property {string} type - Transaction type filter: "receipt", "payment", "all"
 * @property {number} categoryId - Category ID filter
 * @property {string} startDate - Start date filter (ISO format)
 * @property {string} endDate - End date filter (ISO format)
 * @property {string} sortBy - Sort field
 * @property {string} sortDirection - Sort direction (asc/desc)
 */

/**
 * @typedef {Object} FundTransactionListResponse
 * @property {FundTransaction[]} transactions - List of transactions
 * @property {Object} pagination - Pagination info
 * @property {number} pagination.page - Current page (0-based)
 * @property {number} pagination.pageSize - Items per page
 * @property {number} pagination.totalItems - Total items
 * @property {number} pagination.totalPages - Total pages
 */

/**
 * @typedef {Object} FundTransactionFormData
 * @property {string} code - Transaction code (auto-generated if empty)
 * @property {string} transactionDate - Transaction date (ISO format)
 * @property {number} categoryId - Category ID
 * @property {number} amount - Transaction amount (must be > 0)
 * @property {number} personId - Person ID (required if personType is not "other")
 * @property {string} personType - Person type: "customer", "supplier", "other"
 * @property {number} employeeId - Employee ID
 * @property {string} notes - Transaction notes (max 500 characters)
 * @property {boolean} isAccountingConfirmed - Accounting confirmation
 */

/**
 * Transaction types
 */
export const TRANSACTION_TYPE = {
  RECEIPT: 'receipt',
  PAYMENT: 'payment',
  ALL: 'all'
};

/**
 * Person types
 */
export const PERSON_TYPE = {
  CUSTOMER: 'CUSTOMER',
  SUPPLIER: 'SUPPLIER',
  OTHER: 'OTHER',
  EMPLOYEE: 'EMPLOYEE'
};

/**
 * Transaction type labels
 */
export const TRANSACTION_TYPE_LABELS = {
  receipt: 'Thu',
  payment: 'Chi',
  all: 'Tất cả'
};

/**
 * Person type labels
 */
export const PERSON_TYPE_LABELS = {
  CUSTOMER: 'Khách hàng',
  SUPPLIER: 'Nhà cung cấp',
  OTHER: 'Khác',
  EMPLOYEE: 'Nhân viên'
};

/**
 * Payment methods
 */
export const PAYMENT_METHOD = {
  CASH: 'cash',
  TRANSFER: 'transfer',
  OTHER: 'other'
};

/**
 * Payment method labels
 */
export const PAYMENT_METHOD_LABELS = {
  cash: 'Tiền mặt',
  transfer: 'Chuyển khoản',
  other: 'Khác'
};

/**
 * Default filters
 */
export const DEFAULT_FUND_FILTERS = {
  page: 1,
  pageSize: 20,
  search: '',
  type: 'all',
  categoryId: null,
  startDate: '',
  endDate: '',
  sortBy: 'createdAt',
  sortDirection: 'desc'
};
