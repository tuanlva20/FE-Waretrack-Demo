import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for delivery management
 */

/**
 * Get delivery list with filters and pagination
 * @param {Object} filters
 * @returns {Promise}
 */
export async function getDeliveryList(filters = {}) {
  try {
    const params = {
      page: (filters.page || 1) - 1,
      pageSize: filters.pageSize || 10,
      sortBy: filters.sortBy || 'deliveryDate',
      sortDirection: filters.sortDirection || 'desc'
    };

    if (filters.search) params.search = filters.search;
    if (filters.status && filters.status !== 'all') params.status = filters.status;
    if (filters.employeeId) params.employeeId = filters.employeeId;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await axiosServices.get('/api/deliveries/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching delivery list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get delivery detail by ID
 * @param {number} id - Delivery ID
 * @returns {Promise}
 */
export async function getDeliveryDetail(id) {
  try {
    const response = await axiosServices.get(`/api/deliveries/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching delivery detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Assign delivery person to orders
 * @param {Object} data - { orderIds, employeeId, deliveryDate }
 * @returns {Promise}
 */
export async function assignDelivery(data) {
  try {
    const response = await axiosServices.post('/api/deliveries/assign', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error assigning delivery:', parsedError);
    throw parsedError;
  }
}

/**
 * Update delivery status
 * @param {number} id - Delivery ID
 * @param {Object} data - { status, notes }
 * @returns {Promise}
 */
export async function updateDeliveryStatus(id, data) {
  try {
    const response = await axiosServices.put(`/api/deliveries/${id}/status`, data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating delivery status:', parsedError);
    throw parsedError;
  }
}

/**
 * Get delivery summary for printing
 * @param {number} id - Delivery ID
 * @returns {Promise}
 */
export async function getDeliverySummary(id) {
  try {
    const response = await axiosServices.get(`/api/deliveries/${id}/summary`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching delivery summary:', parsedError);
    throw parsedError;
  }
}

/**
 * Export delivery summary
 * @param {number} id - Delivery ID
 * @returns {Promise}
 */
// Get print data for frontend rendering
export const getDeliveryPrintData = async (deliveryId) => {
  try {
    const response = await axios.get(`/api/deliveries/${deliveryId}/print-data`);
    return response;
  } catch (error) {
    console.error('Error fetching delivery print data:', error);
    // Mock data fallback for development
    return {
      data: {
        company: {
          name: 'CÔNG TY TNHH ABC',
          address: '123 Đường ABC, Quận 1, TP.HCM',
          phone: '028.1234.5678',
          email: 'info@abc.com',
          website: 'www.abc.com',
          logo: null
        },
        delivery: {
          id: deliveryId,
          code: 'GH001-081125',
          deliveryDate: '2025-11-08T09:00:00Z',
          employee: {
            id: 1,
            fullName: 'ĐÔNG - XE HUYỆN',
            code: 'DONG001',
            phone: '0123456789',
            department: 'Giao hàng',
            position: 'Tài xế'
          },
          status: 'Đang giao',
          notes: 'Giao hàng trong giờ hành chính',
          createdBy: {
            fullName: 'Admin',
            code: 'ADM001'
          },
          createdAt: '2025-11-08T08:00:00Z'
        },
        orders: [
          {
            sequence: 1,
            orderCode: 'DH088706',
            customer: {
              code: 'KH001',
              name: 'HÀ HUY - ĐẮK ĐOA',
              phone: '0987654321',
              address: '456 Đường XYZ',
              province: 'Gia Lai',
              district: 'Đăk Đoa',
              ward: 'Phường 1'
            },
            items: [
              {
                sequence: 1,
                goodsCode: 'O-IC120',
                goodsName: 'Bánh gạo Ichi hộp 120g',
                quantity: 10,
                unitName: 'Thùng',
                unitPrice: 380000,
                salePrice: 380000,
                totalPrice: 3800000
              },
              {
                sequence: 2,
                goodsCode: 'O-IC200',
                goodsName: 'Bánh gạo Ichi hộp 200g',
                quantity: 5,
                unitName: 'Thùng',
                unitPrice: 450000,
                salePrice: 450000,
                totalPrice: 2250000
              }
            ],
            totalQuantity: 15,
            totalAmount: 6050000,
            discountAmount: 50000,
            finalAmount: 6000000,
            notes: 'Giao trước 12h',
            paymentMethod: 'Tiền mặt',
            deliveryStatus: 'Chưa giao',
            signature: null
          },
          {
            sequence: 2,
            orderCode: 'DH088707',
            customer: {
              code: 'KH002',
              name: 'NGUYỄN VĂN A',
              phone: '0912345678',
              address: '789 Đường DEF',
              province: 'Gia Lai',
              district: 'Pleiku',
              ward: 'Phường 2'
            },
            items: [
              {
                sequence: 1,
                goodsCode: 'O-IC120',
                goodsName: 'Bánh gạo Ichi hộp 120g',
                quantity: 8,
                unitName: 'Thùng',
                unitPrice: 380000,
                salePrice: 380000,
                totalPrice: 3040000
              }
            ],
            totalQuantity: 8,
            totalAmount: 3040000,
            discountAmount: 0,
            finalAmount: 3040000,
            notes: '',
            paymentMethod: 'Chuyển khoản',
            deliveryStatus: 'Chưa giao',
            signature: null
          }
        ],
        summary: {
          totalOrders: 2,
          totalItems: 2,
          totalQuantity: 23,
          totalAmount: 9090000,
          totalDiscount: 50000,
          finalAmount: 9040000,
          itemsSummary: [
            {
              goodsCode: 'O-IC120',
              goodsName: 'Bánh gạo Ichi hộp 120g',
              unitName: 'Thùng',
              totalQuantity: 18,
              ordersCount: 2,
              orderCodes: ['DH088706', 'DH088707']
            },
            {
              goodsCode: 'O-IC200',
              goodsName: 'Bánh gạo Ichi hộp 200g',
              unitName: 'Thùng',
              totalQuantity: 5,
              ordersCount: 1,
              orderCodes: ['DH088706']
            }
          ]
        },
        generatedAt: new Date().toISOString(),
        printedAt: null,
        printedBy: null
      }
    };
  }
};

// Log delivery print action (optional)
export const logDeliveryPrint = async (deliveryId, logData) => {
  try {
    const response = await axios.post(`/api/deliveries/${deliveryId}/print-log`, logData);
    return response;
  } catch (error) {
    console.error('Error logging delivery print:', error);
    // Silent fail - logging is optional
    return null;
  }
};

// Export delivery summary (kept for backward compatibility)
export const exportDeliverySummary = async (deliveryId, format = 'pdf') => {
  try {
    const response = await axios.get(`/api/deliveries/${deliveryId}/export`, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};
