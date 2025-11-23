import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for inventory check management
 */

/**
 * Get inventory checks list with filters and pagination
 * @param {import('../types/inventoryCheck').InventoryCheckListFilters} filters
 * @returns {Promise<import('../types/inventoryCheck').InventoryCheckListResponse>}
 */
export async function getInventoryCheckList(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1, // Convert 1-based to 0-based for backend
      pageSize: filters.pageSize || 10,
      sortBy: filters.sortBy || 'createdAt',
      sortDirection: filters.sortDirection || 'desc'
    };

    // Add optional filters
    if (filters.search) params.search = filters.search;
    if (filters.status && filters.status !== 'all') params.status = filters.status;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await axiosServices.get('/api/inventory-checks/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching inventory checks list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get inventory check detail by ID
 * @param {number} id - Inventory check ID
 * @returns {Promise<import('../types/inventoryCheck').InventoryCheck>}
 */
export async function getInventoryCheckDetail(id) {
  try {
    const response = await axiosServices.get(`/api/inventory-checks/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching inventory check detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new inventory check
 * @param {import('../types/inventoryCheck').InventoryCheckFormData} data
 * @returns {Promise<import('../types/inventoryCheck').InventoryCheck>}
 */
export async function createInventoryCheck(data) {
  try {
    const response = await axiosServices.post('/api/inventory-checks/insert', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating inventory check:', parsedError);
    throw parsedError;
  }
}

/**
 * Update existing inventory check
 * @param {number} id
 * @param {Partial<import('../types/inventoryCheck').InventoryCheckFormData>} updates
 * @returns {Promise<import('../types/inventoryCheck').InventoryCheck>}
 */
export async function updateInventoryCheck(id, updates) {
  try {
    const response = await axiosServices.post('/api/inventory-checks/update', {
      id,
      ...updates
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating inventory check:', parsedError);
    throw parsedError;
  }
}

/**
 * Balance inventory check (change status to BALANCED)
 * @param {number} id - Inventory check ID
 * @returns {Promise<import('../types/inventoryCheck').InventoryCheck>}
 */
export async function balanceInventoryCheck(id) {
  try {
    const response = await axiosServices.post('/api/inventory-checks/balance', {
      id
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error balancing inventory check:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete inventory check
 * @param {number} id
 * @returns {Promise<boolean>}
 */
export async function deleteInventoryCheck(id) {
  try {
    const response = await axiosServices.post('/api/inventory-checks/delete', {
      id
    });
    return response.data.data.deleted;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting inventory check:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete multiple inventory checks
 * @param {number[]} ids - Array of inventory check IDs to delete
 * @returns {Promise<{successfullyDeleted: number[], notFound: number[], totalRequested: number, totalDeleted: number, totalNotFound: number}>}
 */
export async function deleteMultipleInventoryChecks(ids) {
  try {
    const response = await axiosServices.post('/api/inventory-checks/delete-multiple', {
      ids
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting multiple inventory checks:', parsedError);
    throw parsedError;
  }
}

/**
 * Search goods for inventory check
 * @param {string} search - Search term (code or name)
 * @param {number} limit - Maximum results
 * @returns {Promise<Array<{id: number, code: string, name: string, unitName: string, stock: number, costPrice: number}>>}
 */
export async function searchGoodsForInventoryCheck(search = '', limit = 20) {
  try {
    const params = {
      search,
      limit,
      includeStock: true,
      includePricing: true
    };

    const response = await axiosServices.get('/api/goods/search', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error searching goods:', parsedError);
    throw parsedError;
  }
}

/**
 * Validate inventory check data
 * @param {import('../types/inventoryCheck').InventoryCheckFormData} data
 * @returns {Object} Validation result
 */
export function validateInventoryCheckData(data) {
  const errors = [];

  if (!data.items || data.items.length === 0) {
    errors.push('Phiếu kiểm kho phải có ít nhất một sản phẩm');
  }

  if (data.items) {
    data.items.forEach((item, index) => {
      if (!item.goodsId) {
        errors.push(`Sản phẩm thứ ${index + 1}: Mã hàng là bắt buộc`);
      }
      if (item.actualStock === null || item.actualStock === undefined) {
        errors.push(`Sản phẩm thứ ${index + 1}: Số lượng thực tế là bắt buộc`);
      }
      if (item.actualStock < 0) {
        errors.push(`Sản phẩm thứ ${index + 1}: Số lượng thực tế không được âm`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Format inventory check data for API submission
 * @param {import('../types/inventoryCheck').InventoryCheckFormData} data
 * @returns {Object} Formatted inventory check data
 */
export function formatInventoryCheckForAPI(data) {
  // Auto-generate code if not provided
  if (!data.code || data.code.trim() === '') {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    data.code = `KK${timestamp}${random}`;
  }

  // Calculate totals
  const totalSystemStock = data.items.reduce((sum, item) => sum + (item.systemStock || 0), 0);
  const totalActualStock = data.items.reduce((sum, item) => sum + (item.actualStock || 0), 0);
  const totalDifferenceStock = totalActualStock - totalSystemStock;
  const totalDifferenceValue = data.items.reduce((sum, item) => {
    const diff = (item.actualStock || 0) - (item.systemStock || 0);
    return sum + diff * (item.unitPrice || 0);
  }, 0);

  return {
    ...data,
    totalSystemStock,
    totalActualStock,
    totalDifferenceStock,
    totalDifferenceValue,
    status: 'Phiếu tạm',
    createdAt: new Date().toISOString()
  };
}
