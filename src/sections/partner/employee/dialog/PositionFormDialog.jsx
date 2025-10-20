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
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import { createPosition, getDepartmentsList } from 'api/employee';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| POSITION FORM SCHEMA ||============================== //

const positionFormSchema = yup.object().shape({
  code: yup
    .string()
    .max(20, 'Mã chức vụ không được vượt quá 20 ký tự')
    .matches(/^[A-Z0-9_]+$/, 'Mã chức vụ chỉ được chứa chữ hoa, số và dấu gạch dưới'),
  name: yup
    .string()
    .required('Tên chức vụ là bắt buộc')
    .max(100, 'Tên chức vụ không được vượt quá 100 ký tự')
    .trim(),
  departmentId: yup
    .number()
    .nullable()
});

const defaultValues = {
  code: '',
  name: '',
  departmentId: null
};

// ==============================|| POSITION FORM DIALOG ||============================== //

export default function PositionFormDialog({ open, onClose, onSuccess, departments = [] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localDepartments, setLocalDepartments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(positionFormSchema),
    defaultValues
  });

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

  // Style for InputLabel with required asterisk
  const requiredLabelSx = {
    fontSize: '0.875rem',
    lineHeight: 1.2,
    '&.Mui-focused': {
      fontSize: '0.875rem'
    },
    '& .MuiInputLabel-asterisk': {
      color: 'error.main'
    }
  };

  // Load departments if not provided
  useEffect(() => {
    if (departments.length > 0) {
      setLocalDepartments(departments);
    } else if (open) {
      const loadDepartments = async () => {
        setLoading(true);
        try {
          const departmentsData = await getDepartmentsList();
          setLocalDepartments(departmentsData || []);
        } catch (error) {
          console.error('Error loading departments:', error);
          setLocalDepartments([]);
        } finally {
          setLoading(false);
        }
      };
      loadDepartments();
    }
  }, [open, departments]);

  const handleClose = () => {
    reset(defaultValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const result = await createPosition(data);

      openSnackbar({
        open: true,
        message: 'Thêm chức vụ thành công',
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
        message: `Lỗi khi thêm chức vụ: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error creating position:', parsedError);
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
      aria-labelledby="position-form-dialog-title"
    >
      <DialogTitle id="position-form-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h5">Thêm chức vụ mới</Typography>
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
            <Stack spacing={2}>
              {/* Phòng ban */}
              <FormControl fullWidth error={!!errors.departmentId}>
                <Controller
                  name="departmentId"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      options={localDepartments}
                      getOptionLabel={(option) => option.name || ''}
                      value={localDepartments.find(d => d.id === field.value) || null}
                      onChange={(event, newValue) => {
                        field.onChange(newValue ? newValue.id : null);
                      }}
                      isOptionEqualToValue={(option, value) => option.id === value?.id}
                      loading={loading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Phòng ban"
                          placeholder="Chọn phòng ban"
                          error={!!errors.departmentId}
                          InputLabelProps={{ shrink: true }}
                          size="medium"
                        />
                      )}
                    />
                  )}
                />
                {errors.departmentId && (
                  <FormHelperText>{errors.departmentId.message}</FormHelperText>
                )}
              </FormControl>

              {/* Mã chức vụ */}
              <FormControl fullWidth error={!!errors.code}>
                <InputLabel 
                  htmlFor="position-code"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Mã chức vụ
                </InputLabel>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="position-code"
                      label="Mã chức vụ"
                      placeholder="Nhập mã chức vụ (VD: NV, GS, NVGH,...)"
                      value={field.value || ''}
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase();
                        field.onChange(value);
                      }}
                      size="medium"
                    />
                  )}
                />
                {errors.code && (
                  <FormHelperText>{errors.code.message}</FormHelperText>
                )}
              </FormControl>

              {/* Tên chức vụ */}
              <FormControl fullWidth error={!!errors.name}>
                <InputLabel 
                  htmlFor="position-name"
                  required
                  sx={requiredLabelSx}
                >
                  Tên chức vụ
                </InputLabel>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      size="medium"
                      id="position-name"
                      label="Tên chức vụ *"
                      placeholder="Nhập tên chức vụ"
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
          {isSubmitting ? 'Đang tạo...' : 'Tạo chức vụ'}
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

PositionFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  departments: PropTypes.array
};
