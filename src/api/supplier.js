import axios from 'utils/axios';

// ==============================|| SUPPLIER API ||============================== //

const API_URL = '/api/v1/suppliers';

/**
 * Get suppliers list with pagination and filters
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.pageSize - Items per page
 * @param {string} params.search - Search term
 * @param {string} params.status - Status filter
 * @param {string} params.sortBy - Sort field
 * @param {string} params.sortOrder - Sort order
 * @returns {Promise} API response
 */
export const getSuppliersList = async (params = {}) => {
  try {
    const response = await axios.get(API_URL, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all suppliers (without pagination)
 * @returns {Promise} API response with all suppliers
 */
export const getAllSuppliers = async () => {
  try {
    const response = await axios.get(`${API_URL}/all`);
    return response.data.data || [];
  } catch (error) {
    throw error;
  }
};

/**
 * Get supplier detail by ID
 * @param {number} id - Supplier ID
 * @returns {Promise} API response
 */
export const getSupplierDetail = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create new supplier
 * @param {Object} supplierData - Supplier data
 * @returns {Promise} API response
 */
export const createSupplier = async (supplierData) => {
  try {
    const response = await axios.post(API_URL, supplierData);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update supplier
 * @param {number} id - Supplier ID
 * @param {Object} supplierData - Updated supplier data
 * @returns {Promise} API response
 */
export const updateSupplier = async (id, supplierData) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, supplierData);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete supplier
 * @param {number} id - Supplier ID
 * @returns {Promise} API response
 */
export const deleteSupplier = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Bulk delete suppliers
 * @param {number[]} ids - Array of supplier IDs
 * @returns {Promise} API response
 */
export const bulkDeleteSuppliers = async (ids) => {
  try {
    const response = await axios.delete(`${API_URL}/bulk`, { data: { ids } });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Mock data for development (remove when backend is ready)
export const MOCK_SUPPLIERS = [
  {
    id: 1,
    code: 'NCC000001',
    name: 'XYZ Supplier Co.',
    address: '456 Supply St',
    wardId: 1,
    wardName: 'Ward 2',
    districtId: 1,
    districtName: 'District 2',
    cityId: 1,
    cityName: 'Ho Chi Minh City',
    phone: '0987654321',
    email: 'info@xyzsupplier.com',
    taxCode: '9876543210',
    currentDebt: 2000000,
    status: 'active',
    createdBy: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    code: 'NCC000002',
    name: 'ABC Materials Ltd',
    address: '789 Industrial Zone',
    wardId: 2,
    wardName: 'Ward 5',
    districtId: 2,
    districtName: 'District 7',
    cityId: 1,
    cityName: 'Ho Chi Minh City',
    phone: '0123987654',
    email: 'contact@abcmaterials.com',
    taxCode: '1234567890',
    currentDebt: 5000000,
    status: 'active',
    createdBy: 'admin',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z'
  },
  {
    id: 3,
    code: 'NCC000003',
    name: 'Tech Solutions Inc',
    address: '321 Tech Park',
    wardId: 3,
    wardName: 'Ward 1',
    districtId: 3,
    districtName: 'District 9',
    cityId: 1,
    cityName: 'Ho Chi Minh City',
    phone: '0987123456',
    email: 'sales@techsolutions.com',
    taxCode: '5678901234',
    currentDebt: 0,
    status: 'inactive',
    createdBy: 'admin',
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-05T00:00:00Z'
  }
];
