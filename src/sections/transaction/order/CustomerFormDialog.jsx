import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import { createCustomer } from 'api/order';
import { openSnackbar } from 'api/snackbar';
import { parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| CUSTOMER FORM DIALOG ||============================== //

// Validation schema
const customerFormSchema = yup.object().shape({
  code: yup.string().required('Mã khách hàng là bắt buộc'),
  name: yup.string().required('Tên khách hàng là bắt buộc'),
  phone: yup.string().required('Số điện thoại là bắt buộc'),
  email: yup.string().email('Email không hợp lệ'),
  address: yup.string(),
  city: yup.string(),
  district: yup.string(),
  ward: yup.string()
});

const defaultCustomerFormValues = {
  code: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  district: '',
  ward: ''
};

export default function CustomerFormDialog({ open, onClose, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(customerFormSchema),
    defaultValues: defaultCustomerFormValues,
    mode: 'onBlur'
  });

  const handleClose = () => {
    reset(defaultCustomerFormValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const result = await createCustomer(data);

      // Show success message
      openSnackbar({
        open: true,
        message: 'Thêm khách hàng thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Close dialog and notify parent
      handleClose();
      if (onSuccess) onSuccess(result);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi thêm khách hàng: ${parsedError.message}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error creating customer:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="customer-form-dialog-title"
    >
      <DialogTitle id="customer-form-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h5">Thêm khách hàng mới</Typography>
          </Grid>
          <Grid>
            <IconButton color="secondary" onClick={handleClose}>
              <CloseCircle />
            </IconButton>
          </Grid>
        </Grid>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ pt: 2 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={3}>
              {/* Mã khách hàng */}
              <FormControl fullWidth error={!!errors.code}>
                <InputLabel 
                  htmlFor="customer-code"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Mã khách hàng *</InputLabel>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-code"
                      label="Mã khách hàng *"
                      placeholder="Nhập mã khách hàng"
                    />
                  )}
                />
                {errors.code && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.code.message}
                  </Typography>
                )}
              </FormControl>

              {/* Tên khách hàng */}
              <FormControl fullWidth error={!!errors.name}>
                <InputLabel 
                  htmlFor="customer-name"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Tên khách hàng *</InputLabel>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-name"
                      label="Tên khách hàng *"
                      placeholder="Nhập tên khách hàng"
                    />
                  )}
                />
                {errors.name && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.name.message}
                  </Typography>
                )}
              </FormControl>

              {/* Số điện thoại */}
              <FormControl fullWidth error={!!errors.phone}>
                <InputLabel 
                  htmlFor="customer-phone"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Số điện thoại *</InputLabel>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-phone"
                      label="Số điện thoại *"
                      placeholder="Nhập số điện thoại"
                    />
                  )}
                />
                {errors.phone && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.phone.message}
                  </Typography>
                )}
              </FormControl>

              {/* Email */}
              <FormControl fullWidth error={!!errors.email}>
                <InputLabel 
                  htmlFor="customer-email"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Email</InputLabel>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-email"
                      label="Email"
                      placeholder="Nhập email"
                      type="email"
                    />
                  )}
                />
                {errors.email && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.email.message}
                  </Typography>
                )}
              </FormControl>

              {/* Địa chỉ */}
              <FormControl fullWidth error={!!errors.address}>
                <InputLabel 
                  htmlFor="customer-address"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Địa chỉ</InputLabel>
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-address"
                      label="Địa chỉ"
                      placeholder="Nhập địa chỉ"
                    />
                  )}
                />
                {errors.address && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.address.message}
                  </Typography>
                )}
              </FormControl>

              {/* Thành phố */}
              <FormControl fullWidth error={!!errors.city}>
                <InputLabel 
                  htmlFor="customer-city"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Thành phố</InputLabel>
                <Controller
                  name="city"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-city"
                      label="Thành phố"
                      placeholder="Nhập thành phố"
                    />
                  )}
                />
                {errors.city && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.city.message}
                  </Typography>
                )}
              </FormControl>

              {/* Quận/Huyện */}
              <FormControl fullWidth error={!!errors.district}>
                <InputLabel 
                  htmlFor="customer-district"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Quận/Huyện</InputLabel>
                <Controller
                  name="district"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-district"
                      label="Quận/Huyện"
                      placeholder="Nhập quận/huyện"
                    />
                  )}
                />
                {errors.district && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.district.message}
                  </Typography>
                )}
              </FormControl>

              {/* Phường/Xã */}
              <FormControl fullWidth error={!!errors.ward}>
                <InputLabel 
                  htmlFor="customer-ward"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >Phường/Xã</InputLabel>
                <Controller
                  name="ward"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="customer-ward"
                      label="Phường/Xã"
                      placeholder="Nhập phường/xã"
                    />
                  )}
                />
                {errors.ward && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.ward.message}
                  </Typography>
                )}
              </FormControl>
            </Stack>
          </form>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button
          variant="contained"
          startIcon={<Save2 />}
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting || !isValid}
        >
          Lưu
        </Button>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<CloseCircle />}
          onClick={handleClose}
          disabled={isSubmitting}
        >
          Bỏ qua
        </Button>
      </DialogActions>
    </Dialog>
  );
}

CustomerFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired
};
