import axios from 'utils/axios';

// ==============================|| EMPLOYEE API ||============================== //

const API_URL = '/api/v1/employees';

/**
 * Get employees list with pagination and filters
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.pageSize - Items per page
 * @param {string} params.search - Search term
 * @param {string} params.status - Status filter
 * @param {number} params.departmentId - Department filter
 * @param {number} params.positionId - Position filter
 * @param {string} params.sortBy - Sort field
 * @param {string} params.sortOrder - Sort order
 * @returns {Promise} API response
 */
export const getEmployeesList = async (params = {}) => {
  try {
    const response = await axios.get(API_URL, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get employee detail by ID
 * @param {number} id - Employee ID
 * @returns {Promise} API response
 */
export const getEmployeeDetail = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create new employee
 * @param {Object} employeeData - Employee data
 * @returns {Promise} API response
 */
export const createEmployee = async (employeeData) => {
  try {
    const response = await axios.post(API_URL, employeeData);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update employee
 * @param {number} id - Employee ID
 * @param {Object} employeeData - Updated employee data
 * @returns {Promise} API response
 */
export const updateEmployee = async (id, employeeData) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, employeeData);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete employee
 * @param {number} id - Employee ID
 * @returns {Promise} API response
 */
export const deleteEmployee = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Bulk delete employees
 * @param {number[]} ids - Array of employee IDs
 * @returns {Promise} API response
 */
export const bulkDeleteEmployees = async (ids) => {
  try {
    const response = await axios.delete(`${API_URL}/bulk`, { data: { ids } });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Upload employee avatar
 * @param {number} id - Employee ID
 * @param {File} file - Avatar file
 * @returns {Promise} API response
 */
export const uploadEmployeeAvatar = async (id, file) => {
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

/**
 * Get departments list
 * @returns {Promise} API response
 */
export const getDepartmentsList = async () => {
  try {
    const response = await axios.get('/api/v1/departments');
    return response.data.data;
  } catch (error) {
    console.error('Error loading departments:', error);
    // Fallback to mock data
    return MOCK_DEPARTMENTS;
  }
};

/**
 * Get positions list
 * @param {number} departmentId - Department ID filter (optional)
 * @returns {Promise} API response
 */
export const getPositionsList = async (departmentId = null) => {
  try {
    let url = '/api/v1/positions';
    if (departmentId) {
      url = `/api/v1/positions/department/${departmentId}`;
    }
    const response = await axios.get(url);
    return response.data.data;
  } catch (error) {
    console.error('Error loading positions:', error);
    // Fallback to mock data
    if (departmentId) {
      return MOCK_POSITIONS.filter((position) => position.departmentId === departmentId);
    }
    return MOCK_POSITIONS;
  }
};

/**
 * Create new department
 * @param {Object} departmentData - Department data
 * @param {string} departmentData.code - Department code
 * @param {string} departmentData.name - Department name
 * @returns {Promise} API response
 */
export const createDepartment = async (departmentData) => {
  try {
    const response = await axios.post('/api/v1/departments', departmentData);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create new position
 * @param {Object} positionData - Position data
 * @param {string} positionData.code - Position code
 * @param {string} positionData.name - Position name
 * @param {number} positionData.departmentId - Department ID
 * @returns {Promise} API response
 */
export const createPosition = async (positionData) => {
  try {
    const response = await axios.post('/api/v1/positions', positionData);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

// Mock data for development (remove when backend is ready)
export const MOCK_EMPLOYEES = [
  {
    id: 1,
    code: 'NV000001',
    username: 'john.doe',
    email: 'john.doe@company.com',
    fullName: 'John Doe',
    phone: '0123456789',
    status: 'active',
    birthDate: '1990-01-15',
    notes: 'Senior developer',
    address: '123 Main St, District 1',
    cccd: '123456789012',
    departmentId: 1,
    departmentName: 'IT Department',
    positionId: 1,
    positionName: 'Senior Developer',
    debtAmount: 0,
    advanceAmount: 5000000,
    avatar: '',
    createdBy: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    code: 'NV000002',
    username: 'jane.smith',
    email: 'jane.smith@company.com',
    fullName: 'Jane Smith',
    phone: '0987654321',
    status: 'active',
    birthDate: '1992-05-20',
    notes: 'Marketing specialist',
    address: '456 Business Ave, District 2',
    cccd: '987654321098',
    departmentId: 2,
    departmentName: 'Marketing',
    positionId: 3,
    positionName: 'Marketing Specialist',
    debtAmount: 1000000,
    advanceAmount: 3000000,
    avatar: '',
    createdBy: 'admin',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  }
];

export const MOCK_DEPARTMENTS = [
  { id: 1, name: 'IT Department', code: 'IT', status: 'active' },
  { id: 2, name: 'Marketing', code: 'MKT', status: 'active' },
  { id: 3, name: 'Sales', code: 'SALES', status: 'active' },
  { id: 4, name: 'HR', code: 'HR', status: 'active' },
  { id: 5, name: 'Finance', code: 'FIN', status: 'active' }
];

export const MOCK_POSITIONS = [
  { id: 1, name: 'Senior Developer', code: 'SR_DEV', departmentId: 1, status: 'active' },
  { id: 2, name: 'Junior Developer', code: 'JR_DEV', departmentId: 1, status: 'active' },
  { id: 3, name: 'Marketing Specialist', code: 'MKT_SPEC', departmentId: 2, status: 'active' },
  { id: 4, name: 'Sales Manager', code: 'SALES_MGR', departmentId: 3, status: 'active' },
  { id: 5, name: 'HR Manager', code: 'HR_MGR', departmentId: 4, status: 'active' }
];
