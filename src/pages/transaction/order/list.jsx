import { useCallback, useEffect, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useSnackbar } from 'notistack';

// project-imports
import { assignDelivery } from 'api/delivery';
import { getOrderList } from 'api/order';
import MainCard from 'components/MainCard';
import OrderDetailDialog from 'sections/transaction/order/OrderDetailDialog';
import OrderDialog from 'sections/transaction/order/OrderDialog';
import OrderTable from 'sections/transaction/order/ordertable/OrderTable';

// assets

// ==============================|| ORDER LIST PAGE ||============================== //

export default function OrderListPage() {
  const { enqueueSnackbar } = useSnackbar();
  
  // State cho filters và pagination
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    status: 'all',
    salesChannel: 'all',
    startDate: '',
    endDate: '',
    sortBy: 'createdAt',
    sortDirection: 'desc',
    tabType: 'all'
  });

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // State cho data và loading
  const [orderData, setOrderData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dialog states
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isProcessMode, setIsProcessMode] = useState(false);

  // Fetch data function
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getOrderList(filters);
      setOrderData(data);
    } catch (err) {
      setError(err);
      console.error('Error fetching order data:', err);
      
      // Fallback to mock data if API fails
      const allOrders = [
        {
          id: 1,
          code: 'DH088706',
          status: 'Phiếu tạm',
          createdAt: '2024-10-14T16:28:00Z',
          expectedDeliveryDate: '2024-10-15T09:00:00Z',
          notes: 'Trả hàng tích lũy 1 gói mini 120g.',
          salesChannel: 'Bán Nhanh',
          totalAmount: 822000,
          paidAmount: 0,
          discountAmount: 0,
          customer: {
            id: 1,
            code: 'TH-HHUDD',
            name: 'HÀ HUY - ĐẮK ĐOA',
            phone: '0123456789',
            email: 'hahuy@example.com',
            address: 'Đắk Đoa, Gia Lai'
          },
          receiver: {
            id: 1,
            name: 'ĐÔNG - XE HUYỆN (81A - 012.58)',
            code: 'DONG001',
            phone: '0123456789'
          },
          creator: {
            id: 1,
            name: 'PHƯƠNG - ONE ONE (0972.963.844)',
            code: 'PHUONG001',
            phone: '0972963844'
          },
          priceTable: 'Bảng giá chung',
          items: [
            {
              id: 1,
              goodsCode: 'O-PM118',
              goodsName: 'Bánh gạo phô mai ngô 118g (20g/Th) (Thùng)',
              quantity: 1,
              unitPrice: 442000,
              discount: 0,
              salePrice: 442000,
              totalPrice: 442000,
              unitName: 'Thùng',
              isPromotion: false,
              stock: 50
            },
            {
              id: 2,
              goodsCode: 'O-PM118L',
              goodsName: 'Bánh gạo phô mai ngô 118g (20g/Th) (Gói)',
              quantity: 2,
              unitPrice: 22100,
              discount: 22100,
              salePrice: 0,
              totalPrice: 0,
              unitName: 'Gói',
              isPromotion: true,
              promotionType: 'KM',
              stock: 100
            }
          ],
          promotionNotes: 'mặc định: Mua 1 Bánh gạo Ichi mini 120g vị cay (20g/Th) (Thùng), tặng 3 Bánh gạo Ichi mini 120g vị cay (20g/Th)'
        },
        {
          id: 2,
          code: 'DH088707',
          status: 'Đã xác nhận',
          createdAt: '2024-10-14T16:29:00Z',
          expectedDeliveryDate: '2024-10-15T10:00:00Z',
          notes: '',
          salesChannel: 'Bán Giao Hàng',
          totalAmount: 408000,
          paidAmount: 0,
          discountAmount: 0,
          customer: {
            id: 2,
            code: 'KIM-LOAN',
            name: 'KIM LOAN - ĐẮK ĐOA',
            phone: '0987654321',
            email: 'kimloan@example.com',
            address: 'Đắk Đoa, Gia Lai'
          },
          receiver: {
            id: 2,
            name: 'MINH - XE HUYỆN (81B - 012.59)',
            code: 'MINH001',
            phone: '0987654321'
          },
          creator: {
            id: 2,
            name: 'TUYẾT - NV: ONE ONE',
            code: 'TUYET001',
            phone: '0987654321'
          },
          priceTable: 'Bảng giá chung',
          items: [
            {
              id: 3,
              goodsCode: 'O-IC120',
              goodsName: 'Bánh gạo Ichi mini 120g vị cay (20g/Th) (Thùng)',
              quantity: 1,
              unitPrice: 380000,
              discount: 0,
              salePrice: 380000,
              totalPrice: 380000,
              unitName: 'Thùng',
              isPromotion: false,
              stock: 30
            }
          ],
          promotionNotes: ''
        },
        {
          id: 3,
          code: 'DH088708',
          status: 'Phiếu tạm',
          createdAt: '2024-10-14T17:00:00Z',
          expectedDeliveryDate: '2024-10-16T09:00:00Z',
          notes: 'Đơn hàng test',
          salesChannel: 'Bán Nhanh',
          totalAmount: 250000,
          paidAmount: 0,
          discountAmount: 0,
          customer: {
            id: 3,
            code: 'TEST-001',
            name: 'KHÁCH HÀNG TEST',
            phone: '0123456789',
            email: 'test@example.com',
            address: 'Test Address'
          },
          receiver: {
            id: 3,
            name: 'RECEIVER TEST',
            code: 'REC001',
            phone: '0123456789'
          },
          creator: {
            id: 3,
            name: 'CREATOR TEST',
            code: 'CRE001',
            phone: '0123456789'
          },
          priceTable: 'Bảng giá chung',
          items: [
            {
              id: 4,
              goodsCode: 'TEST-001',
              goodsName: 'Sản phẩm test',
              quantity: 1,
              unitPrice: 250000,
              discount: 0,
              salePrice: 250000,
              totalPrice: 250000,
              unitName: 'Cái',
              isPromotion: false,
              stock: 100
            }
          ],
          promotionNotes: ''
        }
      ];

      // Filter orders based on tabType
      let filteredOrders = allOrders;
      if (filters.tabType === 'temporary') {
        filteredOrders = allOrders.filter(order => order.status === 'Phiếu tạm');
      } else if (filters.tabType === 'processed') {
        filteredOrders = allOrders.filter(order => order.status !== 'Phiếu tạm');
      }

      const mockData = {
        orders: filteredOrders,
        pagination: {
          page: 1,
          pageSize: 20,
          total: filteredOrders.length,
          totalPages: 1
        }
      };
      setOrderData(mockData);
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

  // Handle create new order
  const handleCreateOrder = useCallback(() => {
    setSelectedOrder(null);
    setShowCreateDialog(true);
  }, []);

  // Handle edit order
  const handleEditOrder = useCallback((order) => {
    setSelectedOrder(order);
    setIsProcessMode(false);
    setShowCreateDialog(true);
  }, []);

  // Handle process order (xử lý đơn hàng)
  const handleProcessOrder = useCallback((order) => {
    setSelectedOrder(order);
    setIsProcessMode(true);
    setShowCreateDialog(true);
  }, []);

  // Handle view order detail
  const handleViewOrderDetail = useCallback((order) => {
    setSelectedOrder(order);
    setShowDetailDialog(true);
  }, []);

  // Handle dialog close
  const handleDialogClose = useCallback((shouldRefresh = false) => {
    setShowCreateDialog(false);
    setShowDetailDialog(false);
    setSelectedOrder(null);
    setIsProcessMode(false);
    if (shouldRefresh) {
      handleRefresh();
    }
  }, [handleRefresh]);

  // Handle delivery assignment
  const handleDeliveryAssign = useCallback(async (deliveryData) => {
    try {
      await assignDelivery(deliveryData);
      enqueueSnackbar('Cài đặt giao hàng thành công', { variant: 'success' });
      handleRefresh();
    } catch (error) {
      console.error('Error assigning delivery:', error);
      
      // Handle specific error code DEL_003
      if (error.errorCode === 'DEL_003') {
        enqueueSnackbar('Đơn hàng đã được giao. Vui lòng chọn đơn khác!', { variant: 'error' });
      } else {
        // Generic error message
        const errorMessage = error.errorMessage || error.message || 'Lỗi khi cài đặt giao hàng';
        enqueueSnackbar(errorMessage, { variant: 'error' });
      }
    }
  }, [enqueueSnackbar, handleRefresh]);

  // Show error state
  if (error) {
    return (
      <MainCard>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message || 'Có lỗi xảy ra khi tải dữ liệu đơn hàng'}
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
      
      <OrderTable
        data={orderData?.orders || []}
        pagination={orderData?.pagination || { page: 1, pageSize: 20, total: 0, totalPages: 0 }}
        loading={isLoading}
        onRefresh={handleRefresh}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onCreateOrder={handleCreateOrder}
        onEditOrder={handleEditOrder}
        onProcessOrder={handleProcessOrder}
        onViewOrderDetail={handleViewOrderDetail}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onDeliveryAssign={handleDeliveryAssign}
      />

      {/* Create/Edit Order Dialog */}
      <OrderDialog
        open={showCreateDialog}
        onClose={handleDialogClose}
        editData={selectedOrder}
        isProcessMode={isProcessMode}
      />

      {/* Order Detail Dialog */}
      <OrderDetailDialog
        open={showDetailDialog}
        onClose={handleDialogClose}
        order={selectedOrder}
        onRefresh={handleRefresh}
      />
    </Box>
  );
}
