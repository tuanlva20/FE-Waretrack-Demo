import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';

// project-imports
import { getDistrictsList, getProvincesList, getWardsList } from 'api/address';
import { openSnackbar } from 'api/snackbar';
import { updateSupplier } from 'api/supplier';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { defaultSupplierFormValues, supplierFormSchema } from './SupplierFormSchema';

// assets
import { Edit, Save2, Trash } from 'iconsax-reactjs';

// ==============================|| SUPPLIER TABLE ROW ||============================== //

export default function SupplierTableRow({ row, onEdit, onDelete }) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  const supplier = row.original;

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(supplierFormSchema),
    defaultValues: defaultSupplierFormValues,
    mode: 'onBlur'
  });

  const watchedCityId = watch('cityId');
  const watchedDistrictId = watch('districtId');

  // Load provinces (cities for suppliers)
  useEffect(() => {
    const loadProvinces = async () => {
      try {
        const provincesData = await getProvincesList();
        setProvinces(provincesData || []);
      } catch (error) {
        console.error('Error loading provinces:', error);
        // Use mock data as fallback
        const mockProvinces = [
          { id: 1, name: 'TP. Hồ Chí Minh', code: 'HCM' },
          { id: 2, name: 'Hà Nội', code: 'HN' },
          { id: 3, name: 'Đà Nẵng', code: 'DN' }
        ];
        setProvinces(mockProvinces);
      }
    };

    if (expanded) {
      loadProvinces();
    }
  }, [expanded]);

  // Load districts when city changes
  useEffect(() => {
    const loadDistricts = async () => {
      if (!watchedCityId) {
        setDistricts([]);
        return;
      }

      try {
        const districtsData = await getDistrictsList(watchedCityId);
        setDistricts(districtsData || []);
      } catch (error) {
        console.error('Error loading districts:', error);
        // Use mock data as fallback
        const mockDistricts = [
          { id: 1, name: 'Quận 1', code: 'Q1', provinceId: watchedCityId },
          { id: 2, name: 'Quận 2', code: 'Q2', provinceId: watchedCityId }
        ];
        setDistricts(mockDistricts);
      }
    };

    loadDistricts();
  }, [watchedCityId]);

  // Load wards when district changes
  useEffect(() => {
    const loadWards = async () => {
      if (!watchedDistrictId) {
        setWards([]);
        return;
      }

      try {
        const wardsData = await getWardsList(watchedDistrictId);
        setWards(wardsData || []);
      } catch (error) {
        console.error('Error loading wards:', error);
        // Use mock data as fallback
        const mockWards = [
          { id: 1, name: 'Phường Bến Nghé', code: 'BN', districtId: watchedDistrictId },
          { id: 2, name: 'Phường Bến Thành', code: 'BT', districtId: watchedDistrictId }
        ];
        setWards(mockWards);
      }
    };

    loadWards();
  }, [watchedDistrictId]);

  // Initialize form when expanded
  useEffect(() => {
    if (expanded && supplier) {
      // Populate form with supplier data
      Object.keys(supplier).forEach(key => {
        if (key in defaultSupplierFormValues) {
          setValue(key, supplier[key]);
        }
      });
    }
  }, [expanded, supplier, setValue]);

  const handleRowClick = () => {
    setExpanded(!expanded);
  };

  const handleCancel = () => {
    setExpanded(false);
    reset();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      await updateSupplier(supplier.id, data);
      
      openSnackbar({
        open: true,
        message: 'Cập nhật nhà cung cấp thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      setExpanded(false);
      
      // Refresh parent data
      if (onEdit) {
        onEdit();
      }
      
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi cập nhật nhà cung cấp: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error updating supplier:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(value);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  return (
    <>
      <TableRow
        hover
        onClick={handleRowClick}
        sx={{ 
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: theme.palette.action.hover
          }
        }}
      >
        <TableCell align="center">{row.index + 1}</TableCell>
        <TableCell>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {supplier.code}
          </Typography>
        </TableCell>
        <TableCell>
          <Stack>
            <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
              {supplier.name}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {supplier.taxCode || 'Không có MST'}
            </Typography>
          </Stack>
        </TableCell>
        <TableCell>{supplier.phone}</TableCell>
        <TableCell>{supplier.email || '-'}</TableCell>
        <TableCell>
          <Chip 
            label={supplier.status === 'active' ? 'Hoạt động' : 'Ngừng hoạt động'} 
            size="small" 
            color={supplier.status === 'active' ? 'success' : 'default'}
            variant={supplier.status === 'active' ? 'filled' : 'outlined'}
          />
        </TableCell>
        <TableCell>{supplier.cityName || '-'}</TableCell>
        <TableCell>{supplier.districtName || '-'}</TableCell>
        <TableCell align="right">{formatCurrency(supplier.currentDebt)}</TableCell>
        <TableCell align="center">
          <Stack direction="row" spacing={0.5} justifyContent="center">
            <Tooltip title="Sửa">
              <IconButton
                color="primary"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(true);
                }}
              >
                <Edit size={16} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xóa">
              <IconButton
                color="error"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(supplier);
                }}
              >
                <Trash size={16} />
              </IconButton>
            </Tooltip>
          </Stack>
        </TableCell>
      </TableRow>

      {/* Expandable Form Row */}
      <TableRow>
        <TableCell colSpan={10} sx={{ p: 0, border: 0 }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={3}>
                  {/* Form Fields */}
                  <Grid item xs={12}>
                    <Grid container spacing={2}>
                      {/* Row 1 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="name"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Tên nhà cung cấp *"
                              error={!!errors.name}
                              helperText={errors.name?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="phone"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Số điện thoại *"
                              error={!!errors.phone}
                              helperText={errors.phone?.message}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 2 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="email"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Email"
                              type="email"
                              error={!!errors.email}
                              helperText={errors.email?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="taxCode"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Mã số thuế"
                              error={!!errors.taxCode}
                              helperText={errors.taxCode?.message}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 3 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="status"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Trạng thái *"
                              select
                              error={!!errors.status}
                              helperText={errors.status?.message}
                            >
                              <MenuItem value="active">Hoạt động</MenuItem>
                              <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
                            </TextField>
                          )}
                        />
                      </Grid>

                      {/* Row 4 - Address */}
                      <Grid item xs={12}>
                        <Controller
                          name="address"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Địa chỉ"
                              error={!!errors.address}
                              helperText={errors.address?.message}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 5 - Location */}
                      <Grid item xs={12} sm={4}>
                        <Controller
                          name="cityId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={provinces}
                              getOptionLabel={(option) => option.name || ''}
                              value={provinces.find(p => p.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                                // Reset district and ward when city changes
                                setValue('districtId', null);
                                setValue('wardId', null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Thành phố"
                                  error={!!errors.cityId}
                                  helperText={errors.cityId?.message}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Controller
                          name="districtId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={districts}
                              getOptionLabel={(option) => option.name || ''}
                              value={districts.find(d => d.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                                // Reset ward when district changes
                                setValue('wardId', null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              disabled={!watchedCityId}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Quận/Huyện"
                                  error={!!errors.districtId}
                                  helperText={errors.districtId?.message}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Controller
                          name="wardId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={wards}
                              getOptionLabel={(option) => option.name || ''}
                              value={wards.find(w => w.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              disabled={!watchedDistrictId}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Phường/Xã"
                                  error={!!errors.wardId}
                                  helperText={errors.wardId?.message}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>

                      {/* Readonly fields */}
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Nợ cần trả hiện tại"
                          value={formatCurrency(supplier.currentDebt)}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Người tạo"
                          value={supplier.createdBy || '-'}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Ngày tạo"
                          value={formatDate(supplier.createdAt)}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                        />
                      </Grid>

                      {/* Action Buttons */}
                      <Grid item xs={12}>
                        <Stack direction="row" spacing={2} justifyContent="flex-end">
                          <Button
                            variant="outlined"
                            color="inherit"
                            onClick={handleCancel}
                            disabled={isSubmitting}
                          >
                            Hủy
                          </Button>
                          <Button
                            type="submit"
                            variant="contained"
                            startIcon={<Save2 size={16} />}
                            disabled={isSubmitting || !isDirty}
                          >
                            {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                          </Button>
                        </Stack>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

SupplierTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func.isRequired
};
