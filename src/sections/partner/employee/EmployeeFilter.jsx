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
import { getDepartmentsList, getPositionsList } from 'api/employee';
import MainCard from 'components/MainCard';

// assets
import { CloseCircle, SearchNormal1 } from 'iconsax-reactjs';

// ==============================|| EMPLOYEE FILTER ||============================== //

export default function EmployeeFilter({ filters, onFiltersChange, onClearFilters }) {
  const theme = useTheme();
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [allPositions, setAllPositions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load departments and positions on mount
  useEffect(() => {
    const loadMasterData = async () => {
      setLoading(true);
      try {
        const [departmentsData, positionsData] = await Promise.all([getDepartmentsList(), getPositionsList()]);
        setDepartments(departmentsData || []);
        setAllPositions(positionsData || []);
        setPositions(positionsData || []);
      } catch (error) {
        console.error('Error loading master data:', error);
        // Use mock data as fallback
        const mockDepartments = [
          { id: 1, name: 'IT Department', code: 'IT' },
          { id: 2, name: 'Marketing', code: 'MKT' },
          { id: 3, name: 'Sales', code: 'SALES' },
          { id: 4, name: 'HR', code: 'HR' },
          { id: 5, name: 'Finance', code: 'FIN' }
        ];
        const mockPositions = [
          { id: 1, name: 'Senior Developer', departmentId: 1 },
          { id: 2, name: 'Junior Developer', departmentId: 1 },
          { id: 3, name: 'Marketing Specialist', departmentId: 2 },
          { id: 4, name: 'Sales Manager', departmentId: 3 },
          { id: 5, name: 'HR Manager', departmentId: 4 }
        ];
        setDepartments(mockDepartments);
        setAllPositions(mockPositions);
        setPositions(mockPositions);
      } finally {
        setLoading(false);
      }
    };

    loadMasterData();
  }, []);

  // Filter positions by selected department
  useEffect(() => {
    if (filters.departmentId) {
      const filteredPositions = allPositions.filter((position) => position.departmentId === filters.departmentId);
      setPositions(filteredPositions);

      // Clear position if it doesn't belong to selected department
      if (filters.positionId && !filteredPositions.find((p) => p.id === filters.positionId)) {
        onFiltersChange({ ...filters, positionId: null });
      }
    } else {
      setPositions(allPositions);
    }
  }, [filters.departmentId, allPositions, filters, onFiltersChange]);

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

  const handleDepartmentChange = (event, newValue) => {
    onFiltersChange({
      ...filters,
      departmentId: newValue ? newValue.id : null,
      positionId: null, // Reset position when department changes
      page: 1
    });
  };

  const handlePositionChange = (event, newValue) => {
    onFiltersChange({ ...filters, positionId: newValue ? newValue.id : null, page: 1 });
  };

  const handleClearAll = () => {
    onClearFilters();
  };

  const hasActiveFilters = filters.search || filters.status || filters.departmentId || filters.positionId;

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

        <Grid container spacing={2}>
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
            />
          </Grid>

          {/* Status */}
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Select fullWidth size="small" value={filters.status || ''} onChange={handleStatusChange} displayEmpty>
              <MenuItem value="">Tất cả trạng thái</MenuItem>
              <MenuItem value="active">Hoạt động</MenuItem>
              <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
            </Select>
          </Grid>

          {/* Department */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Autocomplete
              size="small"
              options={departments}
              getOptionLabel={(option) => option.name || ''}
              value={departments.find((d) => d.id === filters.departmentId) || null}
              onChange={handleDepartmentChange}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              loading={loading}
              sx={{
                minWidth: 160
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Phòng ban"
                  placeholder="Chọn phòng ban"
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

          {/* Position */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Autocomplete
              size="small"
              options={positions}
              getOptionLabel={(option) => option.name || ''}
              value={positions.find((p) => p.id === filters.positionId) || null}
              onChange={handlePositionChange}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              disabled={!filters.departmentId}
              loading={loading}
              sx={{
                minWidth: 200
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Chức danh"
                  placeholder={filters.departmentId ? 'Chọn chức danh' : 'Chọn phòng ban trước'}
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
                {filters.departmentId && (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.5,
                      bgcolor: 'info.lighter',
                      borderRadius: 1,
                      fontSize: '0.75rem'
                    }}
                  >
                    Phòng ban: {departments.find((d) => d.id === filters.departmentId)?.name}
                  </Box>
                )}
                {filters.positionId && (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.5,
                      bgcolor: 'warning.lighter',
                      borderRadius: 1,
                      fontSize: '0.75rem'
                    }}
                  >
                    Chức danh: {positions.find((p) => p.id === filters.positionId)?.name}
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

EmployeeFilter.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired
};
