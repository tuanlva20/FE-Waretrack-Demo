import { useCallback, useEffect, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useSnackbar } from 'notistack';

// project-imports
import { deletePromotion, getPromotionList } from 'api/promotion';
import MainCard from 'components/MainCard';
import PromotionDialog from 'sections/manager/promotion/PromotionDialog';
import PromotionTable from 'sections/manager/promotion/PromotionTable';

// ==============================|| PROMOTION MANAGEMENT PAGE ||============================== //

export default function PromotionManagementPage() {
  const { enqueueSnackbar } = useSnackbar();
  
  // State for filters and pagination
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    status: 'all',
    type: 'all',
    startDate: '',
    endDate: '',
    sortBy: 'startDate',
    sortDirection: 'desc'
  });

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // State for data and loading
  const [promotionData, setPromotionData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dialog states
  const [showDialog, setShowDialog] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState(null);

  // Fetch data function
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getPromotionList(filters);
      setPromotionData(data);
    } catch (err) {
      setError(err);
      console.error('Error fetching promotion data:', err);
      
      // Fallback to mock data if API fails
      const mockData = {
        promotions: [
          {
            id: 1,
            code: 'RONG BIỂN - RB11G - 24T2',
            name: 'mặc định',
            type: 'Hàng hóa',
            promotionType: 'Mua hàng tặng hàng',
            startDate: '2025-11-08T14:04:00Z',
            endDate: '2026-05-08T14:04:00Z',
            status: 'Kích hoạt',
            notes: 'Ghi chú test',
            purchaseItems: [
              {
                id: 1,
                quantity: 20,
                unitName: 'Gói',
                goods: {
                  id: 101,
                  code: 'DD-RB11',
                  name: 'Rong biển 11g (60g/Th) (Gói)',
                  unitName: 'Gói',
                  convertedUnits: [
                    { id: 201, unitName: 'Thùng', conversionRate: 60 }
                  ]
                }
              },
              {
                id: 3,
                quantity: 10,
                unitName: 'Thùng',
                goods: {
                  id: 102,
                  code: 'DD-RB22',
                  name: 'Rong biển 22g (120g/Th)',
                  unitName: 'Gói',
                  convertedUnits: [
                    { id: 202, unitName: 'Thùng', conversionRate: 30 }
                  ]
                }
              }
            ],
            giftItems: [
              {
                id: 1,
                quantity: 2,
                unitName: 'Gói',
                goods: {
                  id: 103,
                  code: 'DD-RB11-TB',
                  name: 'Rong biển 11g (60g/Th) (Gói TB)',
                  unitName: 'Gói',
                  convertedUnits: []
                }
              },
              {
                id: 4,
                quantity: 1,
                unitName: 'Thùng',
                goods: {
                  id: 104,
                  code: 'DD-RB22-TB',
                  name: 'Rong biển 22g (120g/Th) (TB)',
                  unitName: 'Gói',
                  convertedUnits: [
                    { id: 203, unitName: 'Thùng', conversionRate: 30 }
                  ]
                }
              }
            ]
          },
          {
            id: 2,
            code: 'O-N150L - 24T2',
            name: 'mặc định',
            type: 'Hàng hóa',
            promotionType: 'Mua hàng tặng hàng',
            startDate: '2025-11-08T14:00:00Z',
            endDate: '2026-05-08T14:00:00Z',
            status: 'Chưa áp dụng',
            notes: '',
            purchaseItems: [
              {
                id: 2,
                quantity: 1,
                unitName: 'Gói',
                goods: {
                  id: 105,
                  code: 'O-N150L',
                  name: 'Bánh gạo One ngọt 150g (20g/Th) (Gói)',
                  unitName: 'Gói',
                  convertedUnits: [
                    { id: 204, unitName: 'Thùng', conversionRate: 20 }
                  ]
                }
              }
            ],
            giftItems: [
              {
                id: 2,
                quantity: 1,
                unitName: 'Gói',
                goods: {
                  id: 106,
                  code: 'O-N219-1',
                  name: 'Bánh gạo One ngọt 219g (20g/Th) (Gói)',
                  unitName: 'Gói',
                  convertedUnits: []
                }
              }
            ]
          }
        ],
        pagination: {
          page: 1,
          pageSize: 20,
          total: 2,
          totalPages: 1
        }
      };
      setPromotionData(mockData);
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

  // Handle create promotion
  const handleCreatePromotion = useCallback(() => {
    setSelectedPromotion(null);
    setShowDialog(true);
  }, []);

  // Handle edit promotion
  const handleEditPromotion = useCallback((promotion) => {
    setSelectedPromotion(promotion);
    setShowDialog(true);
  }, []);

  // Handle delete promotion
  const handleDeletePromotion = useCallback(async (promotionId) => {
    try {
      await deletePromotion(promotionId);
      enqueueSnackbar('Xóa chương trình khuyến mãi thành công', { variant: 'success' });
      handleRefresh();
    } catch (error) {
      console.error('Error deleting promotion:', error);
      enqueueSnackbar('Lỗi khi xóa chương trình khuyến mãi', { variant: 'error' });
    }
  }, [enqueueSnackbar, handleRefresh]);

  // Handle dialog close
  const handleDialogClose = useCallback((shouldRefresh = false) => {
    setShowDialog(false);
    setSelectedPromotion(null);
    if (shouldRefresh) {
      handleRefresh();
    }
  }, [handleRefresh]);

  // Show error state
  if (error) {
    return (
      <MainCard>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message || 'Có lỗi xảy ra khi tải dữ liệu khuyến mãi'}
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
      
      <PromotionTable
        data={promotionData?.promotions || []}
        pagination={promotionData?.pagination || { page: 1, pageSize: 20, total: 0, totalPages: 0 }}
        loading={isLoading}
        onRefresh={handleRefresh}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onCreatePromotion={handleCreatePromotion}
        onEditPromotion={handleEditPromotion}
        onDeletePromotion={handleDeletePromotion}
      />

      {/* Create/Edit Promotion Dialog */}
      <PromotionDialog
        open={showDialog}
        onClose={handleDialogClose}
        editData={selectedPromotion}
      />
    </Box>
  );
}
