// ==============================|| PARTNER TYPES ||============================== //

/**
 * Employee type definition
 * @typedef {Object} Employee
 * @property {number} id - Unique identifier
 * @property {string} code - Auto-generated employee code (NV000001)
 * @property {string} username - Login username
 * @property {string} email - Email address
 * @property {string} fullName - Full name
 * @property {string} phone - Phone number
 * @property {'active'|'inactive'} status - Employee status
 * @property {string} birthDate - Birth date (YYYY-MM-DD)
 * @property {string} notes - Additional notes
 * @property {string} address - Address
 * @property {string} cccd - Citizen ID number
 * @property {number} departmentId - Department ID
 * @property {string} departmentName - Department name
 * @property {number} positionId - Position ID
 * @property {string} positionName - Position name
 * @property {number} debtAmount - Debt amount in VND
 * @property {number} advanceAmount - Advance amount in VND
 * @property {string} avatar - Avatar image path
 * @property {string} createdBy - Creator username
 * @property {string} createdAt - Creation timestamp
 * @property {string} updatedAt - Last update timestamp
 */

/**
 * Customer type definition
 * @typedef {Object} Customer
 * @property {number} id - Unique identifier
 * @property {string} code - Auto-generated customer code (KH000001)
 * @property {string} name - Customer name
 * @property {string} phone - Phone number
 * @property {string} taxCode - Tax code
 * @property {string} email - Email address
 * @property {string} cccd - Citizen ID number
 * @property {string} address - Address
 * @property {number} wardId - Ward ID
 * @property {string} wardName - Ward name
 * @property {number} districtId - District ID
 * @property {string} districtName - District name
 * @property {number} provinceId - Province ID
 * @property {string} provinceName - Province name
 * @property {number} currentDebt - Current debt amount in VND
 * @property {number} totalSales - Total sales amount in VND
 * @property {'active'|'inactive'} status - Customer status
 * @property {string} avatar - Avatar image path
 * @property {string} createdBy - Creator username
 * @property {string} createdAt - Creation timestamp
 * @property {string} updatedAt - Last update timestamp
 */

/**
 * Supplier type definition
 * @typedef {Object} Supplier
 * @property {number} id - Unique identifier
 * @property {string} code - Auto-generated supplier code (NCC000001)
 * @property {string} name - Supplier name
 * @property {string} address - Address
 * @property {number} wardId - Ward ID
 * @property {string} wardName - Ward name
 * @property {number} districtId - District ID
 * @property {string} districtName - District name
 * @property {number} cityId - City ID
 * @property {string} cityName - City name
 * @property {string} phone - Phone number
 * @property {string} email - Email address
 * @property {string} taxCode - Tax code
 * @property {number} currentDebt - Current debt amount in VND
 * @property {'active'|'inactive'} status - Supplier status
 * @property {string} createdBy - Creator username
 * @property {string} createdAt - Creation timestamp
 * @property {string} updatedAt - Last update timestamp
 */

/**
 * Department type definition
 * @typedef {Object} Department
 * @property {number} id - Unique identifier
 * @property {string} name - Department name
 * @property {string} code - Department code
 * @property {'active'|'inactive'} status - Department status
 */

/**
 * Position type definition
 * @typedef {Object} Position
 * @property {number} id - Unique identifier
 * @property {string} name - Position name
 * @property {string} code - Position code
 * @property {number} departmentId - Department ID
 * @property {'active'|'inactive'} status - Position status
 */

/**
 * Province type definition
 * @typedef {Object} Province
 * @property {number} id - Unique identifier
 * @property {string} name - Province name
 * @property {string} code - Province code
 */

/**
 * District type definition
 * @typedef {Object} District
 * @property {number} id - Unique identifier
 * @property {string} name - District name
 * @property {string} code - District code
 * @property {number} provinceId - Province ID
 */

/**
 * Ward type definition
 * @typedef {Object} Ward
 * @property {number} id - Unique identifier
 * @property {string} name - Ward name
 * @property {string} code - Ward code
 * @property {number} districtId - District ID
 */

/**
 * Pagination type definition
 * @typedef {Object} Pagination
 * @property {number} page - Current page number
 * @property {number} pageSize - Items per page
 * @property {number} total - Total items count
 * @property {number} totalPages - Total pages count
 */

/**
 * API Response type definition
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Success status
 * @property {any} data - Response data
 * @property {string} message - Response message
 * @property {Object} error - Error details (if any)
 */

/**
 * Filter options for employees
 * @typedef {Object} EmployeeFilters
 * @property {string} search - Search by code, name, or phone
 * @property {'active'|'inactive'|''} status - Filter by status
 * @property {number} departmentId - Filter by department
 * @property {number} positionId - Filter by position
 * @property {number} page - Page number
 * @property {number} pageSize - Items per page
 * @property {string} sortBy - Sort field
 * @property {'asc'|'desc'} sortOrder - Sort order
 */

/**
 * Filter options for customers
 * @typedef {Object} CustomerFilters
 * @property {string} search - Search by code, name, or phone
 * @property {'active'|'inactive'|''} status - Filter by status
 * @property {number} provinceId - Filter by province
 * @property {number} districtId - Filter by district
 * @property {number} page - Page number
 * @property {number} pageSize - Items per page
 * @property {string} sortBy - Sort field
 * @property {'asc'|'desc'} sortOrder - Sort order
 */

/**
 * Filter options for suppliers
 * @typedef {Object} SupplierFilters
 * @property {string} search - Search by name or phone
 * @property {'active'|'inactive'|''} status - Filter by status
 * @property {number} page - Page number
 * @property {number} pageSize - Items per page
 * @property {string} sortBy - Sort field
 * @property {'asc'|'desc'} sortOrder - Sort order
 */

// Default values
export const DEFAULT_EMPLOYEE = {
  id: null,
  code: '',
  username: '',
  email: '',
  fullName: '',
  phone: '',
  status: 'active',
  birthDate: '',
  notes: '',
  address: '',
  cccd: '',
  departmentId: null,
  departmentName: '',
  positionId: null,
  positionName: '',
  debtAmount: 0,
  advanceAmount: 0,
  avatar: '',
  createdBy: '',
  createdAt: '',
  updatedAt: ''
};

export const DEFAULT_CUSTOMER = {
  id: null,
  code: '',
  name: '',
  phone: '',
  taxCode: '',
  email: '',
  cccd: '',
  address: '',
  wardId: null,
  wardName: '',
  districtId: null,
  districtName: '',
  provinceId: null,
  provinceName: '',
  currentDebt: 0,
  totalSales: 0,
  status: 'active',
  avatar: '',
  createdBy: '',
  createdAt: '',
  updatedAt: ''
};

export const DEFAULT_SUPPLIER = {
  id: null,
  code: '',
  name: '',
  address: '',
  wardId: null,
  wardName: '',
  districtId: null,
  districtName: '',
  cityId: null,
  cityName: '',
  phone: '',
  email: '',
  taxCode: '',
  currentDebt: 0,
  status: 'active',
  createdBy: '',
  createdAt: '',
  updatedAt: ''
};

export const STATUS_OPTIONS = [
  { value: 'active', label: 'Hoạt động' },
  { value: 'inactive', label: 'Ngừng hoạt động' }
];

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Ngày tạo' },
  { value: 'updatedAt', label: 'Ngày cập nhật' },
  { value: 'name', label: 'Tên' },
  { value: 'code', label: 'Mã' }
];

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
