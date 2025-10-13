import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import { createUnit } from 'api/goods';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| UNIT - FORM DIALOG ||============================== //

// Validation schema
const unitFormSchema = yup.object({
  name: yup
    .string()
    .required('Tên đơn vị tính là bắt buộc')
    .min(1, 'Tên đơn vị tính phải có ít nhất 1 ký tự')
    .max(50, 'Tên đơn vị tính không được quá 50 ký tự'),
  description: yup
    .string()
    .nullable()
    .max(200, 'Mô tả không được quá 200 ký tự')
});

// Default form values
const defaultUnitFormValues = {
  name: '',
  description: ''
};

export default function UnitFormDialog({ open, onClose, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(unitFormSchema),
    defaultValues: defaultUnitFormValues,
    mode: 'onChange'
  });

  const handleClose = () => {
    reset(defaultUnitFormValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const result = await createUnit(data);

      // Show success message
      openSnackbar({
        open: true,
        message: 'Thêm đơn vị tính thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Close dialog and notify parent
      handleClose();
      if (onSuccess) onSuccess(result);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi thêm đơn vị tính: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error creating unit:', parsedError);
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
      aria-labelledby="unit-form-dialog-title"
    >
      <DialogTitle id="unit-form-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h5">Thêm đơn vị tính mới</Typography>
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
              {/* Tên đơn vị tính */}
              <Box>
                <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                  Tên đơn vị tính <span style={{ color: 'red' }}>*</span>
                </Typography>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      placeholder="Ví dụ: Cái, Chiếc, Kg, Lít..."
                      error={!!errors.name}
                      helperText={errors.name?.message}
                      value={field.value || ''}
                    />
                  )}
                />
              </Box>

              {/* Mô tả */}
              <Box>
                <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                  Mô tả
                </Typography>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Nhập mô tả về đơn vị tính..."
                      error={!!errors.description}
                      helperText={errors.description?.message}
                      value={field.value || ''}
                    />
                  )}
                />
              </Box>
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

UnitFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func
};
