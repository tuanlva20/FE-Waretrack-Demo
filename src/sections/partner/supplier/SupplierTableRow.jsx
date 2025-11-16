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
import { getProvincesList, getWardsList } from 'api/address';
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

  // Load wards when city changes
  useEffect(() => {
    const loadWards = async () => {
      if (!watchedCityId) {
        setWards([]);
        return;
      }

      try {
        // Find province code from selected province
        const selectedProvince = provinces.find(p => p.id === watchedCityId);
        if (selectedProvince) {
          const wardsData = await getWardsList(selectedProvince.code);
          setWards(wardsData || []);
        }
        // Reset ward when city changes
        setValue('wardId', null);
      } catch (error) {
        console.error('Error loading wards:', error);
        setWards([]);
      }
    };

    loadWards();
  }, [watchedCityId, provinces, setValue]);

  // Initialize form when expanded
  useEffect(() => {
    if (expanded && supplier) {
      // Populate form with supplier data
      Object.keys(supplier).forEach((key) => {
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
          height: 48, // Compact row height
          '&:hover': {
            backgroundColor: theme.palette.action.hover
          }
        }}
      >
        <TableCell align="center" sx={{ py: 1 }}>
          {row.index + 1}
        </TableCell>
        <TableCell sx={{ py: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {supplier.code}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1 }}>
          <Stack spacing={0}>
            <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.2 }}>
              {supplier.name}
            </Typography>
            <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1 }}>
              {supplier.taxCode || 'Không có MST'}
            </Typography>
          </Stack>
        </TableCell>
        <TableCell sx={{ py: 1 }}>{supplier.phone}</TableCell>
        <TableCell sx={{ py: 1 }}>{supplier.email || '-'}</TableCell>
        <TableCell sx={{ py: 1 }}>
          <Chip
            label={supplier.status === 'active' ? 'Hoạt động' : 'Ngừng hoạt động'}
            size="small"
            color={supplier.status === 'active' ? 'success' : 'error'}
            variant={supplier.status === 'active' ? 'filled' : 'outlined'}
            sx={{ height: 24, fontSize: '0.75rem' }}
          />
        </TableCell>
        <TableCell sx={{ py: 1 }}>{supplier.cityName || '-'}</TableCell>
        <TableCell align="right" sx={{ py: 1 }}>
          {formatCurrency(supplier.currentDebt)}
        </TableCell>
        <TableCell align="center" sx={{ py: 1 }}>
          <Stack direction="row" spacing={0.5} justifyContent="center">
            <Tooltip title="Sửa">
              <IconButton
                color="primary"
                size="small"
                sx={{ p: 0.5 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(supplier);
                }}
              >
                <Edit size={14} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xóa">
              <IconButton
                color="error"
                size="small"
                sx={{ p: 0.5 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(supplier);
                }}
              >
                <Trash size={14} />
              </IconButton>
            </Tooltip>
          </Stack>
        </TableCell>
      </TableRow>

      {/* Expandable Form Row */}
      <TableRow>
        <TableCell colSpan={9} sx={{ p: 0, border: 0 }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <Grid container spacing={3}>
                  {/* Form Fields */}
                  <Grid size={{ xs: 12 }}>
                    <Grid container spacing={2}>
                      {/* Row 1 */}
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                          name="name"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Tên nhà cung cấp"
                              error={!!errors.name}
                              helperText={errors.name?.message}
                              required
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '43px',
                                  fontSize: '14px'
                                },
                                '& .MuiInputLabel-root': {
                                  '& .MuiInputLabel-asterisk': {
                                    color: 'error.main'
                                  }
                                }
                              }}
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                          name="phone"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Số điện thoại"
                              error={!!errors.phone}
                              helperText={errors.phone?.message}
                              required
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '43px',
                                  fontSize: '14px'
                                },
                                '& .MuiInputLabel-root': {
                                  '& .MuiInputLabel-asterisk': {
                                    color: 'error.main'
                                  }
                                }
                              }}
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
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
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '43px',
                                  fontSize: '14px'
                                }
                              }}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 2 */}
                      <Grid size={{ xs: 12, sm: 4 }}>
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
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '43px',
                                  fontSize: '14px'
                                }
                              }}
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                          name="status"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Trạng thái"
                              select
                              error={!!errors.status}
                              helperText={errors.status?.message}
                              required
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '43px',
                                  fontSize: '14px'
                                },
                                '& .MuiInputLabel-root': {
                                  '& .MuiInputLabel-asterisk': {
                                    color: 'error.main'
                                  }
                                }
                              }}
                            >
                              <MenuItem value="active">Hoạt động</MenuItem>
                              <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
                            </TextField>
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        {/* Empty grid for layout balance */}
                      </Grid>

                      {/* Row 3 - Address and Location */}
                      <Grid size={{ xs: 12, sm: 6 }}>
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
                              required
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '43px',
                                  fontSize: '14px'
                                },
                                '& .MuiInputLabel-root': {
                                  '& .MuiInputLabel-asterisk': {
                                    color: 'error.main'
                                  }
                                }
                              }}
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="cityId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={provinces}
                              getOptionLabel={(option) => option.name || ''}
                              value={provinces.find((p) => p.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                                // Reset ward when city changes
                                setValue('wardId', null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              renderInput={(params) => (
                                <TextField 
                                  {...params} 
                                  label="Tỉnh/Thành phố" 
                                  error={!!errors.cityId} 
                                  helperText={errors.cityId?.message} 
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      height: '43px',
                                      fontSize: '14px'
                                    }
                                  }}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 4 - Ward */}
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="wardId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={wards}
                              getOptionLabel={(option) => option.name || ''}
                              value={wards.find((w) => w.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              disabled={!watchedCityId}
                              renderInput={(params) => (
                                <TextField 
                                  {...params} 
                                  label="Phường/Xã" 
                                  placeholder={watchedCityId ? "Chọn phường/xã" : "Chọn tỉnh/TP trước"}
                                  error={!!errors.wardId} 
                                  helperText={errors.wardId?.message} 
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      height: '43px',
                                      fontSize: '14px'
                                    }
                                  }}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        {/* Empty grid for layout balance */}
                      </Grid>

                      {/* Readonly fields */}
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Nợ cần trả hiện tại"
                          value={formatCurrency(supplier.currentDebt)}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              height: '43px',
                              fontSize: '14px'
                            }
                          }}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Người tạo"
                          value={supplier.createdBy || '-'}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              height: '43px',
                              fontSize: '14px'
                            }
                          }}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Ngày tạo"
                          value={formatDate(supplier.createdAt)}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              height: '43px',
                              fontSize: '14px'
                            }
                          }}
                        />
                      </Grid>

                      {/* Action Buttons */}
                      <Grid size={{ xs: 12 }}>
                        <Stack direction="row" spacing={2} justifyContent="flex-end">
                          <Button variant="outlined" color="inherit" onClick={handleCancel} disabled={isSubmitting}>
                            Hủy
                          </Button>
                          <Button type="submit" variant="contained" startIcon={<Save2 size={16} />} disabled={isSubmitting || !isDirty}>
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
