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

// project-imports
import { getDistrictsList, getProvincesList, getWardsList } from 'api/address';
import { updateCustomerData, uploadCustomerAvatar } from 'api/customer';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { customerFormSchema, defaultCustomerFormValues } from './CustomerFormSchema';

// assets
import defaultAvatar from 'assets/images/users/default.png';
import { Camera, Edit, Save2, Trash } from 'iconsax-reactjs';

// ==============================|| CUSTOMER TABLE ROW ||============================== //

export default function CustomerTableRow({ row, onEdit, onDelete }) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState(defaultAvatar);
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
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
  const watchedDistrictId = watch('districtId');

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

  // Load districts when province changes
  useEffect(() => {
    const loadDistricts = async () => {
      if (!watchedProvinceId) {
        setDistricts([]);
        return;
      }

      try {
        const districtsData = await getDistrictsList(watchedProvinceId);
        setDistricts(districtsData || []);
      } catch (error) {
        console.error('Error loading districts:', error);
        // Use mock data as fallback
        const mockDistricts = [
          { id: 1, name: 'Quận 1', code: 'Q1', provinceId: watchedProvinceId },
          { id: 2, name: 'Quận 2', code: 'Q2', provinceId: watchedProvinceId }
        ];
        setDistricts(mockDistricts);
      }
    };

    loadDistricts();
  }, [watchedProvinceId]);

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
    if (expanded && customer) {
      // Populate form with customer data
      Object.keys(customer).forEach((key) => {
        if (key in defaultCustomerFormValues) {
          setValue(key, customer[key]);
        }
      });

      // Set avatar
      if (customer.avatar) {
        setAvatar(customer.avatar);
      } else {
        setAvatar(defaultAvatar);
      }
    }
  }, [expanded, customer, setValue]);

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
      if (onEdit) {
        onEdit();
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
            {customer.code}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar src={customer.avatar || defaultAvatar} alt={customer.name} sx={{ width: 32, height: 32 }} />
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
        <TableCell sx={{ py: 1 }}>{customer.provinceName || '-'}</TableCell>
        <TableCell sx={{ py: 1 }}>{customer.districtName || '-'}</TableCell>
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
        <TableCell colSpan={11} sx={{ p: 0, border: 0 }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={3}>
                  {/* Avatar Section */}
                  <Grid item xs={12} md={3}>
                    <Stack spacing={2} alignItems="center">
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
                        <Avatar alt={customer.name} src={avatar} sx={{ width: 100, height: 100 }} />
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
                  <Grid item xs={12} md={9}>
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
                              label="Tên khách hàng *"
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
                            />
                          )}
                        />
                      </Grid>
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
                                // Reset district and ward when province changes
                                setValue('districtId', null);
                                setValue('wardId', null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Tỉnh/Thành phố"
                                  error={!!errors.provinceId}
                                  helperText={errors.provinceId?.message}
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
                              value={districts.find((d) => d.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                                // Reset ward when district changes
                                setValue('wardId', null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              disabled={!watchedProvinceId}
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
                              value={wards.find((w) => w.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              disabled={!watchedDistrictId}
                              renderInput={(params) => (
                                <TextField {...params} label="Phường/Xã" error={!!errors.wardId} helperText={errors.wardId?.message} />
                              )}
                            />
                          )}
                        />
                      </Grid>

                      {/* Readonly fields */}
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Công nợ hiện tại"
                          value={formatCurrency(customer.currentDebt)}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Tổng đã bán"
                          value={formatCurrency(customer.totalSales)}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Người tạo"
                          value={customer.createdBy || '-'}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Ngày tạo"
                          value={formatDate(customer.createdAt)}
                          InputProps={{
                            readOnly: true,
                            style: { backgroundColor: '#f5f5f5' }
                          }}
                        />
                      </Grid>

                      {/* Action Buttons */}
                      <Grid item xs={12}>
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

CustomerTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func.isRequired
};
