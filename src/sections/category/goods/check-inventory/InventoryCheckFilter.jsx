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
import { INVENTORY_CHECK_STATUS } from 'types/inventoryCheck';

// assets
import { Calendar1, Refresh, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| INVENTORY CHECK FILTER ||============================== //

export default function InventoryCheckFilter({
  filters,
  onFiltersChange,
  onRefresh,
  loading,
  totalItems,
  displayedItems
}) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [status, setStatus] = useState(filters.status || 'all');
  const [startDate, setStartDate] = useState(filters.startDate ? new Date(filters.startDate) : null);
  const [endDate, setEndDate] = useState(filters.endDate ? new Date(filters.endDate) : null);
  const [sortBy, setSortBy] = useState(filters.sortBy || 'createdAt');
  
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
    setStatus('all');
    setStartDate(null);
    setEndDate(null);
    setSortBy('createdAt');
    
    // Clear filters in parent component
    onFiltersChange({
      search: '',
      status: 'all',
      startDate: '',
      endDate: '',
      sortBy: 'createdAt',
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

  // Handle status filter
  const handleStatusChange = (event) => {
    const value = event.target.value;
    setStatus(value);
    handleFilterChange('status', value);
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
              placeholder="Tìm theo mã phiếu kiểm (F3)"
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
                  bgcolor: 'background.paper',
                  height: '40px'
                },
                width: '100%',
                minWidth: '300px'
              }}
            />
          </Grid>

          {/* Status Filter */}
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={status}
                label="Trạng thái"
                onChange={handleStatusChange}
                sx={{ height: '40px' }}
              >
                <MenuItem value="all">Tất cả trạng thái</MenuItem>
                <MenuItem value={INVENTORY_CHECK_STATUS.TEMPORARY}>{INVENTORY_CHECK_STATUS.TEMPORARY}</MenuItem>
                <MenuItem value={INVENTORY_CHECK_STATUS.BALANCED}>{INVENTORY_CHECK_STATUS.BALANCED}</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Start Date Filter */}
          <Grid size={{ xs: 12, md: 1.75 }}>
            <DatePicker
              label="Từ ngày"
              value={startDate}
              onChange={handleStartDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  InputProps: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Calendar1 size={16} />
                      </InputAdornment>
                    ),
                    sx: {
                      fontSize: '0.875rem'
                    }
                  },
                  sx: {
                    '& .MuiInputBase-input': {
                      fontSize: '0.875rem'
                    }
                  }
                }
              }}
            />
          </Grid>

          {/* End Date Filter */}
          <Grid size={{ xs: 12, md: 1.75 }}>
            <DatePicker
              label="Đến ngày"
              value={endDate}
              onChange={handleEndDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  InputProps: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Calendar1 size={16} />
                      </InputAdornment>
                    ),
                    sx: {
                      fontSize: '0.875rem'
                    }
                  },
                  sx: {
                    '& .MuiInputBase-input': {
                      fontSize: '0.875rem'
                    }
                  }
                }
              }}
            />
          </Grid>

          {/* Sort Filter */}
          <Grid size={{ xs: 12, md: 1.5 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Sắp xếp</InputLabel>
              <Select
                value={sortBy}
                label="Sắp xếp"
                onChange={handleSortChange}
                sx={{ height: '40px' }}
              >
                <MenuItem value="createdAt">Mới nhất</MenuItem>
                <MenuItem value="createdAt_desc">Cũ nhất</MenuItem>
                <MenuItem value="code">Mã A-Z</MenuItem>
                <MenuItem value="code_desc">Mã Z-A</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Refresh Button */}
          <Grid size={{ xs: 12, md: 1 }}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              disabled={loading}
              size="small"
              sx={{ height: '40px' }}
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
            Hiển thị {displayedItems} / {totalItems} phiếu kiểm kho
          </Typography>
        </Stack>
      </Box>
    </LocalizationProvider>
  );
}

InventoryCheckFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalItems: PropTypes.number,
  displayedItems: PropTypes.number
};
