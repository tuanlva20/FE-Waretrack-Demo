import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for fund management (Sổ quỹ)
 */

/**
 * Get fund transactions list with filters and pagination
 * @param {Object} filters - Filter options
 * @returns {Promise<Object>}
 */
export async function getFundTransactionsList(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1, // Convert 1-based to 0-based for backend
      pageSize: filters.pageSize || 20,
      sortBy: filters.sortBy || 'createdAt',
      sortDirection: filters.sortDirection || 'desc'
    };

    // Add optional filters
    if (filters.search) params.search = filters.search;
    if (filters.type && filters.type !== 'all') params.type = filters.type;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await axiosServices.get('/api/fund/transactions/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching fund transactions list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get fund statistics
 * @param {Object} params - Query parameters
 * @param {string} params.startDate - Start date (ISO format)
 * @param {string} params.endDate - End date (ISO format)
 * @returns {Promise<Object>}
 */
export async function getFundStatistics(params = {}) {
  try {
    const queryParams = {};
    
    // Only include date params if they exist, otherwise send empty params 
    // so backend will calculate summary for the whole system
    if (params?.startDate) queryParams.startDate = params.startDate;
    if (params?.endDate) queryParams.endDate = params.endDate;

    const response = await axiosServices.get('/api/fund/transactions/summary', { params: queryParams });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching fund statistics:', parsedError);
    throw parsedError;
  }
}

/**
 * Get fund transaction detail by ID
 * @param {number} id - Transaction ID
 * @returns {Promise<Object>}
 */
export async function getFundTransactionDetail(id) {
  try {
    const response = await axiosServices.get(`/api/fund/transactions/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching fund transaction detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new receipt transaction (Phiếu thu)
 * @param {Object} data - Receipt data
 * @returns {Promise<Object>}
 */
export async function createReceipt(data) {
  try {
    const response = await axiosServices.post('/api/fund/transactions/receipt', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating receipt:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new payment transaction (Phiếu chi)
 * @param {Object} data - Payment data
 * @returns {Promise<Object>}
 */
export async function createPayment(data) {
  try {
    const response = await axiosServices.post('/api/fund/transactions/payment', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating payment:', parsedError);
    throw parsedError;
  }
}

/**
 * Update existing fund transaction
 * @param {number} id - Transaction ID
 * @param {Object} updates - Update data
 * @returns {Promise<Object>}
 */
export async function updateFundTransaction(id, updates) {
  try {
    const response = await axiosServices.post('/api/fund/transactions/update', {
      id,
      ...updates
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating fund transaction:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete fund transaction
 * @param {number} id - Transaction ID
 * @returns {Promise<boolean>}
 */
export async function deleteFundTransaction(id) {
  try {
    const response = await axiosServices.post('/api/fund/transactions/delete', {
      transactionId: id
    });
    return response.data.data.deleted;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting fund transaction:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete multiple fund transactions
 * @param {number[]} transactionIds - Array of transaction IDs to delete
 * @returns {Promise<Object>}
 */
export async function deleteMultipleFundTransactions(transactionIds) {
  try {
    const response = await axiosServices.post('/api/fund/transactions/delete-multiple', {
      transactionIds
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting multiple fund transactions:', parsedError);
    throw parsedError;
  }
}

/**
 * Get receipt categories list (Loại thu)
 * @returns {Promise<Array>}
 */
export async function getReceiptCategories() {
  try {
    const response = await axiosServices.get('/api/fund/categories/receipt');
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching receipt categories:', parsedError);
    throw parsedError;
  }
}

/**
 * Get payment categories list (Loại chi)
 * @returns {Promise<Array>}
 */
export async function getPaymentCategories() {
  try {
    const response = await axiosServices.get('/api/fund/categories/payment');
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching payment categories:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new category
 * @param {Object} data - Category data
 * @returns {Promise<Object>}
 */
export async function createFundCategory(data) {
  try {
    const response = await axiosServices.post('/api/fund/categories/insert', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating fund category:', parsedError);
    throw parsedError;
  }
}

/**
 * Search persons (customers/suppliers) for autocomplete
 * @param {string} search - Search term
 * @param {string} type - Person type: 'customer', 'supplier', 'all'
 * @param {number} limit - Maximum results
 * @returns {Promise<Array>}
 */
export async function searchPersons(search = '', type = 'all', limit = 20) {
  try {
    const params = { limit };
    if (search) params.search = search;
    if (type && type !== 'all') params.type = type;

    const response = await axiosServices.get('/api/fund/persons/search', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error searching persons:', parsedError);
    throw parsedError;
  }
}

/**
 * Validate fund transaction data
 * @param {Object} transactionData - Transaction data to validate
 * @param {string} type - Transaction type: 'receipt' or 'payment'
 * @returns {Object} Validation result
 */
export function validateFundTransaction(transactionData, type) {
  const errors = [];

  if (!transactionData.transactionDate) {
    errors.push('Thời gian giao dịch là bắt buộc');
  }

  // if (!transactionData.categoryId) {
  //   errors.push(`Loại ${type === 'receipt' ? 'thu' : 'chi'} là bắt buộc`);
  // }

  if (!transactionData.amount || transactionData.amount <= 0) {
    errors.push('Số tiền phải lớn hơn 0');
  }

  if (!transactionData.employeeId) {
    errors.push(`Nhân viên ${type === 'receipt' ? 'thu' : 'chi'} là bắt buộc`);
  }

  if (!transactionData.personType) {
    errors.push('Đối tượng là bắt buộc');
  }

  if (transactionData.personType !== 'OTHER' && !transactionData.personId) {
    errors.push(`Người ${type === 'receipt' ? 'nộp' : 'nhận'} là bắt buộc`);
  }

  if (transactionData.notes && transactionData.notes.length > 500) {
    errors.push('Ghi chú không được vượt quá 500 ký tự');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Format transaction data for API submission
 * @param {Object} transactionData - Transaction data
 * @param {string} type - Transaction type: 'receipt' or 'payment'
 * @returns {Object} Formatted transaction data
 */
export function formatTransactionForAPI(transactionData, type) {
  // Auto-generate code if not provided
  if (!transactionData.code || transactionData.code.trim() === '') {
    const timestamp = Date.now().toString().slice(-7);
    const random = Math.random().toString(10).substring(2, 5);
    const prefix = type === 'receipt' ? 'TTH' : 'TCH';
    transactionData.code = `${prefix}${timestamp}${random}`;
  }

  // Convert transactionDate to ISO string if it's a Date object
  const transactionDate = transactionData.transactionDate instanceof Date 
    ? transactionData.transactionDate.toISOString() 
    : transactionData.transactionDate;

  return {
    ...transactionData,
    transactionDate,
    type,
    isAccountingConfirmed: transactionData.isAccountingConfirmed || false
  };
}

/**
 * Format currency for display
 * @param {number} amount - Amount in VND
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  if (!amount && amount !== 0) return '0';
  return new Intl.NumberFormat('vi-VN').format(amount);
}

/**
 * Parse currency string to number
 * @param {string} currencyString - Currency string
 * @returns {number} Amount as number
 */
export function parseCurrency(currencyString) {
  if (!currencyString) return 0;
  return parseInt(currencyString.toString().replace(/[^0-9]/g, ''), 10) || 0;
}
