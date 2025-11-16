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
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { vi } from 'date-fns/locale';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';

// project-imports
import { getProvincesList, getWardsList } from 'api/address';
import { createEmployee, getDepartmentsList, getPositionsList, updateEmployee, uploadEmployeeAvatar } from 'api/employee';
import { openSnackbar } from 'api/snackbar';
import ErrorAlert from 'components/ErrorAlert';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { defaultEmployeeFormValues, employeeFormSchema } from '../EmployeeFormSchema';
import DepartmentFormDialog from './DepartmentFormDialog';
import PositionFormDialog from './PositionFormDialog';
import ProvinceFormDialog from './ProvinceFormDialog';
import WardFormDialog from './WardFormDialog';

// Utility function to get full avatar URL
const getEmployeeAvatarUrl = (avatarPath) => {
  if (!avatarPath) return null;
  
  // If it's already a full URL, return as is
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath;
  }
  
  // Build full URL from relative path
  const baseURL = import.meta.env.VITE_APP_API_URL || 'http://localhost:2412/';
  return `${baseURL}${avatarPath}`;
};

// assets
import defaultAvatar from 'assets/images/users/default.png';
import { Add, Calendar, Camera, CloseCircle, EyeSlash, Save2, Sms } from 'iconsax-reactjs';

// ==============================|| EMPLOYEE FORM DIALOG ||============================== //

export default function EmployeeFormDialog({ open, onClose, employee, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState(defaultAvatar);
  const [apiError, setApiError] = useState(null);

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
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDepartmentDialog, setShowDepartmentDialog] = useState(false);
  const [showPositionDialog, setShowPositionDialog] = useState(false);
  const [showProvinceDialog, setShowProvinceDialog] = useState(false);
  const [showWardDialog, setShowWardDialog] = useState(false);

  const isEdit = Boolean(employee);
  const dialogTitle = isEdit ? 'Cập nhật nhân viên' : 'Thêm nhân viên mới';

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(employeeFormSchema),
    defaultValues: defaultEmployeeFormValues,
    mode: 'onBlur'
  });

  const watchedDepartmentId = watch('departmentId');
  const watchedProvinceId = watch('provinceId');

  // Load master data
  useEffect(() => {
    const loadMasterData = async () => {
      if (!open) return;
      
      setLoading(true);
      try {
        const [departmentsData, provincesData] = await Promise.all([
          getDepartmentsList(),
          getProvincesList()
        ]);
        setDepartments(departmentsData || []);
        setProvinces(provincesData || []);
      } catch (error) {
        console.error('Error loading master data:', error);
        setDepartments([]);
        setProvinces([]);
      } finally {
        setLoading(false);
      }
    };

    loadMasterData();
  }, [open]);

  // Load positions when department changes
  useEffect(() => {
    const loadPositions = async () => {
      if (!watchedDepartmentId) {
        setPositions([]);
        return;
      }

      try {
        const positionsData = await getPositionsList(watchedDepartmentId);
        setPositions(positionsData || []);
      } catch (error) {
        console.error('Error loading positions:', error);
        setPositions([]);
      }
    };

    loadPositions();
  }, [watchedDepartmentId]);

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
      if (isEdit && employee) {
        // Populate form with employee data
        Object.keys(employee).forEach(key => {
          if (key in defaultEmployeeFormValues) {
            setValue(key, employee[key]);
          }
        });

        // Set avatar with proper URL
        const avatarUrl = getEmployeeAvatarUrl(employee.avatar);
        if (avatarUrl) {
          setAvatar(avatarUrl);
        } else {
          setAvatar(defaultAvatar);
        }
      } else {
        // Reset form for new employee
        reset(defaultEmployeeFormValues);
        setAvatar(defaultAvatar);
      }
      setSelectedImage(null);
    }
  }, [open, isEdit, employee, setValue, reset]);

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
      setApiError(null);
      setShowDepartmentDialog(false);
      setShowPositionDialog(false);
      setShowProvinceDialog(false);
      setShowWardDialog(false);
      reset();
      onClose();
    }
  };

  // Handle amount change for numeric fields - giống DeliveryTab
  const handleAmountChange = (e, field) => {
    const rawValue = e.target.value.replace(/,/g, '');
    const numericValue = parseFloat(rawValue) || 0;
    
    // Chỉ thêm 3 số 0 khi giá trị > 0, < 1000 và là số nguyên
    if (numericValue > 0 && numericValue < 1000 && Number.isInteger(numericValue)) {
      const finalValue = numericValue * 1000;
      field.onChange(finalValue);
    } else {
      field.onChange(numericValue);
    }
  };

  // Handle amount focus for numeric fields - giống DeliveryTab
  const handleAmountFocus = (e, field) => {
    // Chọn toàn bộ text khi field có giá trị 0
    if (field.value === 0) {
      e.target.select();
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setApiError(null); // Clear previous errors
    
    try {
      let result;
      let avatarUrl = isEdit ? employee.avatar : null;
      
      // Create or update employee
      if (isEdit) {
        result = await updateEmployee(employee.id, data);
      } else {
        result = await createEmployee(data);
      }

      // Upload new avatar if selected
      if (selectedImage && result) {
        try {
          const uploadResult = await uploadEmployeeAvatar(result.id || employee.id, selectedImage);
          avatarUrl = uploadResult.avatarUrl;
        } catch (uploadError) {
          console.error('Error uploading avatar:', uploadError);
          // Continue even if avatar upload fails
        }
      }

      openSnackbar({
        open: true,
        message: isEdit ? 'Cập nhật nhân viên thành công' : 'Thêm nhân viên thành công',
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
      
      // Set error for ErrorAlert display
      setApiError(parsedError);
      
      // Also show snackbar for immediate feedback
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      openSnackbar({
        open: true,
        message: `Lỗi khi ${isEdit ? 'cập nhật' : 'thêm'} nhân viên: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error saving employee:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDepartmentSuccess = (newDepartment) => {
    setDepartments(prev => [...prev, newDepartment]);
    setShowDepartmentDialog(false);
  };

  const handlePositionSuccess = (newPosition) => {
    setPositions(prev => [...prev, newPosition]);
    setShowPositionDialog(false);
  };

  const handleProvinceSuccess = (newProvince, isSync = false) => {
    if (isSync) {
      // Reload provinces after sync
      const loadProvinces = async () => {
        try {
          const provincesData = await getProvincesList();
          setProvinces(provincesData || []);
        } catch (error) {
          console.error('Error reloading provinces:', error);
        }
      };
      loadProvinces();
    } else if (newProvince) {
      setProvinces(prev => [...prev, newProvince]);
    }
    setShowProvinceDialog(false);
  };

  const handleWardSuccess = (newWard, isSync = false) => {
    if (isSync) {
      // Reload wards after sync
      if (watchedProvinceId) {
        const loadWards = async () => {
          try {
            const selectedProvince = provinces.find(p => p.id === watchedProvinceId);
            if (selectedProvince) {
              const wardsData = await getWardsList(selectedProvince.code);
              setWards(wardsData || []);
            }
          } catch (error) {
            console.error('Error reloading wards:', error);
          }
        };
        loadWards();
      }
    } else if (newWard) {
      setWards(prev => [...prev, newWard]);
    }
    setShowWardDialog(false);
  };

  return (
    <>
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      aria-labelledby="employee-form-dialog-title"
    >
      <DialogTitle 
        id="employee-form-dialog-title"
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          pb: 2
        }}
      >
        <Typography variant="h5" component="div" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
          {dialogTitle}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            color: (theme) => theme.palette.grey[500],
            '&:hover': {
              color: (theme) => theme.palette.grey[700],
            }
          }}
        >
          <CloseCircle size={20} />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* Avatar Section - Center */}
            <Grid size={{ xs: 12 }}>
              <Stack spacing={2} alignItems="center" sx={{ mb: 3 }}>
                <FormLabel
                  htmlFor="employee-avatar-upload"
                  sx={{
                    position: 'relative',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    '&:hover .MuiBox-root': { opacity: 1 },
                    cursor: 'pointer'
                  }}
                >
                  <Avatar alt="Employee Avatar" src={avatar} sx={{ width: 120, height: 120 }} />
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
                  id="employee-avatar-upload"
                  sx={{ display: 'none' }}
                  onChange={handleAvatarChange}
                  inputProps={{ accept: 'image/*' }}
                />
                <Typography variant="body2" color="textSecondary" textAlign="center">
                  Nhấn để thay đổi ảnh đại diện
                </Typography>
              </Stack>
            </Grid>

            {/* Thông tin cá nhân */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="h6" sx={{ mb: 2, color: 'primary.main', fontWeight: 500 }}>
                Thông tin cá nhân
              </Typography>
              <Grid container spacing={2}>
                {/* Row 1: Username, Email, Full Name, Phone */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Controller
                    name="username"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        label="Tên đăng nhập"
                        placeholder="Nhập tên đăng nhập"
                        error={!!errors.username}
                        helperText={errors.username?.message}
                        InputLabelProps={{ shrink: true }}
                        sx={optionalFieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
                        placeholder="Nhập Email"
                        error={!!errors.email}
                        helperText={errors.email?.message}
                        required
                        sx={requiredFieldSx}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Sms size={16} />
                            </InputAdornment>
                          )
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Controller
                    name="fullName"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        label="Tên đầy đủ"
                        error={!!errors.fullName}
                        helperText={errors.fullName?.message}
                        required
                        sx={requiredFieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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

                {/* Row 2: Status, Birth Date, CCCD, Notes */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Controller
                    name="birthDate"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
                        <DesktopDatePicker
                          {...field}
                          format="dd/MM/yyyy"
                          value={field.value}
                          onChange={(newValue) => field.onChange(newValue)}
                          slots={{ openPickerIcon: () => <Calendar /> }}
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              size: "small",
                              label: "Ngày sinh",
                              error: !!errors.birthDate,
                              helperText: errors.birthDate?.message,
                              InputLabelProps: { shrink: true }
                            },
                            actionBar: {
                              actions: ['clear']
                            }
                          }}
                        />
                      </LocalizationProvider>
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Controller
                    name="cccd"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        label="Số CCCD"
                        placeholder="Nhập số CCCD"
                        error={!!errors.cccd}
                        helperText={errors.cccd?.message}
                        InputLabelProps={{ shrink: true }}
                        sx={optionalFieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        label="Ghi chú"
                        multiline
                        rows={3}
                        error={!!errors.notes}
                        helperText={errors.notes?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Thông tin đăng nhập */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="h6" sx={{ mb: 2, color: 'primary.main', fontWeight: 500 }}>
                Thông tin đăng nhập
              </Typography>
              <Grid container spacing={2}>
                {/* Row 1: Password, Confirm Password */}
                <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        label="Mật khẩu"
                        type={showPassword ? 'text' : 'password'}
                        error={!!errors.password}
                        helperText={errors.password?.message}
                        required
                        sx={requiredFieldSx}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                edge="end"
                                color="secondary"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                <EyeSlash size={16} />
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                  <Controller
                    name="confirmPassword"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        label="Xác nhận mật khẩu"
                        type={showConfirmPassword ? 'text' : 'password'}
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword?.message}
                        required
                        sx={requiredFieldSx}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle confirm password visibility"
                                edge="end"
                                color="secondary"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              >
                                <EyeSlash size={16} />
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Thông tin địa chỉ */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="h6" sx={{ mb: 2, color: 'primary.main', fontWeight: 500 }}>
                Thông tin địa chỉ
              </Typography>
              <Grid container spacing={2}>
                {/* Row 1: Address, Province, Ward */}
                <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                  <Controller
                    name="address"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        label="Địa chỉ chi tiết"
                        error={!!errors.address}
                        helperText={errors.address?.message}
                        sx={optionalFieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Controller
                    name="provinceId"
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        size="small"
                        options={provinces}
                        getOptionLabel={(option) => option.name || ''}
                        value={provinces.find(p => p.id === field.value) || null}
                        onChange={(event, newValue) => {
                          field.onChange(newValue ? newValue.id : null);
                        }}
                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                        loading={loading}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Tỉnh/Thành phố"
                            placeholder="Chọn tỉnh/thành phố"
                            error={!!errors.provinceId}
                            helperText={errors.provinceId?.message}
                            sx={optionalFieldSx}
                            InputLabelProps={{ shrink: true }}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  <IconButton 
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setShowProvinceDialog(true);
                                    }}
                                    sx={{ mr: 0.5 }}
                                  >
                                    <Add size={16} />
                                  </IconButton>
                                  {params.InputProps.endAdornment}
                                </>
                              )
                            }}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Controller
                    name="wardId"
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        size="small"
                        options={wards}
                        getOptionLabel={(option) => option.name || ''}
                        value={wards.find(w => w.id === field.value) || null}
                        onChange={(event, newValue) => {
                          field.onChange(newValue ? newValue.id : null);
                        }}
                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                        disabled={!watchedProvinceId}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Phường/Xã"
                            placeholder={watchedProvinceId ? "Chọn phường/xã" : "Chọn tỉnh/TP trước"}
                            error={!!errors.wardId}
                            helperText={errors.wardId?.message}
                            sx={optionalFieldSx}
                            InputLabelProps={{ shrink: true }}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  <IconButton 
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setShowWardDialog(true);
                                    }}
                                    sx={{ mr: 0.5 }}
                                    disabled={!watchedProvinceId}
                                  >
                                    <Add size={16} />
                                  </IconButton>
                                  {params.InputProps.endAdornment}
                                </>
                              )
                            }}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Thông tin công việc & Công nợ/Tạm ứng */}
            <Grid size={{ xs: 12 }}>
              <Grid container spacing={2}>
                {/* Thông tin công việc */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'primary.main', fontWeight: 500 }}>
                    Thông tin công việc
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="departmentId"
                        control={control}
                        render={({ field }) => (
                          <Autocomplete
                            size="small"
                            options={departments}
                            getOptionLabel={(option) => option.name || ''}
                            value={departments.find(d => d.id === field.value) || null}
                            onChange={(event, newValue) => {
                              field.onChange(newValue ? newValue.id : null);
                              // Reset position when department changes
                              setValue('positionId', null);
                            }}
                            isOptionEqualToValue={(option, value) => option.id === value?.id}
                            loading={loading}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Phòng ban"
                                error={!!errors.departmentId}
                                helperText={errors.departmentId?.message}
                                required
                                sx={{
                                  ...requiredFieldSx,
                                  minWidth: 200
                                }}
                                InputLabelProps={{ shrink: true }}
                                placeholder="Chọn phòng ban"
                                InputProps={{
                                  ...params.InputProps,
                                  endAdornment: (
                                    <>
                                      <IconButton 
                                        size="small"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setShowDepartmentDialog(true);
                                        }}
                                        sx={{ mr: 0.5 }}
                                      >
                                        <Add size={16} />
                                      </IconButton>
                                      {params.InputProps.endAdornment}
                                    </>
                                  )
                                }}
                              />
                            )}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="positionId"
                        control={control}
                        render={({ field }) => (
                          <Autocomplete
                            size="small"
                            options={positions}
                            getOptionLabel={(option) => option.name || ''}
                            value={positions.find(p => p.id === field.value) || null}
                            onChange={(event, newValue) => {
                              field.onChange(newValue ? newValue.id : null);
                            }}
                            isOptionEqualToValue={(option, value) => option.id === value?.id}
                            disabled={!watchedDepartmentId}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Chức danh"
                                placeholder={watchedDepartmentId ? "Chọn chức danh" : "Chọn phòng ban trước"}
                                error={!!errors.positionId}
                                helperText={errors.positionId?.message}
                                required
                                sx={{
                                  ...requiredFieldSx,
                                  minWidth: 200
                                }}
                                InputLabelProps={{ shrink: true }}
                                InputProps={{
                                  ...params.InputProps,
                                  endAdornment: (
                                    <>
                                      <IconButton 
                                        size="small"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setShowPositionDialog(true);
                                        }}
                                        sx={{ mr: 0.5 }}
                                        disabled={!watchedDepartmentId}
                                      >
                                        <Add size={16} />
                                      </IconButton>
                                      {params.InputProps.endAdornment}
                                    </>
                                  )
                                }}
                              />
                            )}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                {/* Công nợ/Tạm ứng */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'primary.main', fontWeight: 500 }}>
                    Công nợ/Tạm ứng
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="debtAmount"
                        control={control}
                        render={({ field }) => (
                          <NumericFormat
                            {...field}
                            customInput={TextField}
                            fullWidth
                            size="small"
                            label="Nợ (VND)"
                            placeholder="0"
                            thousandSeparator=","
                            isAllowed={(values) => {
                              const { floatValue } = values;
                              return floatValue >= 0;
                            }}
                            onChange={(e) => handleAmountChange(e, field)}
                            onFocus={(e) => handleAmountFocus(e, field)}
                            value={field.value}
                            error={!!errors.debtAmount}
                            helperText={errors.debtAmount?.message}
                            sx={optionalFieldSx}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="advanceAmount"
                        control={control}
                        render={({ field }) => (
                          <NumericFormat
                            {...field}
                            customInput={TextField}
                            fullWidth
                            size="small"
                            label="Tạm ứng (VND)"
                            placeholder="0"
                            thousandSeparator=","
                            isAllowed={(values) => {
                              const { floatValue } = values;
                              return floatValue >= 0;
                            }}
                            onChange={(e) => handleAmountChange(e, field)}
                            onFocus={(e) => handleAmountFocus(e, field)}
                            value={field.value}
                            error={!!errors.advanceAmount}
                            helperText={errors.advanceAmount?.message}
                            sx={optionalFieldSx}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <ErrorAlert 
            sx={{ mt: 2 }}
            error={apiError} 
            title={`Lỗi khi ${isEdit ? 'cập nhật' : 'thêm'} nhân viên`} 
            show={!!apiError}
          />
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            variant="outlined"
            color="inherit"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<Save2 size={16} />}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Đang lưu...' : (isEdit ? 'Cập nhật' : 'Thêm mới')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>

    {/* Department Dialog */}
    <DepartmentFormDialog
      open={showDepartmentDialog}
      onClose={() => setShowDepartmentDialog(false)}
      onSuccess={handleDepartmentSuccess}
    />

    {/* Position Dialog */}
    <PositionFormDialog
      open={showPositionDialog}
      onClose={() => setShowPositionDialog(false)}
      onSuccess={handlePositionSuccess}
      departments={departments}
    />

    {/* Province Dialog */}
    <ProvinceFormDialog
      open={showProvinceDialog}
      onClose={() => setShowProvinceDialog(false)}
      onSuccess={handleProvinceSuccess}
    />

    {/* Ward Dialog */}
    <WardFormDialog
      open={showWardDialog}
      onClose={() => setShowWardDialog(false)}
      onSuccess={handleWardSuccess}
      provinces={provinces}
    />
    </>
  );
}

EmployeeFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  employee: PropTypes.object,
  onSuccess: PropTypes.func
};
