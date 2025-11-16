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
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import { createProvince, syncProvinces } from 'api/address';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Refresh, Save2 } from 'iconsax-reactjs';

// ==============================|| PROVINCE FORM SCHEMA ||============================== //

const provinceFormSchema = yup.object().shape({
  code: yup
    .number()
    .required('Mã tỉnh/thành phố là bắt buộc')
    .positive('Mã tỉnh/thành phố phải là số dương')
    .integer('Mã tỉnh/thành phố phải là số nguyên'),
  name: yup
    .string()
    .required('Tên tỉnh/thành phố là bắt buộc')
    .max(100, 'Tên tỉnh/thành phố không được vượt quá 100 ký tự')
    .trim(),
  codename: yup
    .string()
    .required('Codename là bắt buộc')
    .max(100, 'Codename không được vượt quá 100 ký tự')
    .matches(/^[a-z0-9_]+$/, 'Codename chỉ được chứa chữ thường, số và dấu gạch dưới')
    .trim(),
  divisionType: yup
    .string()
    .required('Loại đơn vị hành chính là bắt buộc')
    .max(50, 'Loại đơn vị hành chính không được vượt quá 50 ký tự'),
  phoneCode: yup
    .number()
    .nullable()
    .positive('Mã điện thoại phải là số dương')
    .integer('Mã điện thoại phải là số nguyên')
});

const defaultValues = {
  code: '',
  name: '',
  codename: '',
  divisionType: 'thành phố trung ương',
  phoneCode: null
};

const divisionTypes = [
  'thành phố trung ương',
  'tỉnh',
  'thành phố',
  'huyện',
  'quận',
  'thị xã'
];

// ==============================|| PROVINCE FORM DIALOG ||============================== //

export default function ProvinceFormDialog({ open, onClose, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(provinceFormSchema),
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
      const result = await createProvince(data);

      openSnackbar({
        open: true,
        message: 'Tạo tỉnh/thành phố thành công',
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
        message: `Lỗi khi tạo tỉnh/thành phố: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error creating province:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    
    try {
      const result = await syncProvinces();

      openSnackbar({
        open: true,
        message: `Đồng bộ thành công: ${result.data}`,
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Refresh parent data after sync
      if (onSuccess) onSuccess(null, true); // true indicates sync operation
      
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi đồng bộ: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error syncing provinces:', parsedError);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="province-form-dialog-title"
    >
      <DialogTitle id="province-form-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h5">Thêm tỉnh/thành phố mới</Typography>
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
              {/* Mã tỉnh/thành phố */}
              <FormControl fullWidth error={!!errors.code}>
                <InputLabel 
                  htmlFor="province-code"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Mã tỉnh/thành phố *
                </InputLabel>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="province-code"
                      label="Mã tỉnh/thành phố *"
                      placeholder="Nhập mã tỉnh/thành phố (VD: 1, 79)"
                      type="number"
                      value={field.value || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === '' ? '' : parseInt(value));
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

              {/* Tên tỉnh/thành phố */}
              <FormControl fullWidth error={!!errors.name}>
                <InputLabel 
                  htmlFor="province-name"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Tên tỉnh/thành phố *
                </InputLabel>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="province-name"
                      label="Tên tỉnh/thành phố *"
                      placeholder="Nhập tên tỉnh/thành phố"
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

              {/* Codename */}
              <FormControl fullWidth error={!!errors.codename}>
                <InputLabel 
                  htmlFor="province-codename"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Codename *
                </InputLabel>
                <Controller
                  name="codename"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="province-codename"
                      label="Codename *"
                      placeholder="Nhập codename (VD: ha_noi, ho_chi_minh)"
                      value={field.value || ''}
                      onChange={(e) => {
                        const value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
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
                {errors.codename && (
                  <FormHelperText>{errors.codename.message}</FormHelperText>
                )}
              </FormControl>

              {/* Loại đơn vị hành chính */}
              <FormControl fullWidth error={!!errors.divisionType}>
                <InputLabel 
                  htmlFor="province-division-type"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Loại đơn vị hành chính *
                </InputLabel>
                <Controller
                  name="divisionType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      id="province-division-type"
                      label="Loại đơn vị hành chính *"
                      sx={{
                        '& .MuiOutlinedInput-input': {
                          padding: '14px 14px'
                        }
                      }}
                    >
                      {divisionTypes.map((type) => (
                        <MenuItem key={type} value={type}>
                          {type}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
                {errors.divisionType && (
                  <FormHelperText>{errors.divisionType.message}</FormHelperText>
                )}
              </FormControl>

              {/* Mã điện thoại */}
              <FormControl fullWidth error={!!errors.phoneCode}>
                <InputLabel 
                  htmlFor="province-phone-code"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Mã điện thoại
                </InputLabel>
                <Controller
                  name="phoneCode"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="province-phone-code"
                      label="Mã điện thoại"
                      placeholder="Nhập mã điện thoại (VD: 24, 28)"
                      type="number"
                      value={field.value || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === '' ? null : parseInt(value));
                      }}
                      sx={{
                        '& .MuiOutlinedInput-input': {
                          padding: '14px 14px'
                        }
                      }}
                    />
                  )}
                />
                {errors.phoneCode && (
                  <FormHelperText>{errors.phoneCode.message}</FormHelperText>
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
          disabled={isSubmitting || isSyncing}
          sx={{ 
            order: { xs: 1, sm: 1 },
            minHeight: '40px',
            flex: { xs: 1, sm: 'none' }
          }}
        >
          {isSubmitting ? 'Đang tạo...' : 'Tạo tỉnh/thành phố'}
        </Button>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<Refresh />}
          onClick={handleSync}
          disabled={isSubmitting || isSyncing}
          sx={{ 
            order: { xs: 2, sm: 2 },
            minHeight: '40px',
            flex: { xs: 1, sm: 'none' }
          }}
        >
          {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ dữ liệu'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ProvinceFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func
};
