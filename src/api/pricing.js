import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for goods pricing management
 */

/**
 * Lấy danh sách hàng hóa cho bảng giá
 * @param {Object} filters - Bộ lọc
 * @param {string} filters.search - Tìm kiếm theo mã hàng hoặc tên hàng
 * @param {number} filters.categoryId - ID nhóm hàng
 * @param {number} filters.brandId - ID thương hiệu
 * @param {number} filters.page - Trang hiện tại
 * @param {number} filters.pageSize - Số item trên trang
 * @param {string} filters.sortBy - Sắp xếp theo field
 * @param {string} filters.sortDirection - Hướng sắp xếp
 * @returns {Promise<Object>} - Danh sách hàng hóa và pagination
 */
export async function getPricingList(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1, // Convert 1-based to 0-based for backend
      pageSize: filters.pageSize || 10,
      sortBy: filters.sortBy || 'name',
      sortDirection: filters.sortDirection || 'asc'
    };

    // Add optional filters
    if (filters.search) params.search = filters.search;
    if (filters.categoryId && filters.categoryId !== 'all') params.categoryId = filters.categoryId;
    if (filters.brandId && filters.brandId !== 'all') params.brandId = filters.brandId;

    const response = await axiosServices.get('/api/goods/pricing/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching pricing list:', parsedError);
    throw parsedError;
  }
}

/**
 * Cập nhật giá hàng hóa (single hoặc bulk)
 * @param {Array} updates - Danh sách cập nhật giá
 * @param {Object} bulkUpdate - Thông tin bulk update (optional)
 * @returns {Promise<Object>} - Kết quả cập nhật
 */
export async function updateGoodsPrices(updates, bulkUpdate = null) {
  try {
    const requestData = { updates };
    if (bulkUpdate) {
      requestData.bulkUpdate = bulkUpdate;
    }

    const response = await axiosServices.post('/api/goods/pricing/update', requestData);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating goods prices:', parsedError);
    throw parsedError;
  }
}

/**
 * Lấy lịch sử thay đổi giá
 * @param {Object} filters - Bộ lọc
 * @param {number} filters.goodsId - ID hàng hóa
 * @param {string} filters.priceType - Loại giá
 * @param {string} filters.startDate - Ngày bắt đầu
 * @param {string} filters.endDate - Ngày kết thúc
 * @param {number} filters.page - Trang hiện tại
 * @param {number} filters.pageSize - Số item trên trang
 * @returns {Promise<Object>} - Lịch sử thay đổi giá
 */
export async function getPriceHistory(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1,
      pageSize: filters.pageSize || 10
    };

    // Add optional filters
    if (filters.goodsId) params.goodsId = filters.goodsId;
    if (filters.priceType) params.priceType = filters.priceType;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await axiosServices.get('/api/goods/pricing/history', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching price history:', parsedError);
    throw parsedError;
  }
}

/**
 * Validate price update data
 * @param {Array} updates - Danh sách cập nhật
 * @returns {Object} - Validation result
 */
export function validatePriceUpdates(updates) {
  const errors = [];

  if (!Array.isArray(updates) || updates.length === 0) {
    errors.push('Danh sách cập nhật không được để trống');
    return { isValid: false, errors };
  }

  const validPriceTypes = ['costPrice', 'salePrice', 'exportPrice'];

  updates.forEach((update, index) => {
    if (!update.goodsId || typeof update.goodsId !== 'number') {
      errors.push(`Hàng hóa thứ ${index + 1}: ID hàng hóa không hợp lệ`);
    }

    if (!validPriceTypes.includes(update.priceType)) {
      errors.push(`Hàng hóa thứ ${index + 1}: Loại giá không hợp lệ`);
    }

    if (typeof update.newValue !== 'number' || update.newValue < 0) {
      errors.push(`Hàng hóa thứ ${index + 1}: Giá trị giá phải là số dương`);
    }

    if (update.newValue > 999999999999999) {
      errors.push(`Hàng hóa thứ ${index + 1}: Giá trị giá quá lớn`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Format price update data for API
 * @param {Object} editedPrices - Dữ liệu giá đã chỉnh sửa
 * @param {Array} originalData - Dữ liệu gốc
 * @returns {Array} - Formatted updates
 */
export function formatPriceUpdates(editedPrices, originalData) {
  const updates = [];

  Object.keys(editedPrices).forEach((goodsId) => {
    const goods = originalData.find((item) => item.id === parseInt(goodsId));
    if (!goods) return;

    Object.keys(editedPrices[goodsId]).forEach((priceType) => {
      const newValue = editedPrices[goodsId][priceType];
      const oldValue = goods[priceType] || 0;

      updates.push({
        goodsId: parseInt(goodsId),
        priceType,
        newValue,
        oldValue
      });
    });
  });

  return updates;
}
