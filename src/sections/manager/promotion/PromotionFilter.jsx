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
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// assets
import { Calendar1, Refresh, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| PROMOTION FILTER ||============================== //

export default function PromotionFilter({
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
      page: 1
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
      type: 'all',
      startDate: '',
      endDate: '',
      sortBy: 'startDate',
      sortDirection: 'desc'
    };
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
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
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm theo tên hoặc mã chương trình..."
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
          </Grid>

          {/* Status Filter */}
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={localFilters.status}
                label="Trạng thái"
                onChange={(e) => handleFilterChange('status', e.target.value)}
                sx={{ height: '40px' }}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="Kích hoạt">Kích hoạt</MenuItem>
                <MenuItem value="Chưa áp dụng">Chưa áp dụng</MenuItem>
                <MenuItem value="Hết hạn">Hết hạn</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Type Filter */}
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small" sx={{ height: '40px' }}>
              <InputLabel>Hình thức khuyến mãi</InputLabel>
              <Select
                value={localFilters.type}
                label="Hình thức khuyến mãi"
                onChange={(e) => handleFilterChange('type', e.target.value)}
                sx={{ height: '40px' }}
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="Mua hàng tặng hàng">Mua hàng tặng hàng</MenuItem>
                <MenuItem value="Mua hàng giảm giá hàng">Mua hàng giảm giá hàng</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Start Date Filter */}
          <Grid size={{ xs: 12, md: 2 }}>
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
          </Grid>

          {/* End Date Filter */}
          <Grid size={{ xs: 12, md: 2 }}>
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
          </Grid>

          {/* Action Buttons */}
          <Grid size={{ xs: 12, md: 1 }}>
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
          </Grid>
        </Grid>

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
            Hiển thị {displayedItems} / {totalItems} chương trình
          </Typography>
        </Stack>
      </Box>
    </LocalizationProvider>
  );
}

PromotionFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalItems: PropTypes.number,
  displayedItems: PropTypes.number
};
