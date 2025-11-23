import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for order management
 */

/**
 * Get orders list with filters and pagination
 * @param {import('../types/order').OrderListFilters} filters
 * @returns {Promise<import('../types/order').OrderListResponse>}
 */
export async function getOrderList(filters = {}) {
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
    if (filters.salesChannel && filters.salesChannel !== 'all') params.salesChannel = filters.salesChannel;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.tabType && filters.tabType !== 'all') params.tabType = filters.tabType;

    const response = await axiosServices.get('/api/orders/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching orders list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get order detail by ID
 * @param {number} id - Order ID
 * @returns {Promise<import('../types/order').Order>}
 */
export async function getOrderDetail(id) {
  try {
    const response = await axiosServices.get(`/api/orders/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching order detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new order
 * @param {import('../types/order').OrderFormData} data
 * @returns {Promise<import('../types/order').Order>}
 */
export async function createOrder(data) {
  try {
    const response = await axiosServices.post('/api/orders/insert', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating order:', parsedError);
    throw parsedError;
  }
}

/**
 * Update existing order
 * @param {number} id
 * @param {Partial<import('../types/order').OrderFormData>} updates
 * @returns {Promise<import('../types/order').Order>}
 */
export async function updateOrder(id, updates) {
  try {
    const response = await axiosServices.post('/api/orders/update', {
      id,
      ...updates
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating order:', parsedError);
    throw parsedError;
  }
}

/**
 * Update order status with workflow data
 * @param {number} id - Order ID
 * @param {import('../types/order').OrderStatusUpdate} statusData
 * @returns {Promise<import('../types/order').Order>}
 */
export async function updateOrderStatus(id, statusData) {
  try {
    const response = await axiosServices.post('/api/orders/update-status', {
      orderId: id,
      ...statusData
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating order status:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete order
 * @param {number} id
 * @returns {Promise<boolean>}
 */
export async function deleteOrder(id) {
  try {
    const response = await axiosServices.post('/api/orders/delete', {
      orderId: id
    });
    return response.data.data.deleted;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting order:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete multiple orders
 * @param {number[]} orderIds - Array of order IDs to delete
 * @returns {Promise<{successfullyDeleted: number[], notFound: number[], totalRequested: number, totalDeleted: number, totalNotFound: number}>}
 */
export async function deleteMultipleOrders(orderIds) {
  try {
    const response = await axiosServices.post('/api/orders/delete-multiple', {
      orderIds
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting multiple orders:', parsedError);
    throw parsedError;
  }
}

/**
 * Get customers list for autocomplete
 * @param {string} search - Optional search term
 * @returns {Promise<import('../types/order').Customer[]>}
 */
export async function getCustomersList(search = '') {
  try {
    const params = {};
    if (search) params.search = search;

    const response = await axiosServices.get('/api/customers/list', { params });
    // API trả về { data: { content: [...] } }
    return response.data.data?.content || [];
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching customers:', parsedError);
    throw parsedError;
  }
}

/**
 * Create new customer
 * @param {import('../types/order').CustomerFormData} data
 * @returns {Promise<import('../types/order').Customer>}
 */
export async function createCustomer(data) {
  try {
    const response = await axiosServices.post('/api/customers/insert', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating customer:', parsedError);
    throw parsedError;
  }
}

/**
 * Search goods for order items
 * @param {string} search - Search term (code or name)
 * @param {number} limit - Maximum results
 * @returns {Promise<import('../types/order').OrderItem[]>}
 */
export async function searchGoods(search = '', limit = 20) {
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
 * Get users list for dropdowns (receivers, creators, drivers)
 * @param {string} role - Optional role filter
 * @returns {Promise<import('../types/order').User[]>}
 */
export async function getUsersList(role = '') {
  try {
    const params = {};
    if (role) params.role = role;

    const response = await axiosServices.get('/api/users/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching users:', parsedError);
    throw parsedError;
  }
}

/**
 * Get price tables list
 * @returns {Promise<Array<{id: number, name: string, isDefault: boolean}>>}
 */
export async function getPriceTablesList() {
  try {
    const response = await axiosServices.get('/api/price-tables/list');
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching price tables:', parsedError);
    throw parsedError;
  }
}

/**
 * Validate order data
 * @param {import('../types/order').OrderFormData} orderData
 * @returns {Object} Validation result
 */
export function validateOrderData(orderData) {
  const errors = [];

  // Kiểm tra customerId hoặc receiverId - ít nhất một trong hai phải có
  if (!orderData.customerId && !orderData.receiverId) {
    errors.push('Phải chọn khách hàng hoặc nhân viên nhận hàng');
  }

  if (!orderData.salesChannel) {
    errors.push('Kênh bán là bắt buộc');
  }

  if (!orderData.items || orderData.items.length === 0) {
    errors.push('Đơn hàng phải có ít nhất một sản phẩm');
  }

  if (orderData.items) {
    orderData.items.forEach((item, index) => {
      if (!item.goodsId) {
        errors.push(`Sản phẩm thứ ${index + 1}: Mã hàng là bắt buộc`);
      }
      if (!item.quantity || item.quantity <= 0) {
        errors.push(`Sản phẩm thứ ${index + 1}: Số lượng phải lớn hơn 0`);
      }
      if (item.unitPrice < 0) {
        errors.push(`Sản phẩm thứ ${index + 1}: Đơn giá không được âm`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Format order data for API submission
 * @param {import('../types/order').OrderFormData} orderData
 * @returns {Object} Formatted order data
 */
export function formatOrderForAPI(orderData) {
  // Auto-generate order code if not provided
  if (!orderData.code || orderData.code.trim() === '') {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    orderData.code = `DH${timestamp}${random}`;
  }

  // Calculate totals
  const totalAmount = orderData.items.reduce((sum, item) => {
    return sum + item.quantity * item.salePrice;
  }, 0);

  const totalQuantity = orderData.items.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  return {
    ...orderData,
    totalAmount,
    totalQuantity,
    status: orderData.status || 'Phiếu tạm',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

/**
 * Loader function for route data loading
 * @returns {Promise<import('../types/order').Order[]>}
 */
export async function orderLoader() {
  try {
    const response = await getOrderList({ page: 1, pageSize: 10 });
    return response.orders;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error loading orders:', parsedError);
    throw parsedError;
  }
}
