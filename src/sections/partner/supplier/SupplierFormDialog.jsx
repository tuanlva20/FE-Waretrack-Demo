import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';

// project-imports
import { getProvincesList, getWardsList } from 'api/address';
import { openSnackbar } from 'api/snackbar';
import { createSupplier, updateSupplier } from 'api/supplier';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { defaultSupplierFormValues, supplierFormSchema } from './SupplierFormSchema';

// assets
import { Save2 } from 'iconsax-reactjs';

// ==============================|| SUPPLIER FORM DIALOG ||============================== //

export default function SupplierFormDialog({ open, onClose, supplier, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);

  // Common styles for required fields
  const requiredFieldSx = {
    '& .MuiOutlinedInput-root': {
      height: '43px',
      fontSize: '14px'
    },
    '& .MuiInputLabel-root': {
      '& .MuiInputLabel-asterisk': {
        color: 'error.main'
      }
    }
  };

  // Common styles for optional fields
  const optionalFieldSx = {
    '& .MuiOutlinedInput-root': {
      height: '43px',
      fontSize: '14px'
    }
  };

  const isEdit = Boolean(supplier);
  const dialogTitle = isEdit ? 'Cập nhật nhà cung cấp' : 'Thêm nhà cung cấp mới';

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

  const watchedProvinceId = watch('provinceId');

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

  // Load wards when province changes
  useEffect(() => {
    const loadWards = async () => {
      if (!watchedProvinceId) {
        setWards([]);
        return;
      }

      try {
        // Find province code from selected province
        const selectedProvince = provinces.find(p => p.id === watchedProvinceId);
        if (selectedProvince) {
          const wardsData = await getWardsList(selectedProvince.code);
          setWards(wardsData || []);
        }
        // Reset ward when province changes
        setValue('wardId', null);
      } catch (error) {
        console.error('Error loading wards:', error);
        setWards([]);
      }
    };

    loadWards();
  }, [watchedProvinceId, provinces, setValue]);

  // Initialize form when dialog opens
  useEffect(() => {
    if (open) {
      if (isEdit && supplier) {
        // Populate form with supplier data
        Object.keys(supplier).forEach((key) => {
          if (key in defaultSupplierFormValues) {
            setValue(key, supplier[key]);
          }
        });
      } else {
        // Reset form for new supplier
        reset(defaultSupplierFormValues);
      }
    }
  }, [open, isEdit, supplier, setValue, reset]);

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onClose();
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);

    try {
      let result;

      // Create or update supplier
      if (isEdit) {
        result = await updateSupplier(supplier.id, data);
      } else {
        result = await createSupplier(data);
      }

      openSnackbar({
        open: true,
        message: isEdit ? 'Cập nhật nhà cung cấp thành công' : 'Thêm nhà cung cấp thành công',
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
        message: `Lỗi khi ${isEdit ? 'cập nhật' : 'thêm'} nhà cung cấp: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('Error saving supplier:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth aria-labelledby="supplier-form-dialog-title">
      <DialogTitle id="supplier-form-dialog-title">{dialogTitle}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Box sx={{ mt: 1 }}>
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
                      label="Tên nhà cung cấp"
                      error={!!errors.name}
                      helperText={errors.name?.message}
                      required
                      sx={requiredFieldSx}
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
                      sx={requiredFieldSx}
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
                      sx={optionalFieldSx}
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
                      sx={optionalFieldSx}
                    />
                  )}
                />
              </Grid>

              {/* Row 3 */}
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
                      sx={requiredFieldSx}
                    >
                      <MenuItem value="active">Hoạt động</MenuItem>
                      <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>

              {/* Row 4 - Address and Location */}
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
                      sx={requiredFieldSx}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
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
                      }}
                      isOptionEqualToValue={(option, value) => option.id === value?.id}
                      renderInput={(params) => (
                        <TextField {...params} label="Tỉnh/Thành phố" error={!!errors.provinceId} helperText={errors.provinceId?.message} sx={optionalFieldSx} />
                      )}
                    />
                  )}
                />
              </Grid>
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
                      disabled={!watchedProvinceId}
                      renderInput={(params) => (
                        <TextField {...params} label="Phường/Xã" placeholder={watchedProvinceId ? "Chọn phường/xã" : "Chọn tỉnh/TP trước"} error={!!errors.wardId} helperText={errors.wardId?.message} sx={optionalFieldSx} />
                      )}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button type="submit" variant="contained" startIcon={<Save2 size={16} />} disabled={isSubmitting || !isDirty}>
            {isSubmitting ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Thêm mới'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

SupplierFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  supplier: PropTypes.object,
  onSuccess: PropTypes.func
};
