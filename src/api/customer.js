import { useMemo } from 'react';

// third-party
import useSWR, { mutate } from 'swr';

// project-imports
import axios, { fetcher } from 'utils/axios';

const initialState = {
  modal: false
};

// ==============================|| API - CUSTOMER ||============================== //

const endpoints = {
  key: 'api/customer',
  list: '/list', // server URL
  modal: '/modal', // server URL
  insert: '/insert', // server URL
  update: '/update', // server URL
  delete: '/delete' // server URL
};

export function useGetCustomer() {
  const { data, isLoading, error, isValidating } = useSWR(endpoints.key + endpoints.list, fetcher, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false
  });

  const memoizedValue = useMemo(
    () => ({
      customers: data?.customers,
      customersLoading: isLoading,
      customersError: error,
      customersValidating: isValidating,
      customersEmpty: !isLoading && !data?.customers?.length
    }),
    [data, error, isLoading, isValidating]
  );

  return memoizedValue;
}

// Custom hook để lazy load customer data - chỉ fetch khi cần thiết
export function useGetCustomerLazy(shouldFetch = false) {
  const { data, isLoading, error, isValidating } = useSWR(shouldFetch ? endpoints.key + endpoints.list : null, fetcher, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false
  });

  const memoizedValue = useMemo(
    () => ({
      customers: data?.customers || [],
      customersLoading: shouldFetch ? isLoading : false,
      customersError: error,
      customersValidating: isValidating,
      customersEmpty: !isLoading && !data?.customers?.length
    }),
    [data, error, isLoading, isValidating, shouldFetch]
  );

  return memoizedValue;
}

export async function insertCustomer(newCustomer) {
  // to update local state based on key
  mutate(
    endpoints.key + endpoints.list,
    (currentCustomer) => {
      newCustomer.id = currentCustomer.customers.length + 1;
      const addedCustomer = [...currentCustomer.customers, newCustomer];

      return {
        ...currentCustomer,
        customers: addedCustomer
      };
    },
    false
  );

  // to hit server
  // you may need to refetch latest data after server hit and based on your logic
  //   const data = { newCustomer };
  //   await axios.post(endpoints.key + endpoints.insert, data);
}

export async function updateCustomer(customerId, updatedCustomer) {
  // to update local state based on key
  mutate(
    endpoints.key + endpoints.list,
    (currentCustomer) => {
      const newCustomer = currentCustomer.customers.map((customer) =>
        customer.id === customerId ? { ...customer, ...updatedCustomer } : customer
      );

      return {
        ...currentCustomer,
        customers: newCustomer
      };
    },
    false
  );

  // to hit server
  // you may need to refetch latest data after server hit and based on your logic
  //   const data = { list: updatedCustomer };
  //   await axios.post(endpoints.key + endpoints.update, data);
}

export async function deleteCustomer(customerId) {
  // to update local state based on key
  mutate(
    endpoints.key + endpoints.list,
    (currentCustomer) => {
      const nonDeletedCustomer = currentCustomer.customers.filter((customer) => customer.id !== customerId);

      return {
        ...currentCustomer,
        customers: nonDeletedCustomer
      };
    },
    false
  );

  // to hit server
  // you may need to refetch latest data after server hit and based on your logic
  //   const data = { customerId };
  //   await axios.post(endpoints.key + endpoints.delete, data);
}

export function useGetCustomerMaster() {
  const { data, isLoading } = useSWR(endpoints.key + endpoints.modal, () => initialState, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false
  });

  const memoizedValue = useMemo(
    () => ({
      customerMaster: data,
      customerMasterLoading: isLoading
    }),
    [data, isLoading]
  );

  return memoizedValue;
}

export function handlerCustomerDialog(modal) {
  // to update local state based on key

  mutate(
    endpoints.key + endpoints.modal,
    (currentCustomermaster) => {
      return { ...currentCustomermaster, modal };
    },
    false
  );
}

// ==============================|| ENHANCED CUSTOMER API ||============================== //

const API_URL = '/api/customers';

/**
 * Get customers list with pagination and filters
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.pageSize - Items per page
 * @param {string} params.search - Search term
 * @param {string} params.status - Status filter
 * @param {number} params.provinceId - Province filter
 * @param {number} params.districtId - District filter
 * @param {string} params.sortBy - Sort field
 * @param {string} params.sortOrder - Sort order
 * @returns {Promise} API response
 */
export const getCustomersList = async (params = {}) => {
  try {
    const response = await axios.get(`${API_URL}${endpoints.list}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get customer detail by ID
 * @param {number} id - Customer ID
 * @returns {Promise} API response
 */
export const getCustomerDetail = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create new customer
 * @param {Object} customerData - Customer data
 * @returns {Promise} API response
 */
export const createCustomer = async (customerData) => {
  try {
    const response = await axios.post(`${API_URL}${endpoints.insert}`, customerData);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update customer
 * @param {number} id - Customer ID
 * @param {Object} customerData - Updated customer data
 * @returns {Promise} API response
 */
export const updateCustomerData = async (id, customerData) => {
  try {
    const response = await axios.put(`${API_URL}${endpoints.update}`, { id, ...customerData });
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete customer
 * @param {number} id - Customer ID
 * @returns {Promise} API response
 */
export const deleteCustomerData = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Bulk delete customers
 * @param {number[]} ids - Array of customer IDs
 * @returns {Promise} API response
 */
export const bulkDeleteCustomers = async (ids) => {
  try {
    const response = await axios.delete(`${API_URL}/bulk`, { data: { ids } });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Upload customer avatar
 * @param {number} id - Customer ID
 * @param {File} file - Avatar file
 * @returns {Promise} API response
 */
export const uploadCustomerAvatar = async (id, file) => {
  try {
    const formData = new FormData();
    formData.append('avatar', file);

    const response = await axios.post(`${API_URL}/${id}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

// Mock data for development (remove when backend is ready)
export const MOCK_CUSTOMERS = [
  {
    id: 1,
    code: 'KH000001',
    name: 'ABC Company Ltd',
    phone: '0123456789',
    taxCode: '0123456789',
    email: 'contact@abc.com',
    cccd: '123456789012',
    address: '123 Business St',
    wardId: 1,
    wardName: 'Ward 1',
    districtId: 1,
    districtName: 'District 1',
    provinceId: 1,
    provinceName: 'Ho Chi Minh City',
    currentDebt: 1000000,
    totalSales: 50000000,
    status: 'active',
    avatar: '',
    createdBy: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    code: 'KH000002',
    name: 'XYZ Trading Co.',
    phone: '0987654321',
    taxCode: '9876543210',
    email: 'info@xyztrading.com',
    cccd: '987654321098',
    address: '456 Commerce Ave',
    wardId: 2,
    wardName: 'Ward 3',
    districtId: 2,
    districtName: 'District 3',
    provinceId: 1,
    provinceName: 'Ho Chi Minh City',
    currentDebt: 2500000,
    totalSales: 75000000,
    status: 'active',
    avatar: '',
    createdBy: 'admin',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  },
  {
    id: 3,
    code: 'KH000003',
    name: 'Individual Customer',
    phone: '0123987456',
    taxCode: '',
    email: 'customer@email.com',
    cccd: '456789123456',
    address: '789 Residential St',
    wardId: 3,
    wardName: 'Ward 5',
    districtId: 1,
    districtName: 'District 1',
    provinceId: 1,
    provinceName: 'Ho Chi Minh City',
    currentDebt: 0,
    totalSales: 15000000,
    status: 'inactive',
    avatar: '',
    createdBy: 'admin',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z'
  }
];
