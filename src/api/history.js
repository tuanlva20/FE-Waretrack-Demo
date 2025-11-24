import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for order history tracking
 */

/**
 * Get order history list with filters and pagination
 * @param {import('../types/history').HistoryListFilters} filters
 * @returns {Promise<import('../types/history').HistoryListResponse>}
 */
export async function getHistoryList(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1, // Convert 1-based to 0-based for backend
      pageSize: filters.pageSize || 10,
      sortBy: filters.sortBy || 'changedAt',
      sortDirection: filters.sortDirection || 'desc'
    };

    // Add optional filters
    if (filters.search) params.search = filters.search;
    if (filters.orderId) params.orderId = filters.orderId;
    if (filters.orderCode) params.orderCode = filters.orderCode;
    if (filters.changedBy) params.changedBy = filters.changedBy;
    if (filters.actionType && filters.actionType !== 'all') params.actionType = filters.actionType;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await axiosServices.get('/api/orders/history/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching history list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get history detail by ID
 * @param {string} historyId - History record ID
 * @returns {Promise<import('../types/history').HistoryDetail>}
 */
export async function getHistoryDetail(historyId) {
  try {
    const response = await axiosServices.get(`/api/orders/history/${historyId}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching history detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Get order history by order ID
 * @param {string} orderId - Order ID
 * @param {Object} options - Query options
 * @param {number} options.page - Page number (1-based)
 * @param {number} options.pageSize - Page size
 * @param {string} options.sortDirection - Sort direction (asc, desc)
 * @returns {Promise<import('../types/history').OrderHistoryResponse>}
 */
export async function getOrderHistory(orderId, options = {}) {
  try {
    const params = {
      page: (options.page || 1) - 1,
      pageSize: options.pageSize || 20,
      sortDirection: options.sortDirection || 'desc'
    };

    const response = await axiosServices.get(`/api/orders/${orderId}/history`, { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching order history:', parsedError);
    throw parsedError;
  }
}

/**
 * Compare two history versions
 * @param {string} historyId1 - First history record ID
 * @param {string} historyId2 - Second history record ID
 * @returns {Promise<import('../types/history').CompareResult>}
 */
export async function compareHistoryVersions(historyId1, historyId2) {
  try {
    const response = await axiosServices.post('/api/orders/history/compare', {
      historyId1,
      historyId2
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error comparing history versions:', parsedError);
    throw parsedError;
  }
}

/**
 * Restore order from history
 * @param {string} historyId - History record ID to restore from
 * @param {string} reason - Reason for restoration
 * @returns {Promise<import('../types/history').RestoreResult>}
 */
export async function restoreOrderFromHistory(historyId, reason) {
  try {
    const response = await axiosServices.post(`/api/orders/history/${historyId}/restore`, {
      reason,
      confirmRestore: true
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error restoring order from history:', parsedError);
    throw parsedError;
  }
}

/**
 * Export order history to file
 * @param {Object} options - Export options
 * @param {string} options.orderId - Order ID (optional)
 * @param {string} options.format - Export format (excel, pdf)
 * @param {string} options.startDate - Start date (ISO 8601)
 * @param {string} options.endDate - End date (ISO 8601)
 * @param {boolean} options.includeSnapshots - Include snapshots in export
 * @returns {Promise<import('../types/history').ExportResult>}
 */
export async function exportHistory(options = {}) {
  try {
    const response = await axiosServices.post('/api/orders/history/export', {
      orderId: options.orderId,
      format: options.format || 'excel',
      startDate: options.startDate,
      endDate: options.endDate,
      includeSnapshots: options.includeSnapshots || false
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error exporting history:', parsedError);
    throw parsedError;
  }
}

/**
 * Get action type options for filter
 * @returns {Array<{value: string, label: string}>}
 */
export function getActionTypeOptions() {
  return [
    { value: 'all', label: 'Tất cả' },
    { value: 'CREATE', label: 'Tạo mới' },
    { value: 'UPDATE', label: 'Cập nhật' },
    { value: 'STATUS_CHANGE', label: 'Thay đổi trạng thái' },
    { value: 'DELETE', label: 'Xóa' },
    { value: 'RESTORE', label: 'Khôi phục' },
    { value: 'PAYMENT_UPDATE', label: 'Cập nhật thanh toán' }
  ];
}

/**
 * Format action type for display
 * @param {string} actionType - Action type code
 * @returns {string} Formatted action type
 */
export function formatActionType(actionType) {
  const types = {
    CREATE: 'Tạo mới',
    UPDATE: 'Cập nhật',
    STATUS_CHANGE: 'Thay đổi trạng thái',
    DELETE: 'Xóa',
    RESTORE: 'Khôi phục',
    PAYMENT_UPDATE: 'Cập nhật thanh toán'
  };
  return types[actionType] || actionType;
}

/**
 * Get action type color for chip display
 * @param {string} actionType - Action type code
 * @returns {string} MUI color
 */
export function getActionTypeColor(actionType) {
  const colors = {
    CREATE: 'success',
    UPDATE: 'info',
    STATUS_CHANGE: 'warning',
    DELETE: 'error',
    RESTORE: 'secondary',
    PAYMENT_UPDATE: 'primary'
  };
  return colors[actionType] || 'default';
}

/**
 * Format field change for display
 * @param {import('../types/history').FieldChange} change - Field change object
 * @returns {string} Formatted change description
 */
export function formatFieldChange(change) {
  if (!change) return '';

  const { fieldLabel, oldValue, newValue, changeType } = change;

  if (changeType === 'ADDED') {
    return `${fieldLabel}: Thêm "${newValue}"`;
  }

  if (changeType === 'REMOVED') {
    return `${fieldLabel}: Xóa "${oldValue}"`;
  }

  if (changeType === 'MODIFIED') {
    return `${fieldLabel}: "${oldValue}" → "${newValue}"`;
  }

  return `${fieldLabel}: Thay đổi`;
}

/**
 * Loader function for route data loading
 * @returns {Promise<import('../types/history').HistoryRecord[]>}
 */
export async function historyLoader() {
  try {
    const response = await getHistoryList({ page: 1, pageSize: 10 });
    return response.content;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error loading history:', parsedError);
    throw parsedError;
  }
}
