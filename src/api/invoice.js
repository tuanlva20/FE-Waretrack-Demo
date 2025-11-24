import axiosServices from 'utils/axios';
import { parseApiError } from 'utils/errorHandler';

/**
 * @fileoverview API functions for invoice management
 */

/**
 * Get invoices list with filters and pagination
 * @param {import('../types/invoice').InvoiceListFilters} filters
 * @returns {Promise<import('../types/invoice').InvoiceListResponse>}
 */
export async function getInvoiceList(filters = {}) {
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
    if (filters.paymentStatus && filters.paymentStatus !== 'all') params.paymentStatus = filters.paymentStatus;
    if (filters.isIssued !== undefined) params.isIssued = filters.isIssued;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.customerId) params.customerId = filters.customerId;

    const response = await axiosServices.get('/api/invoices/list', { params });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching invoices list:', parsedError);
    throw parsedError;
  }
}

/**
 * Get invoice detail by ID
 * @param {number} id - Invoice ID
 * @returns {Promise<import('../types/invoice').Invoice>}
 */
export async function getInvoiceDetail(id) {
  try {
    const response = await axiosServices.get(`/api/invoices/${id}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching invoice detail:', parsedError);
    throw parsedError;
  }
}

/**
 * Get available orders for creating invoices (completed orders without invoices)
 * @returns {Promise<{orders: Array}>}
 * @param {Object} filters
 * @returns {Promise<Object>}
 */
export async function getAvailableOrders(filters = {}) {
  try {
    // MOCK DATA FOR DEVELOPMENT
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    // Generate mock completed orders
    const mockOrders = [
      {
        id: 1,
        code: 'PT10672',
        orderDate: '2025-11-24',
        customer: {
          id: 1,
          name: 'Nguyễn Thị Minh Thanh',
          phone: '0901234567',
          email: 'thanh.nguyen@gmail.com',
          taxCode: '0123456789'
        },
        items: [
          { id: 1, goodsId: 1, goodsCode: 'HG001', goodsName: 'Sữa dinh dưỡng trẻ cây Nutricare Smarta Green hương cam 110ml', unit: 'Hộp', quantity: 96, unitPrice: 5111, discount: 0 },
          { id: 2, goodsId: 2, goodsCode: 'HG002', goodsName: 'Sữa dinh dưỡng trẻ cây Nutricare Smarta Green hương cam 110ml', unit: 'Hộp', quantity: 48, unitPrice: 5111, discount: 0 },
          { id: 3, goodsId: 3, goodsCode: 'HF0083', goodsName: 'Sữa dinh dưỡng trẻ cây Nutricare Smarta Green hương trái cây nhỏ trên 110ml', unit: 'Hộp', quantity: 48, unitPrice: 5111, discount: 0 },
          { id: 4, goodsId: 4, goodsCode: 'HG0047', goodsName: 'Thực phẩm bổ sung Sữa dinh dưỡng trẻ cây Metacare hương Dâu 110ml', unit: 'Hộp', quantity: 48, unitPrice: 5111, discount: 0 },
          { id: 5, goodsId: 5, goodsCode: 'HG0041', goodsName: 'Sữa dinh dưỡng đầy đủ Nutricare Smarta Green hương cam 110ml', unit: 'Hộp', quantity: 96, unitPrice: 5111, discount: 0 },
          { id: 6, goodsId: 6, goodsCode: 'HFDR47', goodsName: 'Sữa phát triển đầy đủ dưỡng Metacare hương Dâu 110ml', unit: 'Hộp', quantity: 96, unitPrice: 5111, discount: 0 },
          { id: 7, goodsId: 7, goodsCode: 'HFDR62', goodsName: 'Sữa phát triển đầy đủ dưỡng Metacare hương Nho 110ml', unit: 'Hộp', quantity: 96, unitPrice: 5111, discount: 0 }
        ],
        totalAmount: 2315001,
        status: 'Hoàn thành'
      },
      {
        id: 2,
        code: 'PT10673',
        customer: {
          id: 2,
          name: 'LOVE BABY - CHÚM PHÔNG',
          phone: '0987654321',
          email: 'lovebaby@gmail.com',
          taxCode: '9876543210'
        },
        items: [
          { id: 8, goodsId: 8, goodsCode: 'HG005', goodsName: 'Thực phẩm bổ sung Sữa dinh dưỡng Metacare hương Dâu 110ml', unit: 'Hộp', quantity: 96, unitPrice: 5111, discount: 0 }
        ],
        totalAmount: 490656,
        status: 'Hoàn thành'
      }
    ];
    
    return { orders: mockOrders };

    // FOR PRODUCTION: Use real API
    // const params = {
    //   page: (filters.page || 1) - 1,
    //   pageSize: filters.pageSize || 10
    // };
    // if (filters.search) params.search = filters.search;
    // if (filters.startDate) params.startDate = filters.startDate;
    // if (filters.endDate) params.endDate = filters.endDate;
    // const response = await axiosServices.get('/api/invoices/available-orders', { params });
    // return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error fetching available orders:', parsedError);
    throw parsedError;
  }
}

/**
 * Create invoice from order
 * @param {import('../types/invoice').InvoiceCreateRequest} data
 * @returns {Promise<import('../types/invoice').Invoice>}
 */
export async function createInvoiceFromOrder(data) {
  try {
    const response = await axiosServices.post('/api/invoices/create-from-order', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error creating invoice from order:', parsedError);
    throw parsedError;
  }
}

/**
 * Issue invoices (publish drafts)
 * @param {import('../types/invoice').InvoiceIssueRequest} data
 * @returns {Promise<Object>}
 */
export async function issueInvoices(data) {
  try {
    const response = await axiosServices.post('/api/invoices/issue', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error issuing invoices:', parsedError);
    throw parsedError;
  }
}

/**
 * Update invoice (only for drafts)
 * @param {number} id
 * @param {Partial<import('../types/invoice').Invoice>} updates
 * @returns {Promise<import('../types/invoice').Invoice>}
 */
export async function updateInvoice(id, updates) {
  try {
    const response = await axiosServices.post('/api/invoices/update', {
      id,
      ...updates
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error updating invoice:', parsedError);
    throw parsedError;
  }
}

/**
 * Send invoice to customer via email
 * @param {Object} data
 * @returns {Promise<Object>}
 */
export async function sendInvoiceToCustomer(data) {
  try {
    const response = await axiosServices.post('/api/invoices/send-to-customer', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error sending invoice to customer:', parsedError);
    throw parsedError;
  }
}

/**
 * Send invoice to tax authority for code approval
 * @param {Object} data
 * @returns {Promise<Object>}
 */
export async function sendInvoiceToTaxAuthority(data) {
  try {
    const response = await axiosServices.post('/api/invoices/send-to-tax-authority', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error sending invoice to tax authority:', parsedError);
    throw parsedError;
  }
}

/**
 * Cancel invoice
 * @param {number} invoiceId
 * @param {string} cancelReason
 * @returns {Promise<import('../types/invoice').Invoice>}
 */
export async function cancelInvoice(invoiceId, cancelReason) {
  try {
    const response = await axiosServices.post('/api/invoices/cancel', {
      invoiceId,
      cancelReason
    });
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error cancelling invoice:', parsedError);
    throw parsedError;
  }
}

/**
 * Delete invoice (only for drafts)
 * @param {number} invoiceId
 * @returns {Promise<boolean>}
 */
export async function deleteInvoice(invoiceId) {
  try {
    const response = await axiosServices.post('/api/invoices/delete', {
      invoiceId
    });
    return response.data.data.deleted;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error deleting invoice:', parsedError);
    throw parsedError;
  }
}

/**
 * Check if order has invoice
 * @param {number} orderId
 * @returns {Promise<Object>}
 */
export async function checkOrderInvoice(orderId) {
  try {
    const response = await axiosServices.get(`/api/invoices/check-order-invoice/${orderId}`);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error checking order invoice:', parsedError);
    throw parsedError;
  }
}

/**
 * Bulk create invoices from multiple orders
 * @param {import('../types/invoice').InvoiceBulkCreateRequest} data
 * @returns {Promise<Object>}
 */
export async function bulkCreateInvoicesFromOrders(data) {
  try {
    const response = await axiosServices.post('/api/invoices/bulk-create-from-orders', data);
    return response.data.data;
  } catch (error) {
    const parsedError = parseApiError(error);
    console.error('Error bulk creating invoices:', parsedError);
    throw parsedError;
  }
}
