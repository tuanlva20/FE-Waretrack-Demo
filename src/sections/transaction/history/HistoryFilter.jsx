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
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// project-imports
import { getActionTypeOptions } from 'api/history';

// assets
import { Calendar1, Refresh, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| HISTORY FILTER ||============================== //

export default function HistoryFilter({
  filters,
  onFiltersChange,
  onRefresh,
  loading,
  totalItems,
  displayedItems
}) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [actionType, setActionType] = useState(filters.actionType || 'all');
  const [startDate, setStartDate] = useState(filters.startDate ? new Date(filters.startDate) : null);
  const [endDate, setEndDate] = useState(filters.endDate ? new Date(filters.endDate) : null);
  const [sortBy, setSortBy] = useState(filters.sortBy || 'changedAt');
  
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

  // Handle refresh - refresh data, filter options, and clear all filters
  const handleRefresh = () => {
    // Clear all filters first
    setSearchTerm('');
    setActionType('all');
    setStartDate(null);
    setEndDate(null);
    setSortBy('changedAt');
    
    // Clear filters in parent component
    onFiltersChange({
      search: '',
      actionType: 'all',
      startDate: '',
      endDate: '',
      sortBy: 'changedAt',
      sortDirection: 'desc',
      page: 1,
      pageSize: filters.pageSize || 20
    });
    
    // Refresh main data
    onRefresh();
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

  // Handle action type filter
  const handleActionTypeChange = (event) => {
    const value = event.target.value;
    setActionType(value);
    handleFilterChange('actionType', value);
  };

  // Handle sort
  const handleSortChange = (event) => {
    const value = event.target.value;
    setSortBy(value);
    handleFilterChange('sortBy', value);
  };

  // Handle start date change
  const handleStartDateChange = (date) => {
    setStartDate(date);
    handleFilterChange('startDate', date ? date.toISOString().split('T')[0] : '');
  };

  // Handle end date change
  const handleEndDateChange = (date) => {
    setEndDate(date);
    handleFilterChange('endDate', date ? date.toISOString().split('T')[0] : '');
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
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
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              ref={searchInputRef}
              fullWidth
              size="small"
              placeholder="Tìm kiếm theo mã đơn hàng, người thay đổi..."
              value={searchTerm}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    {searchLoading ? (
                      <CircularProgress size={20} />
                    ) : (
                      <SearchNormal1 size={20} />
                    )}
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          {/* Action Type Filter */}
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Loại thay đổi</InputLabel>
              <Select
                value={actionType}
                label="Loại thay đổi"
                onChange={handleActionTypeChange}
              >
                {getActionTypeOptions().map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Start Date Filter */}
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <DatePicker
              label="Từ ngày"
              value={startDate}
              onChange={handleStartDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  InputProps: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Calendar1 size={20} />
                      </InputAdornment>
                    )
                  }
                }
              }}
            />
          </Grid>

          {/* End Date Filter */}
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <DatePicker
              label="Đến ngày"
              value={endDate}
              onChange={handleEndDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  InputProps: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Calendar1 size={20} />
                      </InputAdornment>
                    )
                  }
                }
              }}
            />
          </Grid>

          {/* Sort By */}
          <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Sắp xếp</InputLabel>
              <Select
                value={sortBy}
                label="Sắp xếp"
                onChange={handleSortChange}
              >
                <MenuItem value="changedAt">Thời gian</MenuItem>
                <MenuItem value="orderCode">Mã đơn hàng</MenuItem>
                <MenuItem value="actionType">Loại thay đổi</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Refresh Button */}
          <Grid size={{ xs: 12, sm: 6, md: 0.5 }}>
            <Button
              fullWidth
              variant="outlined"
              color="secondary"
              onClick={handleRefresh}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : <Refresh size={20} />}
              sx={{ height: '40px' }}
            >
              {!loading && 'Làm mới'}
            </Button>
          </Grid>
        </Grid>

        {/* Results Summary */}
        <Stack direction="row" sx={{ mt: 2, justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Hiển thị <strong>{displayedItems}</strong> / <strong>{totalItems}</strong> bản ghi
          </Typography>
        </Stack>
      </Box>
    </LocalizationProvider>
  );
}

HistoryFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalItems: PropTypes.number,
  displayedItems: PropTypes.number
};
