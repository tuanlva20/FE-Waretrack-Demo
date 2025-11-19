import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for promotion management
 */

/**
 * Get promotions list with filters and pagination
 * @param {Object} filters
 * @returns {Promise}
 */
export async function getPromotionList(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1,
      pageSize: filters.pageSize || 10,
      sortBy: filters.sortBy || 'startDate',
      sortDirection: filters.sortDirection || 'desc'
    };

    if (filters.search) params.search = filters.search;
    if (filters.status && filters.status !== 'all') params.status = filters.status;
    if (filters.type && filters.type !== 'all') params.type = filters.type;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await axiosServices.get('/api/promotions/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching promotion list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get promotion detail by ID
 * @param {number} id - Promotion ID
 * @returns {Promise}
 */
export async function getPromotionDetail(id) {
  try {
    const response = await axiosServices.get(`/api/promotions/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching promotion detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new promotion
 * @param {Object} promotionData
 * @returns {Promise}
 */
export async function createPromotion(promotionData) {
  try {
    const response = await axiosServices.post('/api/promotions', promotionData);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating promotion:', parsedError);
    throw parsedError;
  }
}

/**
 * Update promotion
 * @param {number} id - Promotion ID
 * @param {Object} promotionData
 * @returns {Promise}
 */
export async function updatePromotion(id, promotionData) {
  try {
    const response = await axiosServices.put(`/api/promotions/${id}`, promotionData);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating promotion:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete promotion
 * @param {number} id - Promotion ID
 * @returns {Promise}
 */
export async function deletePromotion(id) {
  try {
    const response = await axiosServices.delete(`/api/promotions/${id}`);
    return response.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting promotion:', parsedError);
    throw parsedError;
  }
}

/**
 * Check promotion applicability
 * @param {Object} data - { promotionId, orderItems }
 * @returns {Promise}
 */
export async function checkPromotionApplicability(data) {
  try {
    const response = await axiosServices.post('/api/promotions/check', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error checking promotion:', parsedError);
    throw parsedError;
  }
}
