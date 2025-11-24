import { useCallback, useEffect, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useSnackbar } from 'notistack';

// project-imports
import { getHistoryList } from 'api/history';
import MainCard from 'components/MainCard';
import HistoryDetailDialog from 'sections/transaction/history/HistoryDetailDialog';
import HistoryTable from 'sections/transaction/history/HistoryTable';

// ==============================|| HISTORY LIST PAGE ||============================== //

export default function HistoryListPage() {
  const { enqueueSnackbar } = useSnackbar();
  
  // State cho filters và pagination
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    actionType: 'all',
    orderId: '',
    orderCode: '',
    changedBy: '',
    startDate: '',
    endDate: '',
    sortBy: 'changedAt',
    sortDirection: 'desc'
  });

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // State cho data và loading
  const [historyData, setHistoryData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dialog states
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState(null);

  // Fetch data function
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getHistoryList(filters);
      setHistoryData(data);
    } catch (err) {
      setError(err);
      console.error('Error fetching history data:', err);
      
      // Fallback to mock data if API fails
      const mockHistoryRecords = [
        {
          id: 'hist_001',
          orderId: 'order_123',
          orderCode: 'DH949771/15',
          actionType: 'STATUS_CHANGE',
          changedAt: '2025-11-23T10:30:00Z',
          changedBy: {
            id: 'user_123',
            name: 'Lương Vũ Ánh Tuấn',
            email: 'tuanlva@example.com'
          },
          changesSummary: "Cập nhật trạng thái từ 'Phiếu tạm' sang 'Đã xử lý'",
          fieldsChanged: ['status', 'processedAt'],
          hasSnapshot: true
        },
        {
          id: 'hist_002',
          orderId: 'order_123',
          orderCode: 'DH949771/15',
          actionType: 'UPDATE',
          changedAt: '2025-11-23T09:15:00Z',
          changedBy: {
            id: 'user_456',
            name: 'Nguyễn Văn A',
            email: 'nguyenvana@example.com'
          },
          changesSummary: 'Cập nhật ghi chú và số lượng sản phẩm',
          fieldsChanged: ['notes', 'items[0].quantity'],
          hasSnapshot: true
        },
        {
          id: 'hist_003',
          orderId: 'order_124',
          orderCode: 'DH088706',
          actionType: 'CREATE',
          changedAt: '2025-11-20T19:41:00Z',
          changedBy: {
            id: 'user_123',
            name: 'Lương Vũ Ánh Tuấn',
            email: 'tuanlva@example.com'
          },
          changesSummary: 'Tạo đơn hàng mới',
          fieldsChanged: [],
          hasSnapshot: true
        },
        {
          id: 'hist_004',
          orderId: 'order_125',
          orderCode: 'DH088707',
          actionType: 'UPDATE',
          changedAt: '2025-11-22T14:20:00Z',
          changedBy: {
            id: 'user_789',
            name: 'Trần Thị B',
            email: 'tranthib@example.com'
          },
          changesSummary: 'Cập nhật thông tin khách hàng',
          fieldsChanged: ['customer.phone', 'customer.address'],
          hasSnapshot: true
        },
        {
          id: 'hist_005',
          orderId: 'order_123',
          orderCode: 'DH949771/15',
          actionType: 'PAYMENT_UPDATE',
          changedAt: '2025-11-23T11:00:00Z',
          changedBy: {
            id: 'user_456',
            name: 'Nguyễn Văn A',
            email: 'nguyenvana@example.com'
          },
          changesSummary: 'Cập nhật thanh toán: Đã thu 2,100,000đ',
          fieldsChanged: ['paidAmount', 'paymentStatus'],
          hasSnapshot: true
        }
      ];

      const mockData = {
        content: mockHistoryRecords,
        page: 0,
        pageSize: 20,
        totalElements: mockHistoryRecords.length,
        totalPages: 1,
        isFirst: true,
        isLast: true
      };
      setHistoryData(mockData);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  // Fetch data on mount and when filters change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    fetchData();
  }, [fetchData]);

  // Handle page change
  const handlePageChange = useCallback((pageIndex) => {
    setFilters(prev => ({
      ...prev,
      page: pageIndex + 1 // Convert 0-based to 1-based
    }));
  }, []);

  // Handle page size change
  const handlePageSizeChange = useCallback((pageSize) => {
    setFilters(prev => ({
      ...prev,
      pageSize,
      page: 1 // Reset to first page
    }));
  }, []);

  // Handle view history detail
  const handleViewHistoryDetail = useCallback((historyRecord) => {
    setSelectedHistory(historyRecord);
    setShowDetailDialog(true);
  }, []);

  // Handle dialog close
  const handleDialogClose = useCallback((shouldRefresh = false) => {
    setShowDetailDialog(false);
    setSelectedHistory(null);
    if (shouldRefresh) {
      handleRefresh();
    }
  }, [handleRefresh]);

  // Show error state
  if (error && !historyData) {
    return (
      <MainCard>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message || 'Có lỗi xảy ra khi tải dữ liệu lịch sử'}
        </Alert>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Button variant="contained" onClick={handleRefresh}>
            Thử lại
          </Button>
        </Box>
      </MainCard>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <strong>API chưa sẵn sàng:</strong> Đang sử dụng dữ liệu mẫu để test UI. 
          Khi backend API sẵn sàng, sẽ tự động chuyển sang dữ liệu thật.
        </Alert>
      )}
      
      <HistoryTable
        data={historyData?.content || []}
        pagination={{
          page: (historyData?.page || 0) + 1, // Convert 0-based to 1-based
          pageSize: historyData?.pageSize || 20,
          total: historyData?.totalElements || 0,
          totalPages: historyData?.totalPages || 0
        }}
        loading={isLoading}
        onRefresh={handleRefresh}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onViewDetail={handleViewHistoryDetail}
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {/* History Detail Dialog */}
      <HistoryDetailDialog
        open={showDetailDialog}
        onClose={handleDialogClose}
        historyRecord={selectedHistory}
        onRefresh={handleRefresh}
      />
    </Box>
  );
}
