import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for goods (hàng hóa) management
 */

/**
 * Upload image for goods
 * @param {File} file - Image file to upload
 * @returns {Promise<{imageUrl: string}>}
 */
export async function uploadGoodsImage(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosServices.post('/api/goods/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error uploading image:', parsedError);
    throw parsedError;
  }
}

/**
 * Loader function for route data loading
 * @returns {Promise<import('../types/goods').Goods[]>}
 */
export async function goodsLoader() {
  try {
    const response = await getGoodsList({ page: 1, pageSize: 10 });
    return response.goods;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error loading goods:', parsedError);
    throw parsedError;
  }
}

/**
 * Get goods list with filters and pagination
 * @param {import('../types/goods').GoodsListFilters} filters
 * @returns {Promise<import('../types/goods').GoodsListResponse>}
 */
export async function getGoodsList(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1, // Convert 1-based to 0-based for backend
      pageSize: filters.pageSize || 10,
      sortBy: filters.sortBy || 'createdAt',
      sortDirection: filters.sortDirection || 'desc'
    };

    // Add optional filters
    if (filters.search) params.search = filters.search;
    if (filters.categoryId && filters.categoryId !== 'all') params.categoryId = filters.categoryId;
    if (filters.brandId && filters.brandId !== 'all') params.brandId = filters.brandId;

    const response = await axiosServices.get('/api/goods/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching goods list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get goods detail by ID
 * @param {number} id - Goods ID
 * @returns {Promise<import('../types/goods').Goods>}
 */
export async function getGoodsDetail(id) {
  try {
    const response = await axiosServices.get(`/api/goods/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching goods detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new goods
 * @param {import('../types/goods').GoodsFormData} data
 * @returns {Promise<import('../types/goods').Goods>}
 */
export async function createGoods(data) {
  try {
    const response = await axiosServices.post('/api/goods/insert', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating goods:', parsedError);
    throw parsedError;
  }
}

/**
 * Update existing goods
 * @param {number} id
 * @param {Partial<import('../types/goods').GoodsFormData>} updates
 * @returns {Promise<import('../types/goods').Goods>}
 */
export async function updateGoods(id, updates) {
  try {
    const response = await axiosServices.post('/api/goods/update', {
      id,
      ...updates
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating goods:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete goods
 * @param {number} id
 * @returns {Promise<boolean>}
 */
export async function deleteGoods(id) {
  try {
    const response = await axiosServices.post('/api/goods/delete', {
      goodsId: id
    });
    return response.data.data.deleted;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting goods:', parsedError);
    throw parsedError;
  }
}

/**
 * Import goods from Excel/CSV file
 * @param {File} file
 * @returns {Promise<import('../types/goods').ImportResult>}
 */
export async function importGoods(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosServices.post('/api/goods/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return {
      imported: response.data.data.successCount,
      failed: response.data.data.failedCount,
      errors: response.data.data.errors || []
    };
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error importing goods:', parsedError);
    throw parsedError;
  }
}

/**
 * Download Excel template for import
 * @returns {Promise<Blob>}
 */
export async function downloadTemplate() {
  try {
    const response = await axiosServices.get('/api/goods/template', {
      responseType: 'blob',
      headers: {
        Accept: 'application/octet-stream'
      }
    });

    // Return the blob with proper filename
    return new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error downloading template:', parsedError);
    throw parsedError;
  }
}

/**
 * Get categories list for dropdown
 * @param {string} search - Optional search term
 * @returns {Promise<import('../types/goods').Category[]>}
 */
export async function getCategoriesList(search = '') {
  try {
    const params = {};
    if (search) params.search = search;

    const response = await axiosServices.get('/api/category/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching categories:', parsedError);
    throw parsedError;
  }
}

/**
 * Get brands list for dropdown
 * @param {string} search - Optional search term
 * @returns {Promise<import('../types/goods').Brand[]>}
 */
export async function getBrandsList(search = '') {
  try {
    const params = {};
    if (search) params.search = search;

    const response = await axiosServices.get('/api/brand/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching brands:', parsedError);
    throw parsedError;
  }
}

/**
 * Get all active units for dropdown
 * @returns {Promise<import('../types/goods').Unit[]>}
 */
export async function getAllUnits() {
  try {
    const response = await axiosServices.get('/api/units/all');
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching units:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete multiple goods
 * @param {number[]} goodsIds - Array of goods IDs to delete
 * @returns {Promise<{successfullyDeleted: number[], notFound: number[], totalRequested: number, totalDeleted: number, totalNotFound: number}>}
 */
export async function deleteMultipleGoods(goodsIds) {
  try {
    const response = await axiosServices.post('/api/goods/delete-multiple', {
      goodsIds
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting multiple goods:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new unit
 * @param {import('../types/goods').UnitFormData} data
 * @returns {Promise<import('../types/goods').Unit>}
 */
export async function createUnit(data) {
  try {
    const response = await axiosServices.post('/api/units', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating unit:', parsedError);
    throw parsedError;
  }
}

/**
 * Search goods for inventory check, promotion, etc.
 * @param {string} search - Search term (code or name)
 * @param {number} limit - Maximum number of results (default: 50)
 * @returns {Promise<import('../types/goods').Goods[]>}
 */
export async function searchGoodsForInventoryCheck(search, limit = 50) {
  try {
    if (!search || search.trim().length < 2) {
      return [];
    }

    const response = await axiosServices.get('/api/goods/search', {
      params: {
        search: search.trim(),
        limit,
        includeStock: true,
        includePricing: true
      }
    });

    return response.data.data || [];
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error searching goods:', parsedError);
    return [];
  }
}
