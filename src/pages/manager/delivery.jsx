import { useCallback, useEffect, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useSnackbar } from 'notistack';

// project-imports
import { getDeliveryList } from 'api/delivery';
import MainCard from 'components/MainCard';
import DeliveryTable from 'sections/manager/delivery/DeliveryTable';

// ==============================|| DELIVERY MANAGEMENT PAGE ||============================== //

export default function DeliveryManagementPage() {
  const { enqueueSnackbar } = useSnackbar();
  
  // State for filters and pagination
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    status: 'all',
    employeeId: null,
    startDate: '',
    endDate: '',
    sortBy: 'deliveryDate',
    sortDirection: 'desc'
  });

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // State for data and loading
  const [deliveryData, setDeliveryData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch data function
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getDeliveryList(filters);
      setDeliveryData(data);
    } catch (err) {
      setError(err);
      console.error('Error fetching delivery data:', err);
      
      // Fallback to mock data if API fails
      const mockData = {
        deliveries: [
          {
            id: 1,
            code: 'GH001-081125',
            deliveryDate: '2025-11-08T09:00:00Z',
            employee: {
              id: 1,
              fullName: 'ĐÔNG - XE HUYỆN',
              code: 'DONG001',
              phone: '0123456789'
            },
            totalOrders: 15,
            successOrders: 12,
            failedOrders: 3,
            status: 'Đang giao',
            orders: [
              { id: 1, code: 'DH088706', customer: 'HÀ HUY - ĐẮK ĐOA', status: 'Đang giao' },
              { id: 2, code: 'DH088707', customer: 'KIM LOAN - ĐẮK ĐOA', status: 'Đã giao' }
            ],
            notes: ''
          },
          {
            id: 2,
            code: 'GH002-081125',
            deliveryDate: '2025-11-08T10:00:00Z',
            employee: {
              id: 2,
              fullName: 'MINH - XE HUYỆN',
              code: 'MINH001',
              phone: '0987654321'
            },
            totalOrders: 20,
            successOrders: 18,
            failedOrders: 2,
            status: 'Hoàn thành',
            orders: [],
            notes: 'Giao hàng hoàn thành tốt'
          }
        ],
        pagination: {
          page: 1,
          pageSize: 20,
          total: 2,
          totalPages: 1
        }
      };
      setDeliveryData(mockData);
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
      page: pageIndex + 1
    }));
  }, []);

  // Handle page size change
  const handlePageSizeChange = useCallback((pageSize) => {
    setFilters(prev => ({
      ...prev,
      pageSize,
      page: 1
    }));
  }, []);

  // Show error state
  if (error) {
    return (
      <MainCard>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message || 'Có lỗi xảy ra khi tải dữ liệu giao hàng'}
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
      
      <DeliveryTable
        data={deliveryData?.deliveries || []}
        pagination={deliveryData?.pagination || { page: 1, pageSize: 20, total: 0, totalPages: 0 }}
        loading={isLoading}
        onRefresh={handleRefresh}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />
    </Box>
  );
}
