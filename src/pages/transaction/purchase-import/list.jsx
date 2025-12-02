import { useCallback, useEffect, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useSnackbar } from 'notistack';

// project-imports
import { deletePurchaseImport, getPurchaseImportList, searchSuppliers } from 'api/purchaseImport';
import PurchaseImportDialog from 'sections/transaction/purchase-import/PurchaseImportDialog';
import PurchaseImportFilter from 'sections/transaction/purchase-import/PurchaseImportFilter';
import PurchaseImportTable from 'sections/transaction/purchase-import/PurchaseImportTable';

// assets

// ==============================|| PURCHASE IMPORT LIST PAGE ||============================== //

export default function PurchaseImportListPage() {
  const { enqueueSnackbar } = useSnackbar();

  // Filters and pagination
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    status: 'all',
    supplierId: 'all',
    startDate: null,
    endDate: null,
    sortBy: 'createdAt',
    sortDirection: 'desc'
  });

  // Data states
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState([]);

  // Selection
  const [selectedIds, setSelectedIds] = useState([]);

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentPurchaseImport, setCurrentPurchaseImport] = useState(null);

  // Load data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getPurchaseImportList(filters);
      setData(response.data || []);
      setPagination(response.pagination || {});
    } catch (error) {
      console.error('Error loading purchase imports:', error);
      enqueueSnackbar(error.message || 'Lỗi tải danh sách nhập hàng', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filters, enqueueSnackbar]);

  // Load suppliers
  const loadSuppliers = useCallback(async () => {
    try {
      const results = await searchSuppliers('');
      setSuppliers(results || []);
    } catch (error) {
      console.error('Error loading suppliers:', error);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    // loadSuppliers();
  }, [loadSuppliers]);

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // Handle page change
  const handlePageChange = useCallback(
    (pageIndex) => {
      setFilters({ ...filters, page: pageIndex + 1 });
    },
    [filters]
  );

  // Handle page size change
  const handlePageSizeChange = useCallback(
    (pageSize) => {
      setFilters({ ...filters, pageSize, page: 1 });
    },
    [filters]
  );

  // Handle selection
  const handleSelect = useCallback((id, checked) => {
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));
  }, []);

  const handleSelectAll = useCallback((ids) => {
    setSelectedIds(ids);
  }, []);

  // Handle create
  const handleCreate = () => {
    setCurrentPurchaseImport(null);
    setDialogOpen(true);
  };

  // Handle view
  const handleView = (purchaseImport) => {
    setCurrentPurchaseImport(purchaseImport);
    setDialogOpen(true);
  };

  // Handle edit
  const handleEdit = (purchaseImport) => {
    setCurrentPurchaseImport(purchaseImport);
    setDialogOpen(true);
  };

  // Handle delete
  const handleDelete = async (purchaseImport) => {
    if (!window.confirm(`Xác nhận xóa phiếu nhập hàng ${purchaseImport.code}?`)) {
      return;
    }

    try {
      await deletePurchaseImport(purchaseImport.id);
      enqueueSnackbar('Xóa phiếu nhập hàng thành công', { variant: 'success' });
      loadData();
    } catch (error) {
      console.error('Error deleting purchase import:', error);
      enqueueSnackbar(error.message || 'Lỗi xóa phiếu nhập hàng', { variant: 'error' });
    }
  };

  // Handle dialog close
  const handleDialogClose = () => {
    setDialogOpen(false);
    setCurrentPurchaseImport(null);
  };

  // Handle dialog success
  const handleDialogSuccess = () => {
    loadData();
  };

  return (
    <Box>
      <Stack spacing={2}>
        {/* Filter */}
        <PurchaseImportFilter filters={filters} onFiltersChange={handleFiltersChange} suppliers={suppliers} />

        {/* Table */}
        <PurchaseImportTable
          data={data}
          loading={loading}
          pagination={pagination}
          selectedIds={selectedIds}
          onSelect={handleSelect}
          onSelectAll={handleSelectAll}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onCreate={handleCreate}
        />
      </Stack>

      {/* Dialog */}
      <PurchaseImportDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        purchaseImport={currentPurchaseImport}
        onSuccess={handleDialogSuccess}
      />
    </Box>
  );
}
