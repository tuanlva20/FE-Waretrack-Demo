import { useCallback, useEffect, useState } from 'react';

// material-ui
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { bulkDeleteCustomers, getCustomersList, MOCK_CUSTOMERS } from 'api/customer';
import { openSnackbar } from 'api/snackbar';
import CustomerFilter from 'sections/partner/customer/CustomerFilter';
import CustomerTable from 'sections/partner/customer/CustomerTable';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// ==============================|| CUSTOMERS PAGE ||============================== //

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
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
    provinceId: null,
    districtId: null,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // Load customers data
  const loadCustomers = useCallback(async () => {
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

      const response = await getCustomersList(params);
      
      if (response && response.data) {
        setCustomers(response.data.items || []);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination?.total || 0,
          totalPages: response.data.pagination?.totalPages || 0
        }));
      } else {
        // Fallback to mock data for development
        console.warn('Using mock data for customers');
        setCustomers(MOCK_CUSTOMERS);
        setPagination(prev => ({
          ...prev,
          total: MOCK_CUSTOMERS.length,
          totalPages: Math.ceil(MOCK_CUSTOMERS.length / prev.pageSize)
        }));
      }
    } catch (error) {
      console.error('Error loading customers:', error);
      
      // Use mock data as fallback
      setCustomers(MOCK_CUSTOMERS);
      setPagination(prev => ({
        ...prev,
        total: MOCK_CUSTOMERS.length,
        totalPages: Math.ceil(MOCK_CUSTOMERS.length / prev.pageSize)
      }));

      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi tải danh sách khách hàng: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'warning' }
      });
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, filters]);

  // Load data on mount and when dependencies change
  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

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
      provinceId: null,
      districtId: null,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    };
    setFilters(clearedFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Handle refresh
  const handleRefresh = () => {
    loadCustomers();
  };

  // Handle add customer
  const handleAdd = () => {
    // TODO: Implement add customer dialog
    openSnackbar({
      open: true,
      message: 'Tính năng thêm khách hàng sẽ được triển khai sau',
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
      await bulkDeleteCustomers(selectedIds);
      
      openSnackbar({
        open: true,
        message: `Đã xóa ${selectedIds.length} khách hàng thành công`,
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Refresh data
      loadCustomers();
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi xóa khách hàng: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error bulk deleting customers:', parsedError);
    }
  };

  return (
    <Stack spacing={3}>
      {/* Page Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">Danh sách khách hàng</Typography>
      </Stack>

      {/* Filters */}
      <CustomerFilter
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table */}
      <CustomerTable
        data={customers}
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
