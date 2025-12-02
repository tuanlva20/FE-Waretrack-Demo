// Return API endpoints

import axios from 'utils/axios';

const API_URL = '/api/returns';

/**
 * Get list of returns with filters
 * @param {Object} filters - Filter parameters
 * @returns {Promise} Return data with pagination
 */
export const getReturnList = async (filters = {}) => {
  try {
    // Map FE filter names to BE parameter names
    const params = {
      search: filters.search || undefined,
      status: filters.status && filters.status !== 'all' ? filters.status : undefined,
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      page: (filters.page || 1) - 1, // BE uses 0-based pagination
      pageSize: filters.pageSize || 10,
      sortBy: filters.sortBy || 'createdAt',
      sortDirection: filters.sortDirection || 'desc'
    };

    // Remove undefined values
    Object.keys(params).forEach(key => {
      if (params[key] === undefined) {
        delete params[key];
      }
    });

    const response = await axios.get(`${API_URL}/list`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching returns:', error);
    throw error;
  }
};

/**
 * Get return details by ID
 * @param {number} id - Return ID
 * @returns {Promise} Return details
 */
export const getReturnById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching return details:', error);
    throw error;
  }
};

/**
 * Create a new return
 * @param {Object} returnData - Return data
 * @returns {Promise} Created return
 */
export const createReturn = async (returnData) => {
  try {
    const response = await axios.post(API_URL, returnData);
    return response.data;
  } catch (error) {
    console.error('Error creating return:', error);
    throw error;
  }
};

/**
 * Get invoice details for return processing
 * @param {number} invoiceId - Invoice ID
 * @returns {Promise} Invoice details with returnable items
 */
export const getInvoiceForReturn = async (invoiceId) => {
  try {
    const response = await axios.get(`/api/v1/invoices/${invoiceId}/for-return`);
    return response.data;
  } catch (error) {
    console.error('Error fetching invoice for return:', error);
    throw error;
  }
};

/**
 * Get return statistics
 * @param {Object} params - Query parameters
 * @returns {Promise} Return statistics
 */
export const getReturnStatistics = async (params = {}) => {
  try {
    const response = await axios.get(`${API_URL}/statistics`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching return statistics:', error);
    throw error;
  }
};

/**
 * Update an existing return
 * @param {number} id - Return ID
 * @param {Object} returnData - Updated return data
 * @returns {Promise} Updated return
 */
export const updateReturn = async (id, returnData) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, returnData);
    return response.data;
  } catch (error) {
    console.error('Error updating return:', error);
    throw error;
  }
};

/**
 * Delete a return
 * @param {number} id - Return ID
 * @returns {Promise}
 */
export const deleteReturn = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting return:', error);
    throw error;
  }
};

/**
 * Validate return data before submission
 * @param {Object} returnData - Return data to validate
 * @returns {Object} Validation result
 */
export const validateReturnData = (returnData) => {
  const errors = [];

  // Validate customer
  if (!returnData.customerId) {
    errors.push('Khách hàng là bắt buộc');
  }

  // Validate items
  if (!returnData.items || returnData.items.length === 0) {
    errors.push('Phải có ít nhất một sản phẩm để trả');
  }

  // Validate return quantities
  returnData.items?.forEach((item, index) => {
    if (item.returnQuantity <= 0) {
      errors.push(`Sản phẩm ${item.goodsName}: Số lượng trả phải lớn hơn 0`);
    }

    if (item.quantity && item.returnQuantity > item.quantity) {
      errors.push(`Sản phẩm ${item.goodsName}: Số lượng trả không được vượt quá số lượng đã mua`);
    }
  });

  // Validate amounts
  if (returnData.discountAmount < 0) {
    errors.push('Giảm giá không được âm');
  }

  if (returnData.returnFeeAmount < 0) {
    errors.push('Phí trả hàng không được âm');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Format return data for API submission
 * @param {Object} returnData - Return data
 * @returns {Object} Formatted return data
 */
export const formatReturnForAPI = (returnData) => {
  return {
    code: returnData.code || '',
    invoiceId: returnData.invoiceId || null,
    invoiceCode: returnData.invoiceCode || null,
    customerId: returnData.customerId,
    notes: returnData.notes || '',
    discountAmount: parseFloat(returnData.discountAmount) || 0,
    returnFeeAmount: parseFloat(returnData.returnFeeAmount) || 0,
    totalAmount: parseFloat(returnData.totalAmount) || 0,
    finalTotal: parseFloat(returnData.finalTotal) || 0,
    items: returnData.items.map((item) => ({
      goodsId: item.goodsId,
      goodsCode: item.goodsCode,
      goodsName: item.goodsName,
      returnQuantity: parseInt(item.returnQuantity) || 0,
      unitPrice: parseFloat(item.unitPrice) || 0,
      salePrice: parseFloat(item.salePrice) || 0,
      returnTotalPrice: parseFloat(item.returnTotalPrice) || 0,
      unitName: item.unitName || ''
    }))
  };
};
