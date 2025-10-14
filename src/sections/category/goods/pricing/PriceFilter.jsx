import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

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

  // Handle search
  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    onFiltersChange({
      ...filters,
      search: value,
      page: 1 // Reset to first page
    });
  };

  // Handle category filter
  const handleCategoryChange = (event) => {
    const value = event.target.value;
    setCategoryId(value);
    onFiltersChange({
      ...filters,
      categoryId: value,
      page: 1 // Reset to first page
    });
  };

  // Handle brand filter
  const handleBrandChange = (event) => {
    const value = event.target.value;
    setBrandId(value);
    onFiltersChange({
      ...filters,
      brandId: value,
      page: 1 // Reset to first page
    });
  };

  // Handle sort
  const handleSortChange = (event) => {
    const value = event.target.value;
    setSortBy(value);
    onFiltersChange({
      ...filters,
      sortBy: value,
      page: 1 // Reset to first page
    });
  };

  return (
    <Box
      sx={{
        p: 3,
        bgcolor: 'background.paper',
        borderRadius: 1,
        border: 1,
        borderColor: 'divider',
        mb: 2
      }}
    >
      {/* Search and Filters Row */}
      <Grid container spacing={2} alignItems="center">
        {/* Search Input */}
        <Grid item xs={12} md={4}>
          <TextField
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
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: 'background.paper'
              }
            }}
          />
        </Grid>

        {/* Category Filter */}
        <Grid item xs={12} md={2.5}>
          <FormControl fullWidth size="small">
            <InputLabel>Nhóm hàng</InputLabel>
            <Select
              value={categoryId}
              label="Nhóm hàng"
              onChange={handleCategoryChange}
            >
              <MenuItem value="all">Tất cả nhóm hàng</MenuItem>
              <MenuItem value="1">Đồ dùng trẻ em</MenuItem>
              <MenuItem value="2">Thực phẩm dinh dưỡng</MenuItem>
              <MenuItem value="3">Bánh kẹo</MenuItem>
              <MenuItem value="4">Đồ chơi</MenuItem>
              <MenuItem value="5">Sữa bột</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Brand Filter */}
        <Grid item xs={12} md={2.5}>
          <FormControl fullWidth size="small">
            <InputLabel>Thương hiệu</InputLabel>
            <Select
              value={brandId}
              label="Thương hiệu"
              onChange={handleBrandChange}
            >
              <MenuItem value="all">Tất cả thương hiệu</MenuItem>
              <MenuItem value="1">Philip Avent</MenuItem>
              <MenuItem value="2">Nestle</MenuItem>
              <MenuItem value="3">Kico</MenuItem>
              <MenuItem value="4">Fisher Price</MenuItem>
              <MenuItem value="5">Similac</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Sort Filter */}
        <Grid item xs={12} md={2}>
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
        <Grid item xs={12} md={1}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Refresh />}
            onClick={onRefresh}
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

        {/* Action Buttons */}
        <Stack direction="row" sx={{ gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<SearchNormal1 />}
            size="small"
            onClick={() => {
              // Reset all filters
              setSearchTerm('');
              setCategoryId('all');
              setBrandId('all');
              setSortBy('name');
              onFiltersChange({
                search: '',
                categoryId: 'all',
                brandId: 'all',
                sortBy: 'name',
                sortDirection: 'asc',
                page: 1,
                pageSize: filters.pageSize || 20
              });
            }}
          >
            Xóa bộ lọc
          </Button>
        </Stack>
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
