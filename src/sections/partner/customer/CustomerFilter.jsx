import PropTypes from 'prop-types';
import { useCallback, useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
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
import { getDistrictsList, getProvincesList } from 'api/address';
import MainCard from 'components/MainCard';

// assets
import { CloseCircle, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| CUSTOMER FILTER ||============================== //

export default function CustomerFilter({ filters, onFiltersChange, onClearFilters }) {
  const theme = useTheme();
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [allDistricts, setAllDistricts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load provinces on mount
  useEffect(() => {
    const loadProvinces = async () => {
      setLoading(true);
      try {
        const provincesData = await getProvincesList();
        setProvinces(provincesData || []);
      } catch (error) {
        console.error('Error loading provinces:', error);
        // Use mock data as fallback
        const mockProvinces = [
          { id: 1, name: 'TP. Hồ Chí Minh', code: 'HCM' },
          { id: 2, name: 'Hà Nội', code: 'HN' },
          { id: 3, name: 'Đà Nẵng', code: 'DN' },
          { id: 4, name: 'Cần Thơ', code: 'CT' },
          { id: 5, name: 'Hải Phòng', code: 'HP' }
        ];
        setProvinces(mockProvinces);
      } finally {
        setLoading(false);
      }
    };

    loadProvinces();
  }, []);

  // Load districts when province changes
  useEffect(() => {
    const loadDistricts = async () => {
      if (!filters.provinceId) {
        setDistricts([]);
        setAllDistricts([]);
        return;
      }

      setLoading(true);
      try {
        const districtsData = await getDistrictsList(filters.provinceId);
        setDistricts(districtsData || []);
        setAllDistricts(districtsData || []);
      } catch (error) {
        console.error('Error loading districts:', error);
        // Use mock data as fallback
        const mockDistricts = [
          { id: 1, name: 'Quận 1', code: 'Q1', provinceId: filters.provinceId },
          { id: 2, name: 'Quận 2', code: 'Q2', provinceId: filters.provinceId },
          { id: 3, name: 'Quận 3', code: 'Q3', provinceId: filters.provinceId },
          { id: 4, name: 'Quận 4', code: 'Q4', provinceId: filters.provinceId },
          { id: 5, name: 'Quận 5', code: 'Q5', provinceId: filters.provinceId }
        ];
        setDistricts(mockDistricts);
        setAllDistricts(mockDistricts);
      } finally {
        setLoading(false);
      }
    };

    loadDistricts();
  }, [filters.provinceId]);

  // Clear district when province changes
  useEffect(() => {
    if (filters.provinceId && filters.districtId) {
      const districtExists = allDistricts.find((d) => d.id === filters.districtId);
      if (!districtExists) {
        onFiltersChange({ ...filters, districtId: null });
      }
    }
  }, [filters.provinceId, filters.districtId, allDistricts, onFiltersChange]);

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

  const handleProvinceChange = (event, newValue) => {
    onFiltersChange({
      ...filters,
      provinceId: newValue ? newValue.id : null,
      districtId: null, // Reset district when province changes
      page: 1
    });
  };

  const handleDistrictChange = (event, newValue) => {
    onFiltersChange({ ...filters, districtId: newValue ? newValue.id : null, page: 1 });
  };

  const handleClearAll = () => {
    onClearFilters();
  };

  const hasActiveFilters = filters.search || filters.status || filters.provinceId || filters.districtId;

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
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm theo mã, tên, SĐT..."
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
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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

          {/* Province */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Autocomplete
              size="small"
              options={provinces}
              getOptionLabel={(option) => option.name || ''}
              value={provinces.find((p) => p.id === filters.provinceId) || null}
              onChange={handleProvinceChange}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              loading={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Tỉnh/Thành phố"
                  placeholder="Chọn tỉnh/thành phố"
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    '& .MuiInputBase-input': {
                      fontSize: '0.875rem'
                    }
                  }}
                />
              )}
            />
          </Grid>

          {/* District */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Autocomplete
              size="small"
              options={districts}
              getOptionLabel={(option) => option.name || ''}
              value={districts.find((d) => d.id === filters.districtId) || null}
              onChange={handleDistrictChange}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              disabled={!filters.provinceId}
              loading={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Quận/Huyện"
                  placeholder={filters.provinceId ? 'Chọn quận/huyện' : 'Chọn tỉnh/TP trước'}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    '& .MuiInputBase-input': {
                      fontSize: '0.875rem'
                    }
                  }}
                />
              )}
            />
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
                {filters.provinceId && (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.5,
                      bgcolor: 'info.lighter',
                      borderRadius: 1,
                      fontSize: '0.75rem'
                    }}
                  >
                    Tỉnh/TP: {provinces.find((p) => p.id === filters.provinceId)?.name}
                  </Box>
                )}
                {filters.districtId && (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.5,
                      bgcolor: 'warning.lighter',
                      borderRadius: 1,
                      fontSize: '0.75rem'
                    }}
                  >
                    Quận/Huyện: {districts.find((d) => d.id === filters.districtId)?.name}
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

CustomerFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired
};
