import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for category management
 */

/**
 * Get categories list with optional search
 * @param {string} search - Optional search term
 * @returns {Promise<Array>}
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
 * Get category detail by ID
 * @param {number} id - Category ID
 * @returns {Promise<Object>}
 */
export async function getCategoryDetail(id) {
  try {
    const response = await axiosServices.get(`/api/category/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching category detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new category
 * @param {Object} data - Category data
 * @returns {Promise<Object>}
 */
export async function createCategory(data) {
  try {
    const response = await axiosServices.post('/api/category/insert', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating category:', parsedError);
    throw parsedError;
  }
}

/**
 * Update existing category
 * @param {number} id - Category ID
 * @param {Object} updates - Category updates
 * @returns {Promise<Object>}
 */
export async function updateCategory(id, updates) {
  try {
    const response = await axiosServices.post('/api/category/update', {
      id,
      ...updates
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating category:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete category
 * @param {number} id - Category ID
 * @returns {Promise<boolean>}
 */
export async function deleteCategory(id) {
  try {
    const response = await axiosServices.post('/api/category/delete', {
      categoryId: id
    });
    return response.data.data.deleted;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting category:', parsedError);
    throw parsedError;
  }
}
