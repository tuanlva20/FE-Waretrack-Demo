import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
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
import viLocale from 'date-fns/locale/vi';

// assets
import { Calendar1, Refresh, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| DELIVERY FILTER ||============================== //

export default function DeliveryFilter({
  filters,
  onFiltersChange,
  onRefresh,
  loading,
  totalItems,
  displayedItems
}) {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleFilterChange = (field, value) => {
    const newFilters = {
      ...localFilters,
      [field]: value,
      page: 1 // Reset to first page when filtering
    };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      page: 1,
      pageSize: filters.pageSize,
      search: '',
      status: 'all',
      employeeId: null,
      startDate: '',
      endDate: '',
      sortBy: 'deliveryDate',
      sortDirection: 'desc'
    };
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={viLocale}>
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
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          sx={{ flexWrap: 'wrap', gap: 2 }}
        >
          {/* Search Input */}
          <Box sx={{ flex: { xs: '1 1 100%', md: '0 1 calc(25% - 6px)' }, minWidth: 200 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm theo mã đơn giao..."
              value={localFilters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchNormal1 size={16} />
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'background.paper',
                  height: '40px'
                },
                width: '100%',
                minWidth: '250px'
              }}
            />
          </Box>

          {/* Status Filter */}
          <Box sx={{ flex: { xs: '1 1 calc(50% - 6px)', md: '0 1 calc(16.666% - 6px)' }, minWidth: 150 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={localFilters.status}
                label="Trạng thái"
                onChange={(e) => handleFilterChange('status', e.target.value)}
                sx={{ height: '40px' }}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="Đang giao">Đang giao</MenuItem>
                <MenuItem value="Hoàn thành">Hoàn thành</MenuItem>
                <MenuItem value="Đã hủy">Đã hủy</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Start Date Filter */}
          <Box sx={{ flex: { xs: '1 1 calc(50% - 6px)', md: '0 1 calc(16.666% - 6px)' }, minWidth: 150 }}>
            <DatePicker
              label="Từ ngày"
              value={localFilters.startDate ? new Date(localFilters.startDate) : null}
              onChange={(newValue) => handleFilterChange('startDate', newValue ? newValue.toISOString().split('T')[0] : '')}
              format="dd/MM/yyyy"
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
          </Box>

          {/* End Date Filter */}
          <Box sx={{ flex: { xs: '1 1 calc(50% - 6px)', md: '0 1 calc(16.666% - 6px)' }, minWidth: 150 }}>
            <DatePicker
              label="Đến ngày"
              value={localFilters.endDate ? new Date(localFilters.endDate) : null}
              onChange={(newValue) => handleFilterChange('endDate', newValue ? newValue.toISOString().split('T')[0] : '')}
              format="dd/MM/yyyy"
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
          </Box>

          {/* Action Buttons */}
          <Box sx={{ flex: { xs: '1 1 100%', md: '0 1 calc(25% - 6px)' }, minWidth: 200 }}>
            <Stack direction="row" spacing={1} height="100%">
              <Button
                fullWidth
                variant="outlined"
                size="small"
                onClick={handleReset}
                sx={{ height: '40px' }}
              >
                Đặt lại
              </Button>
              <Button
                fullWidth
                variant="contained"
                startIcon={<Refresh />}
                onClick={onRefresh}
                disabled={loading}
                size="small"
                sx={{ height: '40px' }}
              >
                Làm mới
              </Button>
            </Stack>
          </Box>
        </Stack>

        {/* Info Row */}
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          sx={{ 
            gap: 2, 
            alignItems: 'center', 
            justifyContent: 'space-between',
            mt: 2
          }}
        >
          <Typography variant="body2" color="textSecondary">
            Hiển thị {displayedItems} / {totalItems} đơn giao
          </Typography>
        </Stack>
      </Box>
    </LocalizationProvider>
  );
}

DeliveryFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalItems: PropTypes.number,
  displayedItems: PropTypes.number
};
