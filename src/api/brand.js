import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for brand management
 */

/**
 * Get brands list with optional search
 * @param {string} search - Optional search term
 * @returns {Promise<Array>}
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
 * Get brand detail by ID
 * @param {number} id - Brand ID
 * @returns {Promise<Object>}
 */
export async function getBrandDetail(id) {
  try {
    const response = await axiosServices.get(`/api/brand/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching brand detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new brand
 * @param {Object} data - Brand data
 * @returns {Promise<Object>}
 */
export async function createBrand(data) {
  try {
    const response = await axiosServices.post('/api/brand/insert', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating brand:', parsedError);
    throw parsedError;
  }
}

/**
 * Update existing brand
 * @param {number} id - Brand ID
 * @param {Object} updates - Brand updates
 * @returns {Promise<Object>}
 */
export async function updateBrand(id, updates) {
  try {
    const response = await axiosServices.post('/api/brand/update', {
      id,
      ...updates
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating brand:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete brand
 * @param {number} id - Brand ID
 * @returns {Promise<boolean>}
 */
export async function deleteBrand(id) {
  try {
    const response = await axiosServices.post('/api/brand/delete', {
      brandId: id
    });
    return response.data.data.deleted;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting brand:', parsedError);
    throw parsedError;
  }
}
