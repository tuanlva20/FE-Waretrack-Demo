import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import FormLabel from '@mui/material/FormLabel';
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
import { NumericFormat } from 'react-number-format';

// project-imports
import { getProvincesList, getWardsList } from 'api/address';
import { updateCustomerData, uploadCustomerAvatar } from 'api/customer';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { getCustomerAvatarUrl } from 'utils/getCustomerAvatarUrl';
import { customerFormSchema, defaultCustomerFormValues } from './CustomerFormSchema';

// assets
import defaultAvatar from 'assets/images/users/default.png';
import { Camera, Edit, Save2, Trash } from 'iconsax-reactjs';

// ==============================|| CUSTOMER TABLE ROW ||============================== //

export default function CustomerTableRow({ row, onEdit, onDelete, onRefresh }) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState(defaultAvatar);
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);

  const customer = row.original;
  const isActive = customer?.isActive ?? customer?.status === 'active';
  const fullAddress = [
    customer?.address,
    customer?.wardEntityName || customer?.wardName,
    customer?.provinceName
  ]
    .filter(Boolean)
    .join(', ');

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(customerFormSchema),
    defaultValues: defaultCustomerFormValues,
    mode: 'onBlur'
  });

  const watchedProvinceId = watch('provinceId');
  const watchedAddress = watch('address');
  const watchedWardId = watch('wardId');

  const hasRequiredErrors = Boolean(errors.address || errors.provinceId || errors.wardId);
  const isRequiredMissing = !watchedAddress || !watchedProvinceId || !watchedWardId;

  // Load provinces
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

  // Load wards when province changes or initialize from customer data
  useEffect(() => {
    const loadWards = async () => {
      if (!watchedProvinceId) {
        setWards([]);
        return;
      }

      // If editing and customer has ward data, initialize with customer ward
      if (expanded && customer && customer.wardId && customer.wardName && customer.wardCode && customer.provinceId === watchedProvinceId) {
        const customerWard = {
          id: customer.wardId,
          name: customer.wardName,
          code: customer.wardCode
        };
        setWards([customerWard]);
        return;
      }

      try {
        // Find province code from selected province
        const selectedProvince = provinces.find(p => p.id === watchedProvinceId);
        if (selectedProvince) {
          const wardsData = await getWardsList(selectedProvince.code);
          setWards(wardsData || []);
        }
        // Reset ward when province changes (only if not initializing)
        if (!expanded || !customer || customer.provinceId !== watchedProvinceId) {
          setValue('wardId', null);
        }
      } catch (error) {
        console.error('Error loading wards:', error);
        // Fallback to customer ward if available and matches current province
        if (expanded && customer && customer.wardId && customer.wardName && customer.wardCode && customer.provinceId === watchedProvinceId) {
          const customerWard = {
            id: customer.wardId,
            name: customer.wardName,
            code: customer.wardCode
          };
          setWards([customerWard]);
        } else {
          setWards([]);
        }
      }
    };

    loadWards();
  }, [watchedProvinceId, provinces, setValue, expanded, customer]);

  // Initialize form when expanded
  useEffect(() => {
    if (expanded && customer) {
      // Prepare form data with proper field mapping
      const formData = {
        ...defaultCustomerFormValues,
        ...customer
      };

      // Normalize fields from API to form
      if (!customer.status && typeof customer.isActive === 'boolean') {
        formData.status = customer.isActive ? 'active' : 'inactive';
      }
      
      // Handle ward ID from different API response formats
      if (!customer.wardId && customer.wardEntityId) {
        formData.wardId = customer.wardEntityId;
      } else if (customer.wardId) {
        formData.wardId = customer.wardId;
      }

      // Reset form with customer data
      reset(formData);

      // Set avatar with proper URL
      const avatarUrl = getCustomerAvatarUrl(customer.avatar);
      if (avatarUrl) {
        setAvatar(avatarUrl);
      } else {
        setAvatar(defaultAvatar);
      }
    }
  }, [expanded, customer, reset]);

  // Handle avatar change
  useEffect(() => {
    if (selectedImage) {
      setAvatar(URL.createObjectURL(selectedImage));
    }
  }, [selectedImage]);

  const handleRowClick = () => {
    setExpanded(!expanded);
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleCancel = () => {
    setExpanded(false);
    setSelectedImage(null);
    setAvatar(customer.avatar || defaultAvatar);
    reset();
  };

  // Handle amount change for numeric fields - giống CustomerFormDialog
  const handleAmountChange = (e, field) => {
    const rawValue = e.target.value.replace(/,/g, '');
    const numericValue = parseFloat(rawValue) || 0;
    
    // Chỉ thêm 3 số 0 khi giá trị > 0, < 1000 và là số nguyên
    if (numericValue > 0 && numericValue < 1000 && Number.isInteger(numericValue)) {
      const finalValue = numericValue * 1000;
      field.onChange(finalValue);
    } else {
      field.onChange(numericValue);
    }
  };

  // Handle amount focus for numeric fields - giống CustomerFormDialog
  const handleAmountFocus = (e, field) => {
    // Chọn toàn bộ text khi field có giá trị 0
    if (field.value === 0) {
      e.target.select();
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);

    try {
      let avatarUrl = customer.avatar;

      // Upload new avatar if selected
      if (selectedImage) {
        try {
          const uploadResult = await uploadCustomerAvatar(customer.id, selectedImage);
          avatarUrl = uploadResult.avatarUrl;
        } catch (uploadError) {
          console.error('Error uploading avatar:', uploadError);
          // Continue with form submission even if avatar upload fails
        }
      }

      // Prepare form data
      const formData = {
        ...data,
        avatar: avatarUrl
      };

      await updateCustomerData(customer.id, formData);

      openSnackbar({
        open: true,
        message: 'Cập nhật khách hàng thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      setExpanded(false);
      setSelectedImage(null);

      // Refresh parent data
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);

      openSnackbar({
        open: true,
        message: `Lỗi khi cập nhật khách hàng: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('Error updating customer:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return 'đ 0';
    return `đ ${new Intl.NumberFormat('vi-VN').format(value)}`;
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
            {customer.code}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar 
              src={getCustomerAvatarUrl(customer.avatar) || defaultAvatar} 
              alt={customer.name} 
              sx={{ width: 32, height: 32 }} 
            />
            <Stack spacing={0}>
              <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.2 }}>
                {customer.name}
              </Typography>
              <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1 }}>
                {customer.taxCode || 'Không có MST'}
              </Typography>
            </Stack>
          </Stack>
        </TableCell>
        <TableCell sx={{ py: 1 }}>{customer.phone}</TableCell>
        <TableCell sx={{ py: 1 }}>{customer.email || '-'}</TableCell>
        <TableCell sx={{ py: 1 }}>{fullAddress || '-'}</TableCell>
        <TableCell sx={{ py: 1 }}>
          <Chip
            label={isActive ? 'Hoạt động' : 'Ngừng hoạt động'}
            size="small"
            color={isActive ? 'success' : 'error'}
            variant={isActive ? 'filled' : 'outlined'}
            sx={{ height: 24, fontSize: '0.75rem' }}
          />
        </TableCell>
        <TableCell align="right" sx={{ py: 1 }}>
          {formatCurrency(customer.currentDebt)}
        </TableCell>
        <TableCell align="right" sx={{ py: 1 }}>
          {formatCurrency(customer.totalSales)}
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
                  onEdit(customer);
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
                  onDelete(customer);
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
                  {/* Avatar Section - Center */}
                  <Grid size={{ xs: 12 }}>
                    <Stack spacing={2} alignItems="center" sx={{ mb: 3 }}>
                      <FormLabel
                        htmlFor={`customer-avatar-${customer.id}`}
                        sx={{
                          position: 'relative',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          '&:hover .MuiBox-root': { opacity: 1 },
                          cursor: 'pointer'
                        }}
                      >
                        <Avatar alt={customer.name} src={avatar} sx={{ width: 120, height: 120 }} />
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            bgcolor: 'rgba(0,0,0,.65)',
                            width: '100%',
                            height: '100%',
                            opacity: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'opacity 0.3s'
                          }}
                        >
                          <Stack spacing={0.5} alignItems="center" color="white">
                            <Camera size={24} />
                            <Typography variant="caption">Upload</Typography>
                          </Stack>
                        </Box>
                      </FormLabel>
                      <TextField
                        type="file"
                        id={`customer-avatar-${customer.id}`}
                        sx={{ display: 'none' }}
                        onChange={handleAvatarChange}
                        inputProps={{ accept: 'image/*' }}
                      />
                      <Typography variant="body2" color="textSecondary" textAlign="center">
                        Nhấn để thay đổi ảnh đại diện
                      </Typography>
                    </Stack>
                  </Grid>

                  {/* Form Fields */}
                  <Grid size={{ xs: 12 }}>
                    <Grid container spacing={2}>
                      {/* Row 1 */}
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="name"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Tên khách hàng"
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
                      <Grid size={{ xs: 12, sm: 6 }}>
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

                      {/* Row 2 */}
                      <Grid size={{ xs: 12, sm: 6 }}>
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
                      <Grid size={{ xs: 12, sm: 6 }}>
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

                      {/* Row 3 */}
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="cccd"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Số CCCD"
                              error={!!errors.cccd}
                              helperText={errors.cccd?.message}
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
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="debtAmount"
                          control={control}
                          render={({ field }) => (
                            <NumericFormat
                              {...field}
                              customInput={TextField}
                              fullWidth
                              size="small"
                              label="Công nợ (VND)"
                              placeholder="0"
                              thousandSeparator=","
                              isAllowed={(values) => {
                                const { floatValue } = values;
                                return floatValue >= 0;
                              }}
                              onChange={(e) => handleAmountChange(e, field)}
                              onFocus={(e) => handleAmountFocus(e, field)}
                              value={field.value}
                              error={!!errors.debtAmount}
                              helperText={errors.debtAmount?.message}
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

                      {/* Row 4 */}
                      <Grid size={{ xs: 12, sm: 6 }}>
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
                      <Grid size={{ xs: 12, sm: 6 }}>
                        {/* Empty grid for layout balance */}
                      </Grid>

                      {/* Row 5 - Address and Location */}
                      <Grid size={{ xs: 6, sm: 6 }}>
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

                      <Grid size={{ xs: 3, sm: 3 }}>
                        <Controller
                          name="provinceId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={provinces}
                              getOptionLabel={(option) => option.name || ''}
                              value={provinces.find((p) => p.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                                // Reset ward when province changes
                                setValue('wardId', null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Tỉnh/Thành phố"
                                  error={!!errors.provinceId}
                                  helperText={errors.provinceId?.message}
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
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 3, sm: 3 }}>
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
                              disabled={!watchedProvinceId}
                              renderInput={(params) => (
                                <TextField 
                                  {...params} 
                                  label="Phường/Xã" 
                                  placeholder={watchedProvinceId ? "Chọn phường/xã" : "Chọn tỉnh/TP trước"}
                                  error={!!errors.wardId} 
                                  helperText={errors.wardId?.message} 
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
                          )}
                        />
                      </Grid>

                      {/* Readonly fields */}
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Công nợ hiện tại"
                          value={formatCurrency(customer.currentDebt)}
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
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Tổng đã bán"
                          value={formatCurrency(customer.totalSales)}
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

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Người tạo"
                          value={customer.createdBy || '-'}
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
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Ngày tạo"
                          value={formatDate(customer.createdAt)}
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
                          <Button type="submit" variant="contained" startIcon={<Save2 size={16} />} disabled={isSubmitting || (!isDirty && !selectedImage) || isRequiredMissing || hasRequiredErrors}>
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

CustomerTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func.isRequired,
  onRefresh: PropTypes.func
};
