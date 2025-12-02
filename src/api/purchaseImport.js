import { PurchaseImportStatus } from 'types/purchaseImport';
import axios from 'utils/axios';

/**
 * Get list of purchase imports with filters and pagination
 * @param {Object} filters - Filter parameters
 * @returns {Promise<Object>} Response with purchase imports list and pagination info
 */
export const getPurchaseImportList = async (filters = {}) => {
  try {
    const params = {
      page: (filters.page || 1) - 1,
      pageSize: filters.pageSize || 20,
      search: filters.search || '',
      status: filters.status !== 'all' ? filters.status : undefined,
      supplierId: filters.supplierId !== 'all' ? filters.supplierId : undefined,
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      sortBy: filters.sortBy || 'createdAt',
      sortDirection: filters.sortDirection || 'desc'
    };

    const response = await axios.get('/api/purchase-imports/list', { params });
    
    const pageData = response.data.data || {};

    return {
      data: pageData.content || [],
      pagination: {
        page: (pageData.page || 0) + 1,
        pageSize: pageData.pageSize || 20,
        totalPages: pageData.totalPages || 0,
        totalItems: pageData.totalElements || 0
      }
    };
  } catch (error) {
    console.error('Error fetching purchase import list:', error);
    throw error;
  }
};

/**
 * Get purchase import by ID
 * @param {string} id - Purchase import ID
 * @returns {Promise<Object>} Purchase import details
 */
export const getPurchaseImportById = async (id) => {
  try {
    const response = await axios.get(`/purchase-imports/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching purchase import:', error);
    throw error;
  }
};

/**
 * Create new purchase import
 * @param {Object} data - Purchase import data
 * @returns {Promise<Object>} Created purchase import
 */
export const createPurchaseImport = async (data) => {
  try {
    const formattedData = formatPurchaseImportForAPI(data);
    const response = await axios.post('/api/purchase-imports/insert', formattedData);
    return response.data;
  } catch (error) {
    console.error('Error creating purchase import:', error);
    throw error;
  }
};

/**
 * Update purchase import
 * @param {string} id - Purchase import ID
 * @param {Object} data - Updated purchase import data
 * @returns {Promise<Object>} Updated purchase import
 */
export const updatePurchaseImport = async (id, data) => {
  try {
    const formattedData = formatPurchaseImportForAPI(data);
    const response = await axios.put(`/api/purchase-imports/update`, { ...formattedData, id });
    return response.data;
  } catch (error) {
    console.error('Error updating purchase import:', error);
    throw error;
  }
};

/**
 * Complete purchase import (change status to completed)
 * @param {string} id - Purchase import ID
 * @returns {Promise<Object>} Completed purchase import
 */
export const completePurchaseImport = async (id) => {
  try {
    const response = await axios.post(`/api/purchase-imports/${id}/complete`);
    return response.data;
  } catch (error) {
    console.error('Error completing purchase import:', error);
    throw error;
  }
};

/**
 * Delete purchase import
 * @param {string|number} id - Purchase import ID
 * @returns {Promise<Object>} Response data
 */
export const deletePurchaseImport = async (id) => {
  try {
    const response = await axios.delete(`/api/purchase-imports/delete`, {
      params: { id }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting purchase import:', error);
    throw error;
  }
};

/**
 * Search goods for purchase import
 * @param {string} query - Search query
 * @returns {Promise<Array>} List of goods
 */
export const searchGoodsForPurchaseImport = async (query) => {
  try {
    if (!query || query.trim().length < 1) {
      return [];
    }

    const response = await axios.get('/goods/search', {
      params: {
        q: query.trim(),
        limit: 20
      }
    });

    return response.data.data || [];
  } catch (error) {
    console.error('Error searching goods:', error);
    return [];
  }
};

/**
 * Search suppliers
 * @param {string} query - Search query
 * @returns {Promise<Array>} List of suppliers
 */
export const searchSuppliers = async (query = '') => {
  try {
    const response = await axios.get('/suppliers/search', {
      params: {
        q: query.trim(),
        limit: 20
      }
    });

    return response.data.data || [];
  } catch (error) {
    console.error('Error searching suppliers:', error);
    return [];
  }
};

/**
 * Format purchase import data for API
 * @param {Object} data - Raw purchase import data
 * @returns {Object} Formatted purchase import data
 */
export const formatPurchaseImportForAPI = (data) => {
  const formatted = {
    code: data.code || undefined,
    purchaseOrderCode: data.purchaseOrderCode || undefined,
    supplierId: data.supplierId,
    status: data.status || PurchaseImportStatus.TEMPORARY,
    totalAmount: data.totalAmount || 0,
    discount: data.discount || 0,
    supplierPayable: data.supplierPayable || 0,
    importCost: data.importCost || 0,
    otherCost: data.otherCost || 0,
    notes: data.notes || '',
    importDate: data.importDate || new Date().toISOString(),
    items: (data.items || []).map(item => {
      const formattedItem = {
        goodsId: item.goodsId,
        goodsCode: item.goodsCode,
        goodsName: item.goodsName,
        unitName: item.unitName,
        conversionRate: item.conversionRate != null ? item.conversionRate : 1,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discount: item.discount || 0,
        amount: item.amount,
        note: item.note || ''
      };
      
      // Include item id for existing items (for update operations)
      if (item.id) {
        formattedItem.id = item.id;
      }
      
      return formattedItem;
    })
  };
  
  return formatted;
};

/**
 * Validate purchase import data
 * @param {Object} data - Purchase import data to validate
 * @returns {Object} Validation result {isValid: boolean, errors: array}
 */
export const validatePurchaseImportData = (data) => {
  const errors = [];

  if (!data.supplierId) {
    errors.push('Vui lòng chọn nhà cung cấp');
  }

  if (!data.items || data.items.length === 0) {
    errors.push('Vui lòng chọn ít nhất một sản phẩm');
  }

  if (data.items && data.items.length > 0) {
    data.items.forEach((item, index) => {
      if (!item.quantity || item.quantity <= 0) {
        errors.push(`Sản phẩm "${item.goodsName}": số lượng phải lớn hơn 0`);
      }
      if (!item.unitPrice || item.unitPrice < 0) {
        errors.push(`Sản phẩm "${item.goodsName}": đơn giá không hợp lệ`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export default {
  getPurchaseImportList,
  getPurchaseImportById,
  createPurchaseImport,
  updatePurchaseImport,
  completePurchaseImport,
  deletePurchaseImport,
  searchGoodsForPurchaseImport,
  searchSuppliers,
  formatPurchaseImportForAPI,
  validatePurchaseImportData
};
