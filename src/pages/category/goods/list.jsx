import { useCallback, useEffect, useRef, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// project-imports
import { getAllUnits, getBrandsList, getCategoriesList, getGoodsList } from 'api/goods';
import { openSnackbar } from 'api/snackbar';
// Breadcrumbs đã được xóa
import { GRID_COMMON_SPACING } from 'config';
import GoodsImportDialog from 'sections/category/goods/GoodsImportDialog';
import GoodsTable from 'sections/category/goods/GoodsTable';
import ComponentSkeleton from 'sections/components-overview/ComponentSkeleton';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
// Icons đã được di chuyển vào GoodsTable component

// ==============================|| GOODS - LIST PAGE ||============================== //

export default function GoodsListPage() {
  const [goods, setGoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [hasInitialLoaded, setHasInitialLoaded] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  });

  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    categoryId: 'all',
    brandId: 'all',
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortDirection: 'desc'
  });

  // Local search state for debouncing
  const [searchInput, setSearchInput] = useState('');
  const searchTimerRef = useRef(null);

  // Load initial data on mount
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        const [goodsResponse, categoriesData, brandsData, unitsData] = await Promise.all([
          getGoodsList(filters),
          getCategoriesList(),
          getBrandsList(),
          getAllUnits()
        ]);

        setGoods(goodsResponse.goods || []);
        setPagination({
          page: filters.page, // Giữ nguyên page từ filters (1-based)
          pageSize: filters.pageSize,
          total: goodsResponse.pagination?.total || 0,
          totalPages: goodsResponse.pagination?.totalPages || 0
        });
        setCategories(categoriesData);
        setBrands(brandsData);
        setUnits(unitsData);
        setHasInitialLoaded(true);
      } catch (error) {
        const parsedError = parseApiError(error);
        const friendlyMessage = getFriendlyErrorMessage(parsedError);

        openSnackbar({
          open: true,
          message: `Lỗi khi tải dữ liệu: ${friendlyMessage}`,
          variant: 'alert',
          alert: { color: 'error' }
        });
        console.error('Error loading initial data:', parsedError);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const loadGoods = useCallback(async () => {
    console.log('loadGoods called with filters:', filters);
    setTableLoading(true);
    try {
      const response = await getGoodsList(filters);
      console.log('API response pagination:', response.pagination);
      setGoods(response.goods || []);
      const newPagination = {
        page: filters.page, // Giữ nguyên page từ filters (1-based)
        pageSize: filters.pageSize,
        total: response.pagination?.total || 0,
        totalPages: response.pagination?.totalPages || 0
      };
      console.log('Setting pagination to:', newPagination);
      setPagination(newPagination);
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);

      openSnackbar({
        open: true,
        message: `Lỗi khi tải dữ liệu: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('Error loading goods:', parsedError);
    } finally {
      setTableLoading(false);
    }
  }, [filters]);

  // Load goods when filters change (trừ lần đầu)
  useEffect(() => {
    // Chỉ load lại goods sau khi đã load lần đầu
    if (hasInitialLoaded) {
      loadGoods();
    }
  }, [loadGoods, hasInitialLoaded]);

  const handleFilterChange = (field, value) => {
    console.log('handleFilterChange:', { field, value, currentPage: filters.page });
    setFilters((prev) => {
      const newFilters = {
        ...prev,
        [field]: value,
        // Chỉ reset page về 1 khi thay đổi pageSize, không reset khi thay đổi page
        page: field === 'pageSize' ? 1 : field === 'page' ? value + 1 : prev.page // Convert 0-based to 1-based for backend
      };
      console.log('New filters:', newFilters);
      return newFilters;
    });
  };

  const handleSearchChange = (value) => {
    // Update local input immediately for responsive UI
    setSearchInput(value);
    
    // Clear previous timer
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    
    // Debounce: wait 500ms after user stops typing before calling API
    searchTimerRef.current = setTimeout(() => {
      setFilters((prev) => ({
        ...prev,
        search: value,
        page: 1 // Reset to first page when search changes (1-based)
      }));
    }, 500);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const handleSortChange = (value) => {
    const [sortBy, sortDirection] = value.split(':');
    setFilters((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
      page: 1 // Reset to first page when sort changes (1-based)
    }));
  };

  const handleRefresh = () => {
    loadGoods();
  };

  const handleImportClose = (shouldRefresh) => {
    setShowImportDialog(false);
    if (shouldRefresh) {
      handleRefresh();
    }
  };

  const handleImport = () => {
    setShowImportDialog(true);
  };

  // Breadcrumbs đã được xóa

  if (loading) {
    return <ComponentSkeleton />;
  }

  return (
    <>
      <Grid container spacing={GRID_COMMON_SPACING}>
        {/* Page Header */}
        <Grid size={12}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Box>
                <Typography variant="h4" gutterBottom>
                  Quản lý Hàng Hóa
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Quản lý thông tin hàng hóa, giá cả và tồn kho
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </Grid>

        {/* Filters */}
        <Grid size={12}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              p: 2,
              backgroundColor: 'background.paper',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <TextField
              size="small"
              placeholder="Tìm kiếm theo tên, mã hàng..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              sx={{ minWidth: 250 }}
            />

            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Nhóm hàng</InputLabel>
              <Select value={filters.categoryId} label="Nhóm hàng" onChange={(e) => handleFilterChange('categoryId', e.target.value)}>
                <MenuItem value="all">Tất cả nhóm hàng</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Thương hiệu</InputLabel>
              <Select value={filters.brandId} label="Thương hiệu" onChange={(e) => handleFilterChange('brandId', e.target.value)}>
                <MenuItem value="all">Tất cả thương hiệu</MenuItem>
                {brands.map((brand) => (
                  <MenuItem key={brand.id} value={brand.id}>
                    {brand.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Sắp xếp</InputLabel>
              <Select
                value={`${filters.sortBy}:${filters.sortDirection}`}
                label="Sắp xếp"
                onChange={(e) => handleSortChange(e.target.value)}
              >
                <MenuItem value="name:asc">Tên A-Z</MenuItem>
                <MenuItem value="name:desc">Tên Z-A</MenuItem>
                <MenuItem value="code:asc">Mã hàng A-Z</MenuItem>
                <MenuItem value="code:desc">Mã hàng Z-A</MenuItem>
                <MenuItem value="salePrice:asc">Giá thấp đến cao</MenuItem>
                <MenuItem value="salePrice:desc">Giá cao đến thấp</MenuItem>
                <MenuItem value="stock:asc">Tồn kho ít đến nhiều</MenuItem>
                <MenuItem value="stock:desc">Tồn kho nhiều đến ít</MenuItem>
                <MenuItem value="createdAt:desc">Mới nhất</MenuItem>
                <MenuItem value="createdAt:asc">Cũ nhất</MenuItem>
              </Select>
            </FormControl>

            <Box sx={{ flexGrow: 1 }} />

            <Typography variant="body2" color="textSecondary" sx={{ alignSelf: 'center' }}>
              Tổng: {pagination.total} hàng hóa
            </Typography>
          </Stack>
        </Grid>

        {/* Main Table */}
        <Grid size={12}>
          <GoodsTable
            data={goods}
            pagination={pagination}
            categories={categories}
            brands={brands}
            units={units}
            loading={tableLoading}
            onRefresh={handleRefresh}
            onImport={handleImport}
            onPageChange={(page) => handleFilterChange('page', page)}
            onPageSizeChange={(pageSize) => handleFilterChange('pageSize', pageSize)}
          />
        </Grid>
      </Grid>

      {/* Import Dialog */}
      <GoodsImportDialog open={showImportDialog} onClose={handleImportClose} />
    </>
  );
}
