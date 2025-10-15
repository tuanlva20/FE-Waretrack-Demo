import PropTypes from 'prop-types';
import { useCallback, useEffect, useRef, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// project-imports
import { getBrandsList, getCategoriesList } from 'api/goods';

// assets
import { Refresh, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| PRICE FILTER ||============================== //

export default function PriceFilter({
  filters,
  onFiltersChange,
  onRefresh,
  loading,
  totalItems,
  displayedItems
}) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [categoryId, setCategoryId] = useState(filters.categoryId || 'all');
  const [brandId, setBrandId] = useState(filters.brandId || 'all');
  const [sortBy, setSortBy] = useState(filters.sortBy || 'name');
  
  // Dynamic data states
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingBrands, setLoadingBrands] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  
  // Debounce ref for search
  const searchTimeoutRef = useRef(null);
  // Ref for search input to auto-focus
  const searchInputRef = useRef(null);

  // Debounced search function
  const debouncedSearch = useCallback((value) => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set loading state
    setSearchLoading(true);
    
    // Set new timeout
    searchTimeoutRef.current = setTimeout(() => {
      onFiltersChange({
        ...filters,
        search: value,
        page: 1 // Reset to first page
      });
      setSearchLoading(false);
    }, 500); // 500ms delay
  }, [filters, onFiltersChange]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      setSearchLoading(false);
    };
  }, []);

  // Reset search loading when search term changes
  useEffect(() => {
    if (searchTerm === '') {
      setSearchLoading(false);
    }
  }, [searchTerm]);

  // Auto-focus search input when component mounts
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // Load categories and brands on component mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoadingCategories(true);
        const data = await getCategoriesList();
        setCategories(data);
      } catch (error) {
        console.error('Error loading categories:', error);
        setCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    };

    const loadBrands = async () => {
      try {
        setLoadingBrands(true);
        const data = await getBrandsList();
        setBrands(data);
      } catch (error) {
        console.error('Error loading brands:', error);
        setBrands([]);
      } finally {
        setLoadingBrands(false);
      }
    };

    loadCategories();
    loadBrands();
  }, []);

  // Handle refresh - refresh data, filter options, and clear all filters
  const handleRefresh = () => {
    // Clear all filters first
    setSearchTerm('');
    setCategoryId('all');
    setBrandId('all');
    setSortBy('name');
    
    // Clear filters in parent component
    onFiltersChange({
      search: '',
      categoryId: 'all',
      brandId: 'all',
      sortBy: 'name',
      sortDirection: 'asc',
      page: 1,
      pageSize: filters.pageSize || 20
    });
    
    // Refresh main data
    onRefresh();
    
    // Also refresh categories and brands
    const refreshCategories = async () => {
      try {
        setLoadingCategories(true);
        const data = await getCategoriesList();
        setCategories(data);
      } catch (error) {
        console.error('Error refreshing categories:', error);
      } finally {
        setLoadingCategories(false);
      }
    };

    const refreshBrands = async () => {
      try {
        setLoadingBrands(true);
        const data = await getBrandsList();
        setBrands(data);
      } catch (error) {
        console.error('Error refreshing brands:', error);
      } finally {
        setLoadingBrands(false);
      }
    };

    refreshCategories();
    refreshBrands();
  };

  // Handle search with debounce
  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchTerm(value); // Update UI immediately
    
    // Debounce API call
    debouncedSearch(value);
  };

  // Handle immediate filter changes (no debounce needed)
  const handleFilterChange = useCallback((filterKey, value) => {
    onFiltersChange({
      ...filters,
      [filterKey]: value,
      page: 1 // Reset to first page
    });
  }, [filters, onFiltersChange]);

  // Handle category filter
  const handleCategoryChange = (event) => {
    const value = event.target.value;
    setCategoryId(value);
    handleFilterChange('categoryId', value);
  };

  // Handle brand filter
  const handleBrandChange = (event) => {
    const value = event.target.value;
    setBrandId(value);
    handleFilterChange('brandId', value);
  };

  // Handle sort
  const handleSortChange = (event) => {
    const value = event.target.value;
    setSortBy(value);
    handleFilterChange('sortBy', value);
  };

  return (
    <Box
      sx={{
        p: 3,
        bgcolor: 'background.paper',
        borderRadius: 1,
        border: 1,
        borderColor: 'divider',
        mb: 2,
        width: '100%'
      }}
    >
      {/* Search and Filters Row */}
      <Grid container spacing={2} alignItems="center">
        {/* Search Input */}
        <Grid item xs={12} md={5}>
          <TextField
            ref={searchInputRef}
            fullWidth
            size="small"
            placeholder="Tìm kiếm theo tên, mã hàng..."
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchNormal1 size={16} />
                </InputAdornment>
              ),
              endAdornment: searchLoading ? (
                <InputAdornment position="end">
                  <CircularProgress size={16} />
                </InputAdornment>
              ) : null,
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: 'background.paper'
              },
              width: '100%',
              minWidth: '300px'
            }}
          />
        </Grid>

        {/* Category Filter */}
        <Grid item xs={12} md={1.7}>
          <FormControl fullWidth size="small">
            <InputLabel>Nhóm hàng</InputLabel>
            <Select
              value={categoryId}
              label="Nhóm hàng"
              onChange={handleCategoryChange}
              disabled={loadingCategories}
              endAdornment={loadingCategories ? <CircularProgress size={20} /> : null}
            >
              <MenuItem value="all">Tất cả nhóm hàng</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {category.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Brand Filter */}
        <Grid item xs={12} md={1.7}>
          <FormControl fullWidth size="small">
            <InputLabel>Thương hiệu</InputLabel>
            <Select
              value={brandId}
              label="Thương hiệu"
              onChange={handleBrandChange}
              disabled={loadingBrands}
              endAdornment={loadingBrands ? <CircularProgress size={20} /> : null}
            >
              <MenuItem value="all">Tất cả thương hiệu</MenuItem>
              {brands.map((brand) => (
                <MenuItem key={brand.id} value={brand.id}>
                  {brand.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Sort Filter */}
        <Grid item xs={12} md={1.6}>
          <FormControl fullWidth size="small">
            <InputLabel>Sắp xếp</InputLabel>
            <Select
              value={sortBy}
              label="Sắp xếp"
              onChange={handleSortChange}
            >
              <MenuItem value="name">Tên A-Z</MenuItem>
              <MenuItem value="name_desc">Tên Z-A</MenuItem>
              <MenuItem value="createdAt">Mới nhất</MenuItem>
              <MenuItem value="createdAt_desc">Cũ nhất</MenuItem>
              <MenuItem value="costPrice">Giá vốn thấp</MenuItem>
              <MenuItem value="costPrice_desc">Giá vốn cao</MenuItem>
              <MenuItem value="salePrice">Giá bán thấp</MenuItem>
              <MenuItem value="salePrice_desc">Giá bán cao</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Refresh Button */}
        <Grid item xs={12} md={2}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Refresh />}
            onClick={handleRefresh}
            disabled={loading}
            size="small"
          >
            Làm mới
          </Button>
        </Grid>
      </Grid>

      {/* Info and Actions Row */}
      <Stack 
        direction={{ xs: 'column', sm: 'row' }} 
        sx={{ 
          gap: 2, 
          alignItems: 'center', 
          justifyContent: 'space-between',
          mt: 2
        }}
      >
        {/* Item Count */}
        <Typography variant="body2" color="textSecondary">
          Hiển thị {displayedItems} / {totalItems} hàng hóa
        </Typography>

      </Stack>
    </Box>
  );
}

PriceFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalItems: PropTypes.number,
  displayedItems: PropTypes.number
};
