import { useMemo } from 'react';

// third-party
import useSWR, { mutate } from 'swr';

// project-imports
import axios, { fetcher } from 'utils/axios';

// ==============================|| API - ADDRESS ||============================== //

const endpoints = {
  key: 'api/address',
  list: '/list', // server URL
  insert: '/new', // server URL
  update: '/edit', // server URL
  delete: '/delete' // server URL
};

export function useGetAddress() {
  const { data, isLoading, error, isValidating } = useSWR(endpoints.key + endpoints.list, fetcher, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false
  });

  const memoizedValue = useMemo(
    () => ({
      address: data?.address,
      addressLoading: isLoading,
      addressError: error,
      addressValidating: isValidating,
      addressEmpty: !isLoading && !data?.address?.length
    }),
    [data, error, isLoading, isValidating]
  );

  return memoizedValue;
}

export async function updateAddress(addressId, updatedAddress) {
  // to update local state based on key
  mutate(
    endpoints.key + endpoints.list,
    (currentAddress) => {
      const newAddress = currentAddress.address.map((address) => (address.id === addressId ? { ...address, ...updatedAddress } : address));

      return {
        ...currentAddress,
        address: newAddress
      };
    },
    false
  );

  // to hit server
  // you may need to refetch latest data after server hit and based on your logic
  //   const data = { list: updatedAddress };
  //   await axios.post(endpoints.key + endpoints.update, data);
}

// ==============================|| ENHANCED ADDRESS API ||============================== //

/**
 * Get provinces list
 * @returns {Promise} API response
 */
export const getProvincesList = async () => {
  try {
    const response = await axios.get('/api/v1/provinces');
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get districts by province ID
 * @param {number} provinceId - Province ID
 * @returns {Promise} API response
 */
export const getDistrictsList = async (provinceId) => {
  try {
    const response = await axios.get(`/api/v1/provinces/${provinceId}/districts`);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get wards by district ID
 * @param {number} districtId - District ID
 * @returns {Promise} API response
 */
export const getWardsList = async (districtId) => {
  try {
    const response = await axios.get(`/api/v1/districts/${districtId}/wards`);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

// Mock data for development (remove when backend is ready)
export const MOCK_PROVINCES = [
  { id: 1, name: 'TP. Hồ Chí Minh', code: 'HCM' },
  { id: 2, name: 'Hà Nội', code: 'HN' },
  { id: 3, name: 'Đà Nẵng', code: 'DN' },
  { id: 4, name: 'Cần Thơ', code: 'CT' },
  { id: 5, name: 'Hải Phòng', code: 'HP' }
];

export const MOCK_DISTRICTS = [
  { id: 1, name: 'Quận 1', code: 'Q1', provinceId: 1 },
  { id: 2, name: 'Quận 2', code: 'Q2', provinceId: 1 },
  { id: 3, name: 'Quận 3', code: 'Q3', provinceId: 1 },
  { id: 4, name: 'Quận 4', code: 'Q4', provinceId: 1 },
  { id: 5, name: 'Quận 5', code: 'Q5', provinceId: 1 },
  { id: 6, name: 'Ba Đình', code: 'BD', provinceId: 2 },
  { id: 7, name: 'Hoàn Kiếm', code: 'HK', provinceId: 2 },
  { id: 8, name: 'Hai Bà Trưng', code: 'HBT', provinceId: 2 }
];

export const MOCK_WARDS = [
  { id: 1, name: 'Phường Bến Nghé', code: 'BN', districtId: 1 },
  { id: 2, name: 'Phường Bến Thành', code: 'BT', districtId: 1 },
  { id: 3, name: 'Phường Cầu Kho', code: 'CK', districtId: 1 },
  { id: 4, name: 'Phường Thảo Điền', code: 'TD', districtId: 2 },
  { id: 5, name: 'Phường An Phú', code: 'AP', districtId: 2 }
];
