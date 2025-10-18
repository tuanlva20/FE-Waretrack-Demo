import { useCallback, useEffect, useState } from 'react';

// material-ui
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { openSnackbar } from 'api/snackbar';
import { bulkDeleteSuppliers, getSuppliersList, MOCK_SUPPLIERS } from 'api/supplier';
import SupplierFilter from 'sections/partner/supplier/SupplierFilter';
import SupplierTable from 'sections/partner/supplier/SupplierTable';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// ==============================|| SUPPLIERS PAGE ||============================== //

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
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
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // Load suppliers data
  const loadSuppliers = useCallback(async () => {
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

      const response = await getSuppliersList(params);
      
      if (response && response.data) {
        setSuppliers(response.data.items || []);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination?.total || 0,
          totalPages: response.data.pagination?.totalPages || 0
        }));
      } else {
        // Fallback to mock data for development
        console.warn('Using mock data for suppliers');
        setSuppliers(MOCK_SUPPLIERS);
        setPagination(prev => ({
          ...prev,
          total: MOCK_SUPPLIERS.length,
          totalPages: Math.ceil(MOCK_SUPPLIERS.length / prev.pageSize)
        }));
      }
    } catch (error) {
      console.error('Error loading suppliers:', error);
      
      // Use mock data as fallback
      setSuppliers(MOCK_SUPPLIERS);
      setPagination(prev => ({
        ...prev,
        total: MOCK_SUPPLIERS.length,
        totalPages: Math.ceil(MOCK_SUPPLIERS.length / prev.pageSize)
      }));

      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi tải danh sách nhà cung cấp: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'warning' }
      });
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, filters]);

  // Load data on mount and when dependencies change
  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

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
      sortBy: 'createdAt',
      sortOrder: 'desc'
    };
    setFilters(clearedFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Handle refresh
  const handleRefresh = () => {
    loadSuppliers();
  };

  // Handle add supplier
  const handleAdd = () => {
    // TODO: Implement add supplier dialog
    openSnackbar({
      open: true,
      message: 'Tính năng thêm nhà cung cấp sẽ được triển khai sau',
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
      await bulkDeleteSuppliers(selectedIds);
      
      openSnackbar({
        open: true,
        message: `Đã xóa ${selectedIds.length} nhà cung cấp thành công`,
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Refresh data
      loadSuppliers();
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi xóa nhà cung cấp: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error bulk deleting suppliers:', parsedError);
    }
  };

  return (
    <Stack spacing={3}>
      {/* Page Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">Danh sách nhà cung cấp</Typography>
      </Stack>

      {/* Filters */}
      <SupplierFilter
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table */}
      <SupplierTable
        data={suppliers}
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
