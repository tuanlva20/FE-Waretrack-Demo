import { useCallback, useEffect, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import { useSnackbar } from 'notistack';

// project-imports
import MainCard from 'components/MainCard';
import ReturnDialog from 'sections/transaction/return/ReturnDialog';
import ReturnInvoiceDialog from 'sections/transaction/return/ReturnInvoiceDialog';
import ReturnTable from 'sections/transaction/return/returntable/ReturnTable';

// ==============================|| RETURN LIST PAGE ||============================== //

export default function ReturnListPage() {
  const { enqueueSnackbar } = useSnackbar();
  
  // State cho filters và pagination
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    status: 'all',
    startDate: '',
    endDate: '',
    sortBy: 'createdAt',
    sortDirection: 'desc'
  });

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // State cho data và loading
  const [returnData, setReturnData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dialog states
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const [showReturnDialog, setShowReturnDialog] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Fetch data function
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      // const data = await getReturnList(filters);
      // setReturnData(data);
      
      // Mock data for now
      const mockData = {
        returns: [],
        pagination: {
          total: 0,
          page: 1,
          pageSize: 20,
          totalPages: 0
        }
      };
      setReturnData(mockData);
    } catch (err) {
      setError(err);
      console.error('Error fetching return data:', err);
      enqueueSnackbar('Không thể tải danh sách phiếu trả hàng', { variant: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [filters, enqueueSnackbar]);

  // Load data on mount and when filters change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle create new return
  const handleCreateReturn = () => {
    setShowInvoiceDialog(true);
  };

  // Handle quick return (without invoice)
  const handleQuickReturn = () => {
    setSelectedInvoice(null);
    setShowInvoiceDialog(false);
    setShowReturnDialog(true);
  };

  // Handle invoice selected
  const handleInvoiceSelect = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceDialog(false);
    setShowReturnDialog(true);
  };

  // Handle return dialog close
  const handleReturnDialogClose = () => {
    setShowReturnDialog(false);
    setSelectedInvoice(null);
  };

  // Handle return created/updated successfully
  const handleReturnSuccess = () => {
    setShowReturnDialog(false);
    setSelectedInvoice(null);
    fetchData(); // Reload data
    enqueueSnackbar('Lưu phiếu trả hàng thành công', { variant: 'success' });
  };

  return (
    <MainCard content={false}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ m: 3, mb: 0 }}>
          Có lỗi xảy ra khi tải dữ liệu. Vui lòng thử lại.
        </Alert>
      )}

      {/* Return Table */}
      <ReturnTable
        data={returnData?.returns || []}
        pagination={returnData?.pagination || { total: 0, page: 1, pageSize: 20, totalPages: 0 }}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        isLoading={isLoading}
        onRefresh={fetchData}
        onCreateReturn={handleCreateReturn}
      />      {/* Invoice Selection Dialog */}
      <ReturnInvoiceDialog
        open={showInvoiceDialog}
        onClose={() => setShowInvoiceDialog(false)}
        onQuickReturn={handleQuickReturn}
        onInvoiceSelect={handleInvoiceSelect}
      />

      {/* Return Dialog */}
      <ReturnDialog
        open={showReturnDialog}
        onClose={handleReturnDialogClose}
        onSuccess={handleReturnSuccess}
        invoice={selectedInvoice}
      />
    </MainCard>
  );
}
