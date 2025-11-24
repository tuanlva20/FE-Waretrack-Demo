/**
 * @fileoverview TypeScript-style JSDoc types for Order History Tracking System
 */

/**
 * @typedef {Object} HistoryRecord
 * @property {string} id - History record ID
 * @property {string} orderId - Order ID
 * @property {string} orderCode - Order code
 * @property {string} actionType - Action type (CREATE, UPDATE, DELETE, STATUS_CHANGE, RESTORE, PAYMENT_UPDATE)
 * @property {string} changedAt - Change timestamp (ISO 8601)
 * @property {HistoryUser} changedBy - User who made the change
 * @property {string} changesSummary - Summary of changes
 * @property {string[]} fieldsChanged - List of changed field names
 * @property {boolean} hasSnapshot - Whether snapshot data is available
 */

/**
 * @typedef {Object} HistoryDetail
 * @property {string} id - History record ID
 * @property {string} orderId - Order ID
 * @property {string} orderCode - Order code
 * @property {string} actionType - Action type
 * @property {string} changedAt - Change timestamp (ISO 8601)
 * @property {HistoryUser} changedBy - User who made the change
 * @property {string} changesSummary - Summary of changes
 * @property {string} ipAddress - IP address of the user
 * @property {string} userAgent - User agent string
 * @property {FieldChange[]} changes - Detailed list of field changes
 * @property {Object} snapshotBefore - Order snapshot before change
 * @property {Object} snapshotAfter - Order snapshot after change
 * @property {Object} metadata - Additional metadata
 */

/**
 * @typedef {Object} HistoryUser
 * @property {string} id - User ID
 * @property {string} name - User name
 * @property {string} email - User email
 * @property {string} role - User role
 */

/**
 * @typedef {Object} FieldChange
 * @property {string} field - Field name (can be nested path like "items[0].quantity")
 * @property {string} fieldLabel - Display label for the field
 * @property {any} oldValue - Old value
 * @property {any} newValue - New value
 * @property {string} changeType - Change type (ADDED, MODIFIED, REMOVED)
 */

/**
 * @typedef {Object} HistoryListFilters
 * @property {number} page - Page number (1-based)
 * @property {number} pageSize - Items per page
 * @property {string} sortBy - Sort field (changedAt, orderCode, etc.)
 * @property {string} sortDirection - Sort direction (asc, desc)
 * @property {string} search - Search term (order code, user name)
 * @property {string} orderId - Filter by order ID
 * @property {string} orderCode - Filter by order code
 * @property {string} changedBy - Filter by user ID
 * @property {string} actionType - Filter by action type
 * @property {string} startDate - Start date filter (ISO 8601)
 * @property {string} endDate - End date filter (ISO 8601)
 */

/**
 * @typedef {Object} HistoryListResponse
 * @property {HistoryRecord[]} content - List of history records
 * @property {number} page - Current page (0-based)
 * @property {number} pageSize - Items per page
 * @property {number} totalElements - Total number of items
 * @property {number} totalPages - Total number of pages
 * @property {boolean} isFirst - Is first page
 * @property {boolean} isLast - Is last page
 */

/**
 * @typedef {Object} OrderHistoryResponse
 * @property {string} orderId - Order ID
 * @property {string} orderCode - Order code
 * @property {string} currentStatus - Current order status
 * @property {HistoryRecord[]} history - List of history records for this order
 * @property {number} totalChanges - Total number of changes
 */

/**
 * @typedef {Object} CompareVersion
 * @property {string} historyId - History record ID
 * @property {string} changedAt - Change timestamp
 * @property {string} changedBy - User name who made the change
 */

/**
 * @typedef {Object} FieldDifference
 * @property {string} field - Field name
 * @property {string} fieldLabel - Display label
 * @property {any} value1 - Value in version 1
 * @property {any} value2 - Value in version 2
 */

/**
 * @typedef {Object} CompareResult
 * @property {CompareVersion} version1 - First version info
 * @property {CompareVersion} version2 - Second version info
 * @property {FieldDifference[]} differences - List of differences
 */

/**
 * @typedef {Object} RestoreResult
 * @property {string} orderId - Order ID
 * @property {string} orderCode - Order code
 * @property {string} restoredToVersion - History ID restored to
 * @property {string} restoredAt - Restoration timestamp
 * @property {HistoryUser} restoredBy - User who performed restoration
 * @property {string} newHistoryId - New history record ID created for restoration
 */

/**
 * @typedef {Object} ExportOptions
 * @property {string} orderId - Order ID (optional)
 * @property {string} format - Export format (excel, pdf)
 * @property {string} startDate - Start date (ISO 8601)
 * @property {string} endDate - End date (ISO 8601)
 * @property {boolean} includeSnapshots - Include snapshot data
 */

/**
 * @typedef {Object} ExportResult
 * @property {string} fileUrl - URL to download the exported file
 * @property {string} fileName - File name
 * @property {number} fileSize - File size in bytes
 * @property {string} expiresAt - Expiration timestamp for the download link
 */

/**
 * Action type constants
 */
export const ACTION_TYPES = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  STATUS_CHANGE: 'STATUS_CHANGE',
  RESTORE: 'RESTORE',
  PAYMENT_UPDATE: 'PAYMENT_UPDATE'
};

/**
 * Change type constants
 */
export const CHANGE_TYPES = {
  ADDED: 'ADDED',
  MODIFIED: 'MODIFIED',
  REMOVED: 'REMOVED'
};

/**
 * Export format constants
 */
export const EXPORT_FORMATS = {
  EXCEL: 'excel',
  PDF: 'pdf'
};
