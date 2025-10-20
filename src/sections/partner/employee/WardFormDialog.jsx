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
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import { createWard, getProvincesList, syncWards } from 'api/address';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Refresh, Save2 } from 'iconsax-reactjs';

// ==============================|| WARD FORM SCHEMA ||============================== //

const wardFormSchema = yup.object().shape({
  code: yup
    .number()
    .required('Mã phường/xã là bắt buộc')
    .positive('Mã phường/xã phải là số dương')
    .integer('Mã phường/xã phải là số nguyên'),
  name: yup
    .string()
    .required('Tên phường/xã là bắt buộc')
    .max(100, 'Tên phường/xã không được vượt quá 100 ký tự')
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
  provinceId: yup
    .number()
    .required('Tỉnh/thành phố là bắt buộc')
    .nullable()
});

const defaultValues = {
  code: '',
  name: '',
  codename: '',
  divisionType: 'phường',
  provinceId: null,
  provinceCode: null
};

const divisionTypes = [
  'phường',
  'xã',
  'thị trấn'
];

// ==============================|| WARD FORM DIALOG ||============================== //

export default function WardFormDialog({ open, onClose, onSuccess, provinces = [] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [localProvinces, setLocalProvinces] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(wardFormSchema),
    defaultValues
  });

  const watchedProvinceId = watch('provinceId');

  // Load provinces if not provided
  useEffect(() => {
    if (provinces.length > 0) {
      setLocalProvinces(provinces);
    } else if (open) {
      const loadProvinces = async () => {
        setLoading(true);
        try {
          const provincesData = await getProvincesList();
          setLocalProvinces(provincesData || []);
        } catch (error) {
          console.error('Error loading provinces:', error);
          setLocalProvinces([]);
        } finally {
          setLoading(false);
        }
      };
      loadProvinces();
    }
  }, [open, provinces]);

  // Update provinceCode when provinceId changes
  useEffect(() => {
    if (watchedProvinceId) {
      const selectedProvince = localProvinces.find(p => p.id === watchedProvinceId);
      if (selectedProvince) {
        setValue('provinceCode', selectedProvince.code);
      }
    }
  }, [watchedProvinceId, localProvinces, setValue]);

  const handleClose = () => {
    reset(defaultValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const result = await createWard(data);

      openSnackbar({
        open: true,
        message: 'Tạo phường/xã thành công',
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
        message: `Lỗi khi tạo phường/xã: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error creating ward:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    
    try {
      const result = await syncWards();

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
      
      console.error('Error syncing wards:', parsedError);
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
      aria-labelledby="ward-form-dialog-title"
    >
      <DialogTitle id="ward-form-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h5">Thêm phường/xã mới</Typography>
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
              {/* Tỉnh/thành phố */}
              <FormControl fullWidth error={!!errors.provinceId}>
                <Controller
                  name="provinceId"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      options={localProvinces}
                      getOptionLabel={(option) => option.name || ''}
                      value={localProvinces.find(p => p.id === field.value) || null}
                      onChange={(event, newValue) => {
                        field.onChange(newValue ? newValue.id : null);
                      }}
                      isOptionEqualToValue={(option, value) => option.id === value?.id}
                      loading={loading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Tỉnh/thành phố *"
                          placeholder="Chọn tỉnh/thành phố"
                          error={!!errors.provinceId}
                          sx={{
                            '& .MuiOutlinedInput-input': {
                              padding: '14px 14px'
                            }
                          }}
                        />
                      )}
                    />
                  )}
                />
                {errors.provinceId && (
                  <FormHelperText>{errors.provinceId.message}</FormHelperText>
                )}
              </FormControl>

              {/* Mã phường/xã */}
              <FormControl fullWidth error={!!errors.code}>
                <InputLabel 
                  htmlFor="ward-code"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Mã phường/xã *
                </InputLabel>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="ward-code"
                      label="Mã phường/xã *"
                      placeholder="Nhập mã phường/xã (VD: 1, 2, 3)"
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

              {/* Tên phường/xã */}
              <FormControl fullWidth error={!!errors.name}>
                <InputLabel 
                  htmlFor="ward-name"
                  sx={{ 
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    '&.Mui-focused': {
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  Tên phường/xã *
                </InputLabel>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <OutlinedInput
                      {...field}
                      id="ward-name"
                      label="Tên phường/xã *"
                      placeholder="Nhập tên phường/xã"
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
                  htmlFor="ward-codename"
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
                      id="ward-codename"
                      label="Codename *"
                      placeholder="Nhập codename (VD: phuc_xa, truc_bach)"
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
                  htmlFor="ward-division-type"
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
                      id="ward-division-type"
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
          {isSubmitting ? 'Đang tạo...' : 'Tạo phường/xã'}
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
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<CloseCircle />}
          onClick={handleClose}
          disabled={isSubmitting || isSyncing}
          sx={{ 
            order: { xs: 3, sm: 3 },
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

WardFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  provinces: PropTypes.array
};
