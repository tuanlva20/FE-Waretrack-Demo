import { useCallback, useEffect, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { useSnackbar } from 'notistack';

// project-imports
import { getPricingList } from 'api/pricing';
import MainCard from 'components/MainCard';
import { usePriceUpdate } from 'sections/category/goods/pricing/hooks/usePriceUpdate';
import PriceTable from 'sections/category/goods/pricing/PriceTable';

// ==============================|| PRICING PAGE ||============================== //

export default function PricingPage() {
  const { enqueueSnackbar } = useSnackbar();
  const { updatePrices, loading: updateLoading } = usePriceUpdate();
  
  // State cho filters và pagination
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    categoryId: 'all',
    brandId: 'all',
    sortBy: 'name',
    sortDirection: 'asc'
  });

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // State cho data và loading
  const [pricingData, setPricingData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch data function
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getPricingList(filters);
      setPricingData(data);
    } catch (err) {
      setError(err);
      console.error('Error fetching pricing data:', err);
      
      // Fallback to mock data if API fails
      const mockData = {
        goods: [
          {
            id: 1,
            code: 'PL-SCY966/12',
            name: 'SCY966/12 - Núm ty Philip Avent - thức ăn đặc - vỉ đôi (Hộp)',
            description: 'Núm ty cao cấp cho trẻ em',
            images: ['image1.jpg'],
            categoryName: 'Đồ dùng trẻ em',
            brandName: 'Philip Avent',
            costPrice: 163303,
            salePrice: 163303,
            exportPrice: 0,
            stock: 50,
            unitName: 'Hộp',
            isActive: true,
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          },
          {
            id: 2,
            code: 'H-NCDD-HD',
            name: 'Ngũ cốc dinh dưỡng canxi 450g (24g/Th) (Gói HĐ)',
            description: 'Ngũ cốc bổ sung canxi cho trẻ',
            images: ['image2.jpg'],
            categoryName: 'Thực phẩm dinh dưỡng',
            brandName: 'Nestle',
            costPrice: 47142.86,
            salePrice: 55000,
            exportPrice: 0,
            stock: 100,
            unitName: 'Gói',
            isActive: true,
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          }
        ],
        pagination: {
          page: 1,
          pageSize: 20,
          total: 2,
          totalPages: 1
        }
      };
      setPricingData(mockData);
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

  // Handle bulk price update
  const handleBulkPriceUpdate = useCallback(async (editedPrices) => {
    try {
      // Format data for API
      const updates = Object.keys(editedPrices).map(goodsId => {
        const goods = pricingData?.goods?.find(item => item.id === parseInt(goodsId));
        if (!goods) return null;
        
        return Object.keys(editedPrices[goodsId]).map(priceType => ({
          goodsId: parseInt(goodsId),
          priceType,
          newValue: editedPrices[goodsId][priceType],
          oldValue: goods[priceType] || 0
        }));
      }).flat().filter(Boolean);

      if (updates.length === 0) {
        enqueueSnackbar('Không có thay đổi nào để cập nhật', { variant: 'warning' });
        return;
      }

      const result = await updatePrices(updates);
      
      if (result.success) {
        enqueueSnackbar(result.message, { variant: 'success' });
        // Refresh data after successful update
        fetchData();
      } else {
        enqueueSnackbar(result.message, { variant: 'error' });
      }
    } catch (error) {
      console.error('Error updating prices:', error);
      enqueueSnackbar('Có lỗi xảy ra khi cập nhật giá', { variant: 'error' });
    }
  }, [pricingData, updatePrices, fetchData, enqueueSnackbar]);

  // Handle search
  const handleSearch = useCallback((searchTerm) => {
    setFilters(prev => ({
      ...prev,
      search: searchTerm,
      page: 1 // Reset to first page
    }));
  }, []);

  // Handle category filter
  const handleCategoryFilter = useCallback((categoryId) => {
    setFilters(prev => ({
      ...prev,
      categoryId,
      page: 1 // Reset to first page
    }));
  }, []);

  // Handle brand filter
  const handleBrandFilter = useCallback((brandId) => {
    setFilters(prev => ({
      ...prev,
      brandId,
      page: 1 // Reset to first page
    }));
  }, []);

  // Show error state
  if (error) {
    return (
      <MainCard>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message || 'Có lỗi xảy ra khi tải dữ liệu bảng giá'}
        </Alert>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <button onClick={handleRefresh}>Thử lại</button>
        </Box>
      </MainCard>
    );
  }

  // Show loading state - only show loading in table, not in filter
  // if (isLoading) {
  //   return (
  //     <MainCard>
  //       <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
  //         <CircularProgress />
  //       </Box>
  //     </MainCard>
  //   );
  // }

  // Show empty state - only show empty in table, not in filter
  // if (!pricingData?.goods || pricingData.goods.length === 0) {
  //   return (
  //     <MainCard>
  //       <Alert severity="info">
  //         Không có dữ liệu hàng hóa để hiển thị
  //       </Alert>
  //     </MainCard>
  //   );
  // }

  return (
    <Box>
      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <strong>API chưa sẵn sàng:</strong> Đang sử dụng dữ liệu mẫu để test UI. 
          Khi backend API sẵn sàng, sẽ tự động chuyển sang dữ liệu thật.
        </Alert>
      )}
      
      <PriceTable
        data={pricingData?.goods || []}
        pagination={pricingData?.pagination || { page: 1, pageSize: 20, total: 0, totalPages: 0 }}
        loading={isLoading || updateLoading}
        onRefresh={handleRefresh}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onBulkPriceUpdate={handleBulkPriceUpdate}
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />
    </Box>
  );
}
