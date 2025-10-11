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
import FormHelperText from '@mui/material/FormHelperText';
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
import { createBrand } from 'api/brand';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| BRAND FORM DIALOG ||============================== //

const brandSchema = yup.object().shape({
  name: yup
    .string()
    .required('Tên thương hiệu là bắt buộc')
    .min(2, 'Tên thương hiệu phải có ít nhất 2 ký tự')
    .max(100, 'Tên thương hiệu không được quá 100 ký tự'),
  description: yup
    .string()
    .max(500, 'Mô tả không được quá 500 ký tự')
});

const defaultValues = {
  name: '',
  description: ''
};

export default function BrandFormDialog({ open, onClose, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(brandSchema),
    defaultValues
  });

  const handleClose = () => {
    reset(defaultValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const result = await createBrand(data);

      // Show success message
      openSnackbar({
        open: true,
        message: 'Tạo thương hiệu thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Close dialog and refresh parent data
      handleClose();
      if (onSuccess) onSuccess(result);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi tạo thương hiệu: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error creating brand:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="brand-form-dialog-title"
    >
      <DialogTitle id="brand-form-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h5">Thêm thương hiệu mới</Typography>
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
              {/* Tên thương hiệu */}
              <FormControl fullWidth error={!!errors.name}>
                <InputLabel 
                  htmlFor="brand-name"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Tên thương hiệu *
                </InputLabel>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="brand-name"
                      label="Tên thương hiệu *"
                      placeholder="Nhập tên thương hiệu"
                      sx={{
                        '& .MuiOutlinedInput-input': {
                          padding: '14px 14px'
                        }
                      }}
                    />
                  )}
                />
                {errors.name && (
                  <FormHelperText>{errors.name.message}</FormHelperText>
                )}
              </FormControl>

              {/* Mô tả */}
              <FormControl fullWidth error={!!errors.description}>
                <InputLabel 
                  htmlFor="brand-description"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Mô tả
                </InputLabel>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="brand-description"
                      label="Mô tả"
                      placeholder="Nhập mô tả thương hiệu (tùy chọn)"
                      multiline
                      rows={3}
                      sx={{
                        '& .MuiOutlinedInput-input': {
                          padding: '14px 14px'
                        }
                      }}
                    />
                  )}
                />
                {errors.description && (
                  <FormHelperText>{errors.description.message}</FormHelperText>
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
          disabled={isSubmitting}
        >
          Tạo thương hiệu
        </Button>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<CloseCircle />}
          onClick={handleClose}
          disabled={isSubmitting}
        >
          Hủy bỏ
        </Button>
      </DialogActions>
    </Dialog>
  );
}

BrandFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func
};