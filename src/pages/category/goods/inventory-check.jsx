import { useEffect, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';

// project-imports
import { getInventoryCheckList } from 'api/inventoryCheck';
import { openSnackbar } from 'api/snackbar';
import AlertInventoryCheckDelete from 'sections/category/goods/check-inventory/AlertInventoryCheckDelete';
import InventoryCheckDialog from 'sections/category/goods/check-inventory/InventoryCheckDialog';
import InventoryCheckFilter from 'sections/category/goods/check-inventory/InventoryCheckFilter';
import InventoryCheckTable from 'sections/category/goods/check-inventory/InventoryCheckTable';
import { parseApiError } from 'utils/errorHandler';

// ==============================|| INVENTORY CHECK PAGE ||============================== //

export default function InventoryCheckPage() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0
  });
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    startDate: '',
    endDate: '',
    sortBy: 'createdAt',
    sortDirection: 'desc',
    page: 1,
    pageSize: 20
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedInventoryCheck, setSelectedInventoryCheck] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteData, setDeleteData] = useState(null);

  // Fetch inventory checks
  const fetchInventoryChecks = async (currentFilters = filters) => {
    setLoading(true);
    try {
      const response = await getInventoryCheckList(currentFilters);
      setData(response.inventoryChecks || []);
      setPagination({
        page: response.page + 1, // Convert 0-based to 1-based
        pageSize: response.pageSize,
        total: response.total,
        totalPages: response.totalPages
      });
    } catch (error) {
      const parsedError = parseApiError(error);
      console.error('Error fetching inventory checks:', parsedError);
      openSnackbar({
        open: true,
        message: parsedError.message || 'Có lỗi xảy ra khi tải danh sách phiếu kiểm kho',
        variant: 'alert',
        alert: { color: 'error' }
      });
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchInventoryChecks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle filters change
  const handleFiltersChange = (newFilters) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    fetchInventoryChecks(updatedFilters);
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchInventoryChecks(filters);
  };

  // Handle page change
  const handlePageChange = (pageIndex) => {
    const newPage = pageIndex + 1; // Convert 0-based to 1-based
    handleFiltersChange({ page: newPage });
  };

  // Handle page size change
  const handlePageSizeChange = (pageSize) => {
    handleFiltersChange({ pageSize, page: 1 });
  };

  // Handle create inventory check
  const handleCreateInventoryCheck = () => {
    setSelectedInventoryCheck(null);
    setDialogOpen(true);
  };

  // Handle edit inventory check
  const handleEditInventoryCheck = (inventoryCheck) => {
    setSelectedInventoryCheck(inventoryCheck);
    setDialogOpen(true);
  };

  // Handle delete inventory check
  const handleDeleteInventoryCheck = (inventoryCheck) => {
    if (inventoryCheck.status !== 'Phiếu tạm') {
      openSnackbar({
        open: true,
        message: 'Chỉ có thể xóa phiếu ở trạng thái "Phiếu tạm"',
        variant: 'alert',
        alert: { color: 'error' }
      });
      return;
    }

    setDeleteData(inventoryCheck);
    setDeleteDialogOpen(true);
  };

  // Handle close delete dialog
  const handleCloseDeleteDialog = (shouldRefresh) => {
    setDeleteDialogOpen(false);
    setDeleteData(null);
    if (shouldRefresh) {
      handleRefresh();
    }
  };

  // Handle view detail
  const handleViewDetail = (inventoryCheck) => {
    setSelectedInventoryCheck(inventoryCheck);
    setDialogOpen(true);
  };

  // Handle dialog close
  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedInventoryCheck(null);
  };

  // Handle dialog success
  const handleDialogSuccess = () => {
    handleRefresh();
  };

  return (
    <Box>
      {/* Filter */}
      <InventoryCheckFilter
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onRefresh={handleRefresh}
        loading={loading}
        totalItems={pagination.total}
        displayedItems={data.length}
      />

      {/* Table */}
      <InventoryCheckTable
        data={data}
        pagination={pagination}
        loading={loading}
        onRefresh={handleRefresh}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onCreateInventoryCheck={handleCreateInventoryCheck}
        onEditInventoryCheck={handleEditInventoryCheck}
        onDeleteInventoryCheck={handleDeleteInventoryCheck}
        onViewDetail={handleViewDetail}
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {/* Dialog */}
      <InventoryCheckDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        inventoryCheck={selectedInventoryCheck}
        onSuccess={handleDialogSuccess}
      />

      {/* Delete Confirmation Dialog */}
      {deleteData && (
        <AlertInventoryCheckDelete
          id={deleteData.id}
          code={deleteData.code}
          open={deleteDialogOpen}
          handleClose={handleCloseDeleteDialog}
        />
      )}
    </Box>
  );
}
