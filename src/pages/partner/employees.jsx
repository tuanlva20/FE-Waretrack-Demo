import { useCallback, useEffect, useState } from 'react';

// material-ui
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { bulkDeleteEmployees, getEmployeesList, MOCK_EMPLOYEES } from 'api/employee';
import { openSnackbar } from 'api/snackbar';
import EmployeeFilter from 'sections/partner/employee/EmployeeFilter';
import EmployeeTable from 'sections/partner/employee/EmployeeTable';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// ==============================|| EMPLOYEES PAGE ||============================== //

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    departmentId: null,
    positionId: null,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // Load employees data
  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        ...filters
      };

      // Remove empty/null filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await getEmployeesList(params);
      
      if (response && response.data) {
        setEmployees(response.data.items || []);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination?.total || 0,
          totalPages: response.data.pagination?.totalPages || 0
        }));
      } else {
        // Fallback to mock data for development
        console.warn('Using mock data for employees');
        setEmployees(MOCK_EMPLOYEES);
        setPagination(prev => ({
          ...prev,
          total: MOCK_EMPLOYEES.length,
          totalPages: Math.ceil(MOCK_EMPLOYEES.length / prev.pageSize)
        }));
      }
    } catch (error) {
      console.error('Error loading employees:', error);
      
      // Use mock data as fallback
      setEmployees(MOCK_EMPLOYEES);
      setPagination(prev => ({
        ...prev,
        total: MOCK_EMPLOYEES.length,
        totalPages: Math.ceil(MOCK_EMPLOYEES.length / prev.pageSize)
      }));

      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi tải danh sách nhân viên: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'warning' }
      });
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, filters]);

  // Load data on mount and when dependencies change
  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  // Handle filter changes
  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    // Reset to first page when filters change
    if (newFilters.page !== pagination.page) {
      setPagination(prev => ({ ...prev, page: newFilters.page || 1 }));
    }
  };

  // Handle clear filters
  const handleClearFilters = () => {
    const clearedFilters = {
      search: '',
      status: '',
      departmentId: null,
      positionId: null,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    };
    setFilters(clearedFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Handle refresh
  const handleRefresh = () => {
    loadEmployees();
  };

  // Handle add employee
  const handleAdd = () => {
    // TODO: Implement add employee dialog
    openSnackbar({
      open: true,
      message: 'Tính năng thêm nhân viên sẽ được triển khai sau',
      variant: 'alert',
      alert: { color: 'info' }
    });
  };

  // Handle page change
  const handlePageChange = (pageIndex) => {
    setPagination(prev => ({ ...prev, page: pageIndex + 1 })); // Convert 0-based to 1-based
  };

  // Handle page size change
  const handlePageSizeChange = (pageSize) => {
    setPagination(prev => ({ 
      ...prev, 
      pageSize, 
      page: 1 // Reset to first page when page size changes
    }));
  };

  // Handle bulk delete
  const handleBulkDelete = async (selectedIds) => {
    if (!selectedIds || selectedIds.length === 0) return;

    try {
      await bulkDeleteEmployees(selectedIds);
      
      openSnackbar({
        open: true,
        message: `Đã xóa ${selectedIds.length} nhân viên thành công`,
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Refresh data
      loadEmployees();
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi xóa nhân viên: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error bulk deleting employees:', parsedError);
    }
  };

  return (
    <Stack spacing={3}>
      {/* Page Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">Danh sách nhân viên</Typography>
      </Stack>

      {/* Filters */}
      <EmployeeFilter
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table */}
      <EmployeeTable
        data={employees}
        pagination={pagination}
        loading={loading}
        onRefresh={handleRefresh}
        onAdd={handleAdd}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onBulkDelete={handleBulkDelete}
      />
    </Stack>
  );
}
