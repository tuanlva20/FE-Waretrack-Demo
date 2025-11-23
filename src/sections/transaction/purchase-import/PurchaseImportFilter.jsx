import PropTypes from 'prop-types';
import { useCallback, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// third-party
import debounce from 'lodash/debounce';

// project-imports
import MainCard from 'components/MainCard';
import { PurchaseImportStatus } from 'types/purchaseImport';

// assets
import { ArrowDown2, ArrowUp2, RefreshCircle, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| PURCHASE IMPORT FILTER ||============================== //

export default function PurchaseImportFilter({ filters, onFiltersChange, suppliers = [] }) {
  const [localSearch, setLocalSearch] = useState(filters.search || '');

  // Debounced search handler
  const debouncedSearch = useCallback(
    debounce((value) => {
      onFiltersChange({ ...filters, search: value, page: 1 });
    }, 500),
    [filters, onFiltersChange]
  );

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);
    debouncedSearch(value);
  };

  const handleStatusChange = (e) => {
    onFiltersChange({ ...filters, status: e.target.value, page: 1 });
  };

  const handleSupplierChange = (event, newValue) => {
    onFiltersChange({ 
      ...filters, 
      supplierId: newValue ? newValue.id : 'all',
      page: 1 
    });
  };

  const handleStartDateChange = (date) => {
    onFiltersChange({ ...filters, startDate: date, page: 1 });
  };

  const handleEndDateChange = (date) => {
    onFiltersChange({ ...filters, endDate: date, page: 1 });
  };

  const handleSortChange = () => {
    const newDirection = filters.sortDirection === 'asc' ? 'desc' : 'asc';
    onFiltersChange({ ...filters, sortDirection: newDirection });
  };

  const handleRefresh = () => {
    onFiltersChange({ ...filters });
  };

  const handleReset = () => {
    setLocalSearch('');
    onFiltersChange({
      page: 1,
      pageSize: filters.pageSize,
      search: '',
      status: 'all',
      supplierId: 'all',
      startDate: null,
      endDate: null,
      sortBy: 'createdAt',
      sortDirection: 'desc'
    });
  };

  return (
    <MainCard content={false}>
      <Box sx={{ p: 2 }}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Grid container spacing={2} alignItems="center">
          {/* Search */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm theo mã hoặc nhà cung cấp..."
              value={localSearch}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchNormal1 size={18} />
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          {/* Status Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              select
              size="small"
              label="Trạng thái"
              value={filters.status || 'all'}
              onChange={handleStatusChange}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value={PurchaseImportStatus.TEMPORARY}>Phiếu tạm</MenuItem>
              <MenuItem value={PurchaseImportStatus.COMPLETED}>Đã nhập hàng</MenuItem>
              <MenuItem value={PurchaseImportStatus.CANCELLED}>Đã hủy</MenuItem>
            </TextField>
          </Grid>

          {/* Supplier Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <Autocomplete
              size="small"
              options={suppliers}
              getOptionLabel={(option) => option.name || ''}
              value={suppliers.find(s => s.id === filters.supplierId) || null}
              onChange={handleSupplierChange}
              renderInput={(params) => (
                <TextField {...params} label="Nhà cung cấp" />
              )}
            />
          </Grid>

          {/* Start Date */}
          <Grid item xs={12} sm={6} md={2}>
            <DatePicker
              label="Từ ngày"
              value={filters.startDate}
              onChange={handleStartDateChange}
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: 'small'
                }
              }}
            />
          </Grid>

          {/* End Date */}
          <Grid item xs={12} sm={6} md={2}>
            <DatePicker
              label="Đến ngày"
              value={filters.endDate}
              onChange={handleEndDateChange}
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: 'small'
                }
              }}
            />
          </Grid>

          {/* Action Buttons */}
          <Grid item xs={12} sm={6} md={1}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              {/* Sort Direction */}
              <IconButton
                size="small"
                onClick={handleSortChange}
                title={filters.sortDirection === 'asc' ? 'Sắp xếp tăng dần' : 'Sắp xếp giảm dần'}
              >
                {filters.sortDirection === 'asc' ? <ArrowUp2 size={20} /> : <ArrowDown2 size={20} />}
              </IconButton>

              {/* Refresh */}
              <IconButton size="small" onClick={handleRefresh} title="Làm mới">
                <RefreshCircle size={20} />
              </IconButton>
            </Box>
          </Grid>

          {/* Reset Button */}
          <Grid item xs={12}>
            <Button variant="outlined" size="small" onClick={handleReset}>
              Đặt lại bộ lọc
            </Button>
          </Grid>
        </Grid>
        </LocalizationProvider>
      </Box>
    </MainCard>
  );
}

PurchaseImportFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  suppliers: PropTypes.array
};
