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
import { createDepartment } from 'api/employee';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| DEPARTMENT FORM SCHEMA ||============================== //

const departmentFormSchema = yup.object().shape({
  code: yup
    .string()
    .required('Mã phòng ban là bắt buộc')
    .max(20, 'Mã phòng ban không được vượt quá 20 ký tự')
    .matches(/^[A-Z0-9_]+$/, 'Mã phòng ban chỉ được chứa chữ hoa, số và dấu gạch dưới'),
  name: yup
    .string()
    .required('Tên phòng ban là bắt buộc')
    .max(100, 'Tên phòng ban không được vượt quá 100 ký tự')
    .trim()
});

const defaultValues = {
  code: '',
  name: ''
};

// ==============================|| DEPARTMENT FORM DIALOG ||============================== //

export default function DepartmentFormDialog({ open, onClose, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(departmentFormSchema),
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
      const result = await createDepartment(data);

      openSnackbar({
        open: true,
        message: 'Thêm phòng ban thành công',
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
        message: `Lỗi khi thêm phòng ban: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error creating department:', parsedError);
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
      aria-labelledby="department-form-dialog-title"
    >
      <DialogTitle id="department-form-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h5">Thêm phòng ban mới</Typography>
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
              {/* Mã phòng ban */}
              <FormControl fullWidth error={!!errors.code}>
                <InputLabel 
                  htmlFor="department-code"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Mã phòng ban *
                </InputLabel>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="department-code"
                      label="Mã phòng ban *"
                      placeholder="Nhập mã phòng ban (VD: IT, HR, SALES)"
                      value={field.value || ''}
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase();
                        field.onChange(value);
                      }}
                      sx={{
                        '& .MuiOutlinedInput-input': {
                          padding: '14px 14px'
                        }
                      }}
                    />
                  )}
                />
                {errors.code && (
                  <FormHelperText>{errors.code.message}</FormHelperText>
                )}
              </FormControl>

              {/* Tên phòng ban */}
              <FormControl fullWidth error={!!errors.name}>
                <InputLabel 
                  htmlFor="department-name"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Tên phòng ban *
                </InputLabel>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="department-name"
                      label="Tên phòng ban *"
                      placeholder="Nhập tên phòng ban"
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
            </Stack>
          </form>
        </Box>
      </DialogContent>

      <DialogActions 
        sx={{ 
          p: 3, 
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 1.5, sm: 1 },
          alignItems: 'stretch'
        }}
      >
        <Button
          variant="contained"
          startIcon={<Save2 />}
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          sx={{ 
            order: { xs: 1, sm: 1 },
            minHeight: '40px',
            flex: { xs: 1, sm: 'none' }
          }}
        >
          {isSubmitting ? 'Đang tạo...' : 'Tạo phòng ban'}
        </Button>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<CloseCircle />}
          onClick={handleClose}
          disabled={isSubmitting}
          sx={{ 
            order: { xs: 2, sm: 2 },
            minHeight: '40px',
            flex: { xs: 1, sm: 'none' }
          }}
        >
          Hủy bỏ
        </Button>
      </DialogActions>
    </Dialog>
  );
}

DepartmentFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func
};
