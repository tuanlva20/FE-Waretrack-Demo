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
import { INVOICE_STATUS, PAYMENT_STATUS } from 'types/invoice';

// assets
import { Calendar1, Refresh, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| INVOICE FILTER ||============================== //

export default function InvoiceFilter({ filters, onFiltersChange, onRefresh, loading, totalItems, displayedItems }) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [status, setStatus] = useState(filters.status || 'all');
  const [paymentStatus, setPaymentStatus] = useState(filters.paymentStatus || 'all');
  const [isIssued, setIsIssued] = useState(filters.isIssued !== undefined ? filters.isIssued : 'all');
  const [startDate, setStartDate] = useState(filters.startDate ? new Date(filters.startDate) : null);
  const [endDate, setEndDate] = useState(filters.endDate ? new Date(filters.endDate) : null);
  const [sortBy, setSortBy] = useState(filters.sortBy || 'createdAt');

  const [searchLoading, setSearchLoading] = useState(false);

  // Debounce ref for search
  const searchTimeoutRef = useRef(null);
  const searchInputRef = useRef(null);

  // Debounced search function
  const debouncedSearch = useCallback(
    (value) => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      setSearchLoading(true);

      searchTimeoutRef.current = setTimeout(() => {
        onFiltersChange({
          ...filters,
          search: value,
          page: 1
        });
        setSearchLoading(false);
      }, 500);
    },
    [filters, onFiltersChange]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      setSearchLoading(false);
    };
  }, []);

  useEffect(() => {
    if (searchTerm === '') {
      setSearchLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  const handleRefresh = () => {
    setSearchTerm('');
    setStatus('all');
    setPaymentStatus('all');
    setIsIssued('all');
    setStartDate(null);
    setEndDate(null);
    setSortBy('createdAt');

    onFiltersChange({
      search: '',
      status: 'all',
      paymentStatus: 'all',
      isIssued: 'all',
      startDate: '',
      endDate: '',
      sortBy: 'createdAt',
      sortDirection: 'desc',
      page: 1,
      pageSize: filters.pageSize || 10
    });

    onRefresh();
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    debouncedSearch(value);
  };

  const handleFilterChange = useCallback(
    (filterKey, value) => {
      onFiltersChange({
        ...filters,
        [filterKey]: value,
        page: 1
      });
    },
    [filters, onFiltersChange]
  );

  const handleStatusChange = (event) => {
    const value = event.target.value;
    setStatus(value);
    handleFilterChange('status', value);
  };

  const handlePaymentStatusChange = (event) => {
    const value = event.target.value;
    setPaymentStatus(value);
    handleFilterChange('paymentStatus', value);
  };

  const handleIsIssuedChange = (event) => {
    const value = event.target.value;
    setIsIssued(value);
    handleFilterChange('isIssued', value);
  };

  const handleSortChange = (event) => {
    const value = event.target.value;
    setSortBy(value);
    handleFilterChange('sortBy', value);
  };

  const handleStartDateChange = (date) => {
    setStartDate(date);
    handleFilterChange('startDate', date ? date.toISOString().split('T')[0] : '');
  };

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
        <Grid container spacing={2} alignItems="center">
          {/* Search Input */}
          <Grid size={{ xs: 12, md: 3.5 }}>
            <TextField
              ref={searchInputRef}
              fullWidth
              size="small"
              placeholder="Tìm kiếm theo số HĐ, mã đơn hàng, khách hàng..."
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
                ) : null
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'background.paper',
                  height: '40px'
                },
                width: '100%'
              }}
            />
          </Grid>

          {/* Status Filter */}
          <Grid size={{ xs: 12, md: 1.5 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Trạng thái HĐ</InputLabel>
              <Select value={status} label="Trạng thái HĐ" onChange={handleStatusChange} sx={{ height: '40px' }}>
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={INVOICE_STATUS.DRAFT}>{INVOICE_STATUS.DRAFT}</MenuItem>
                <MenuItem value={INVOICE_STATUS.TAX_APPROVED}>{INVOICE_STATUS.TAX_APPROVED}</MenuItem>
                <MenuItem value={INVOICE_STATUS.CANCELLED}>{INVOICE_STATUS.CANCELLED}</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Payment Status Filter */}
          <Grid size={{ xs: 12, md: 1.5 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Thanh toán</InputLabel>
              <Select value={paymentStatus} label="Thanh toán" onChange={handlePaymentStatusChange} sx={{ height: '40px' }}>
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={PAYMENT_STATUS.UNPAID}>{PAYMENT_STATUS.UNPAID}</MenuItem>
                <MenuItem value={PAYMENT_STATUS.PARTIAL}>{PAYMENT_STATUS.PARTIAL}</MenuItem>
                <MenuItem value={PAYMENT_STATUS.PAID}>{PAYMENT_STATUS.PAID}</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Is Issued Filter */}
          <Grid size={{ xs: 12, md: 1.3 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Phát hành</InputLabel>
              <Select value={isIssued} label="Phát hành" onChange={handleIsIssuedChange} sx={{ height: '40px' }}>
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value={true}>Đã phát hành</MenuItem>
                <MenuItem value={false}>Chưa phát hành</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Start Date Filter */}
          <Grid size={{ xs: 12, md: 1.3 }}>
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
                    sx: { fontSize: '0.875rem' }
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
          <Grid size={{ xs: 12, md: 1.3 }}>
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
                    sx: { fontSize: '0.875rem' }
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
          <Grid size={{ xs: 12, md: 1.1 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Sắp xếp</InputLabel>
              <Select value={sortBy} label="Sắp xếp" onChange={handleSortChange} sx={{ height: '40px' }}>
                <MenuItem value="createdAt">Mới nhất</MenuItem>
                <MenuItem value="createdAt_desc">Cũ nhất</MenuItem>
                <MenuItem value="invoiceNumber">Số HĐ A-Z</MenuItem>
                <MenuItem value="invoiceNumber_desc">Số HĐ Z-A</MenuItem>
                <MenuItem value="finalAmount">Giá trị thấp</MenuItem>
                <MenuItem value="finalAmount_desc">Giá trị cao</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Refresh Button */}
          <Grid size={{ xs: 12, md: 0.5 }}>
            <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={handleRefresh} disabled={loading} size="small" sx={{ height: '40px' }}>
              Làm mới
            </Button>
          </Grid>
        </Grid>

        {/* Info Row */}
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
          <Typography variant="body2" color="textSecondary">
            Hiển thị {displayedItems} / {totalItems} hóa đơn
          </Typography>
        </Stack>
      </Box>
    </LocalizationProvider>
  );
}

InvoiceFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalItems: PropTypes.number,
  displayedItems: PropTypes.number
};
