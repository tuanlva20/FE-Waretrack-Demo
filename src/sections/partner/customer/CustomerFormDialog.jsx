import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';

// project-imports
import { getDistrictsList, getProvincesList, getWardsList } from 'api/address';
import { createCustomer, updateCustomerData, uploadCustomerAvatar } from 'api/customer';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { customerFormSchema, defaultCustomerFormValues } from './CustomerFormSchema';

// assets
import defaultAvatar from 'assets/images/users/default.png';
import { Camera, Save2 } from 'iconsax-reactjs';

// ==============================|| CUSTOMER FORM DIALOG ||============================== //

export default function CustomerFormDialog({ open, onClose, customer, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState(defaultAvatar);
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  const isEdit = Boolean(customer);
  const dialogTitle = isEdit ? 'Cập nhật khách hàng' : 'Thêm khách hàng mới';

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
      if (!open) return;

      try {
        const provincesData = await getProvincesList();
        setProvinces(provincesData || []);
      } catch (error) {
        console.error('Error loading provinces:', error);
        setProvinces([]);
      }
    };

    loadProvinces();
  }, [open]);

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
        setDistricts([]);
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
        setWards([]);
      }
    };

    loadWards();
  }, [watchedDistrictId]);

  // Initialize form when dialog opens
  useEffect(() => {
    if (open) {
      if (isEdit && customer) {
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
      } else {
        // Reset form for new customer
        reset(defaultCustomerFormValues);
        setAvatar(defaultAvatar);
      }
      setSelectedImage(null);
    }
  }, [open, isEdit, customer, setValue, reset]);

  // Handle avatar change
  useEffect(() => {
    if (selectedImage) {
      setAvatar(URL.createObjectURL(selectedImage));
    }
  }, [selectedImage]);

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setSelectedImage(null);
      setAvatar(defaultAvatar);
      reset();
      onClose();
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);

    try {
      let result;
      let avatarUrl = isEdit ? customer.avatar : null;

      // Create or update customer
      if (isEdit) {
        result = await updateCustomerData(customer.id, data);
      } else {
        result = await createCustomer(data);
      }

      // Upload new avatar if selected
      if (selectedImage && result) {
        try {
          const uploadResult = await uploadCustomerAvatar(result.id || customer.id, selectedImage);
          avatarUrl = uploadResult.avatarUrl;
        } catch (uploadError) {
          console.error('Error uploading avatar:', uploadError);
          // Continue even if avatar upload fails
        }
      }

      openSnackbar({
        open: true,
        message: isEdit ? 'Cập nhật khách hàng thành công' : 'Thêm khách hàng thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      handleClose();

      // Refresh parent data
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);

      openSnackbar({
        open: true,
        message: `Lỗi khi ${isEdit ? 'cập nhật' : 'thêm'} khách hàng: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('Error saving customer:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth aria-labelledby="customer-form-dialog-title">
      <DialogTitle id="customer-form-dialog-title">{dialogTitle}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={3}>
            {/* Avatar Section */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Stack spacing={2} alignItems="center">
                <FormLabel
                  htmlFor="customer-avatar-upload"
                  sx={{
                    position: 'relative',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    '&:hover .MuiBox-root': { opacity: 1 },
                    cursor: 'pointer'
                  }}
                >
                  <Avatar alt="Customer Avatar" src={avatar} sx={{ width: 120, height: 120 }} />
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
                  id="customer-avatar-upload"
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
            <Grid size={{ xs: 12, md: 9 }}>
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
                        label="Tên khách hàng *"
                        error={!!errors.name}
                        helperText={errors.name?.message}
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
                        label="Số điện thoại *"
                        error={!!errors.phone}
                        helperText={errors.phone?.message}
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
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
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
                          <TextField {...params} label="Quận/Huyện" error={!!errors.districtId} helperText={errors.districtId?.message} />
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
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button type="submit" variant="contained" startIcon={<Save2 size={16} />} disabled={isSubmitting || (!isDirty && !selectedImage)}>
            {isSubmitting ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Thêm mới'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

CustomerFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  customer: PropTypes.object,
  onSuccess: PropTypes.func
};
