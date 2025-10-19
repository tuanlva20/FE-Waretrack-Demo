import PropTypes from 'prop-types';
import { useCallback } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { debounce } from 'lodash';

// project-imports
import MainCard from 'components/MainCard';

// assets
import { CloseCircle, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| SUPPLIER FILTER ||============================== //

export default function SupplierFilter({ filters, onFiltersChange, onClearFilters }) {
  const theme = useTheme();

  // Debounced search handler
  const debouncedSearch = useCallback(
    debounce((searchValue) => {
      onFiltersChange({ ...filters, search: searchValue, page: 1 });
    }, 500),
    [filters, onFiltersChange]
  );

  const handleSearchChange = (event) => {
    const value = event.target.value;
    debouncedSearch(value);
  };

  const handleStatusChange = (event) => {
    onFiltersChange({ ...filters, status: event.target.value, page: 1 });
  };

  const handleClearAll = () => {
    onClearFilters();
  };

  const hasActiveFilters = filters.search || filters.status;

  return (
    <MainCard content={false} sx={{ mb: 2 }}>
      <Box sx={{ p: 3 }}>
        {hasActiveFilters && (
          <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ mb: 2 }}>
            <Button variant="outlined" color="secondary" size="small" startIcon={<CloseCircle size={16} />} onClick={handleClearAll}>
              Xóa bộ lọc
            </Button>
          </Stack>
        )}

        <Grid container spacing={3}>
          {/* Search */}
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm theo tên, SĐT..."
              defaultValue={filters.search || ''}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchNormal1 size={16} color={theme.palette.text.secondary} />
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiInputBase-input': {
                  fontSize: '0.875rem'
                }
              }}
            />
          </Grid>

          {/* Status */}
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Select
              fullWidth
              size="small"
              value={filters.status || ''}
              onChange={handleStatusChange}
              displayEmpty
              sx={{
                '& .MuiSelect-select': {
                  fontSize: '0.875rem'
                }
              }}
            >
              <MenuItem value="">Tất cả trạng thái</MenuItem>
              <MenuItem value="active">Hoạt động</MenuItem>
              <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
            </Select>
          </Grid>

          {/* Active filters indicator */}
          {hasActiveFilters && (
            <Grid size={{ xs: 12 }}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="caption" color="textSecondary">
                  Đang lọc:
                </Typography>
                {filters.search && (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.5,
                      bgcolor: 'primary.lighter',
                      borderRadius: 1,
                      fontSize: '0.75rem'
                    }}
                  >
                    Tìm kiếm: "{filters.search}"
                  </Box>
                )}
                {filters.status && (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.5,
                      bgcolor: 'secondary.lighter',
                      borderRadius: 1,
                      fontSize: '0.75rem'
                    }}
                  >
                    Trạng thái: {filters.status === 'active' ? 'Hoạt động' : 'Ngừng hoạt động'}
                  </Box>
                )}
              </Stack>
            </Grid>
          )}
        </Grid>
      </Box>
    </MainCard>
  );
}

SupplierFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired
};
