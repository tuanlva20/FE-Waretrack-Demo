import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';

// project-imports
import { getDepartmentsList, getPositionsList, updateEmployee, uploadEmployeeAvatar } from 'api/employee';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { defaultEmployeeFormValues, employeeFormSchema } from '../EmployeeFormSchema';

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
import { Camera, Edit, Save2, Trash } from 'iconsax-reactjs';

// ==============================|| EMPLOYEE TABLE ROW ||============================== //

export default function EmployeeTableRow({ row, onEdit, onDelete }) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [avatar, setAvatar] = useState(defaultAvatar);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [allPositions, setAllPositions] = useState([]);

  const employee = row.original;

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

  // Load master data
  useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [departmentsData, positionsData] = await Promise.all([getDepartmentsList(), getPositionsList()]);
        setDepartments(departmentsData || []);
        setAllPositions(positionsData || []);
        setPositions(positionsData || []);
      } catch (error) {
        console.error('Error loading master data:', error);
        // Use mock data as fallback
        const mockDepartments = [
          { id: 1, name: 'IT Department', code: 'IT' },
          { id: 2, name: 'Marketing', code: 'MKT' },
          { id: 3, name: 'Sales', code: 'SALES' },
          { id: 4, name: 'HR', code: 'HR' },
          { id: 5, name: 'Finance', code: 'FIN' }
        ];
        const mockPositions = [
          { id: 1, name: 'Senior Developer', departmentId: 1 },
          { id: 2, name: 'Junior Developer', departmentId: 1 },
          { id: 3, name: 'Marketing Specialist', departmentId: 2 },
          { id: 4, name: 'Sales Manager', departmentId: 3 },
          { id: 5, name: 'HR Manager', departmentId: 4 }
        ];
        setDepartments(mockDepartments);
        setAllPositions(mockPositions);
        setPositions(mockPositions);
      }
    };

    if (expanded) {
      loadMasterData();
    }
  }, [expanded]);

  // Filter positions by department
  useEffect(() => {
    if (watchedDepartmentId) {
      const filteredPositions = allPositions.filter((position) => position.departmentId === watchedDepartmentId);
      setPositions(filteredPositions);
    } else {
      setPositions(allPositions);
    }
  }, [watchedDepartmentId, allPositions]);

  // Initialize form when expanded
  useEffect(() => {
    if (expanded && employee) {
      // Populate form with employee data
      Object.keys(employee).forEach((key) => {
        if (key in defaultEmployeeFormValues) {
          let value = employee[key];

          // Handle date fields
          if (key === 'birthDate' && value) {
            value = new Date(value);
          }

          setValue(key, value);
        }
      });

      // Set avatar with proper URL
      const avatarUrl = getEmployeeAvatarUrl(employee.avatar);
      if (avatarUrl) {
        setAvatar(avatarUrl);
      } else {
        setAvatar(defaultAvatar);
      }
    }
  }, [expanded, employee, setValue]);

  // Handle avatar change
  useEffect(() => {
    if (selectedImage) {
      setAvatar(URL.createObjectURL(selectedImage));
    }
  }, [selectedImage]);

  const handleRowClick = () => {
    setExpanded(!expanded);
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleCancel = () => {
    setExpanded(false);
    setSelectedImage(null);
    const avatarUrl = getEmployeeAvatarUrl(employee.avatar);
    setAvatar(avatarUrl || defaultAvatar);
    reset();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);

    try {
      let avatarUrl = employee.avatar;

      // Upload new avatar if selected
      if (selectedImage) {
        try {
          const uploadResult = await uploadEmployeeAvatar(employee.id, selectedImage);
          avatarUrl = uploadResult.avatarUrl;
        } catch (uploadError) {
          console.error('Error uploading avatar:', uploadError);
          // Continue with form submission even if avatar upload fails
        }
      }

      // Prepare form data
      const formData = {
        ...data,
        avatar: avatarUrl,
        // Convert date to string
        birthDate: data.birthDate ? data.birthDate.toISOString().split('T')[0] : null
      };

      await updateEmployee(employee.id, formData);

      openSnackbar({
        open: true,
        message: 'Cập nhật nhân viên thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      setExpanded(false);
      setSelectedImage(null);

      // Refresh parent data
      if (onEdit) {
        onEdit();
      }
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);

      openSnackbar({
        open: true,
        message: `Lỗi khi cập nhật nhân viên: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('Error updating employee:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value || value === 0) return '0 đ';
    return new Intl.NumberFormat('vi-VN').format(value) + ' đ';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  return (
    <>
      <TableRow
        hover
        onClick={handleRowClick}
        sx={{
          cursor: 'pointer',
          height: 48, // Compact row height
          '&:hover': {
            backgroundColor: theme.palette.action.hover
          }
        }}
      >
        <TableCell align="center" sx={{ py: 1 }}>
          {row.index + 1}
        </TableCell>
        <TableCell sx={{ py: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {employee.code}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar src={getEmployeeAvatarUrl(employee.avatar) || defaultAvatar} alt={employee.fullName} sx={{ width: 32, height: 32 }} />
            <Stack spacing={0}>
              <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.2 }}>
                {employee.fullName}
              </Typography>
              <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1 }}>
                {employee.username}
              </Typography>
            </Stack>
          </Stack>
        </TableCell>
        <TableCell sx={{ py: 1 }}>{employee.email}</TableCell>
        <TableCell sx={{ py: 1 }}>{employee.phone}</TableCell>
        <TableCell sx={{ py: 1 }}>
          <Chip
            label={employee.status === 'active' ? 'Hoạt động' : 'Ngừng hoạt động'}
            size="small"
            color={employee.status === 'active' ? 'success' : 'default'}
            variant={employee.status === 'active' ? 'filled' : 'outlined'}
            sx={{ height: 24, fontSize: '0.75rem' }}
          />
        </TableCell>
        <TableCell sx={{ py: 1 }}>{employee.departmentName || '-'}</TableCell>
        <TableCell sx={{ py: 1 }}>{employee.positionName || '-'}</TableCell>
        <TableCell align="right" sx={{ py: 1, fontFamily: 'monospace', minWidth: '80px' }}>
          {formatCurrency(employee.debtAmount)}
        </TableCell>
        <TableCell align="right" sx={{ py: 1, fontFamily: 'monospace', minWidth: '80px' }}>
          {formatCurrency(employee.advanceAmount)}
        </TableCell>
        <TableCell align="center" sx={{ py: 1 }}>
          <Stack direction="row" spacing={0.5} justifyContent="center">
            <Tooltip title="Sửa">
              <IconButton
                color="primary"
                size="small"
                sx={{ p: 0.5 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(employee);
                }}
              >
                <Edit size={14} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xóa">
              <IconButton
                color="error"
                size="small"
                sx={{ p: 0.5 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(employee);
                }}
              >
                <Trash size={14} />
              </IconButton>
            </Tooltip>
          </Stack>
        </TableCell>
      </TableRow>

      {/* Expandable Form Row */}
      <TableRow>
        <TableCell colSpan={11} sx={{ p: 0, border: 0 }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={3}>
                  {/* Avatar Section */}
                  <Grid item xs={12} md={3}>
                    <Stack spacing={2} alignItems="center">
                      <FormLabel
                        htmlFor={`employee-avatar-${employee.id}`}
                        sx={{
                          position: 'relative',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          '&:hover .MuiBox-root': { opacity: 1 },
                          cursor: 'pointer'
                        }}
                      >
                        <Avatar alt={employee.fullName} src={avatar} sx={{ width: 100, height: 100 }} />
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
                        id={`employee-avatar-${employee.id}`}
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
                  <Grid item xs={12} md={9}>
                    <Grid container spacing={2}>
                      {/* Row 1 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="username"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Tên đăng nhập *"
                              error={!!errors.username}
                              helperText={errors.username?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="email"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Email *"
                              type="email"
                              error={!!errors.email}
                              helperText={errors.email?.message}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 2 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="fullName"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Họ và tên *"
                              error={!!errors.fullName}
                              helperText={errors.fullName?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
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

                      {/* Row 3 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="birthDate"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Ngày sinh"
                              type="date"
                              InputLabelProps={{ shrink: true }}
                              error={!!errors.birthDate}
                              helperText={errors.birthDate?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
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

                      {/* Row 4 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="departmentId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={departments}
                              getOptionLabel={(option) => option.name || ''}
                              value={departments.find((d) => d.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                                // Reset position when department changes
                                setValue('positionId', null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Phòng ban *"
                                  error={!!errors.departmentId}
                                  helperText={errors.departmentId?.message}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="positionId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={positions}
                              getOptionLabel={(option) => option.name || ''}
                              value={positions.find((p) => p.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              disabled={!watchedDepartmentId}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Chức danh *"
                                  error={!!errors.positionId}
                                  helperText={errors.positionId?.message}
                                />
                              )}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 5 */}
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="debtAmount"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Nợ"
                              value={field.value ? field.value.toLocaleString('vi-VN') : ''}
                              onChange={(e) => {
                                const value = e.target.value.replace(/[^\d]/g, '');
                                field.onChange(value ? parseInt(value) : 0);
                              }}
                              InputProps={{
                                startAdornment: <InputAdornment position="start">₫</InputAdornment>
                              }}
                              error={!!errors.debtAmount}
                              helperText={errors.debtAmount?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="advanceAmount"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              label="Tạm ứng"
                              value={field.value ? field.value.toLocaleString('vi-VN') : ''}
                              onChange={(e) => {
                                const value = e.target.value.replace(/[^\d]/g, '');
                                field.onChange(value ? parseInt(value) : 0);
                              }}
                              InputProps={{
                                startAdornment: <InputAdornment position="start">₫</InputAdornment>
                              }}
                              error={!!errors.advanceAmount}
                              helperText={errors.advanceAmount?.message}
                            />
                          )}
                        />
                      </Grid>

                      {/* Row 6 */}
                      <Grid item xs={12} sm={6}>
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

                      {/* Row 7 */}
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

                      {/* Row 8 */}
                      <Grid item xs={12}>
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
                              rows={2}
                              error={!!errors.notes}
                              helperText={errors.notes?.message}
                            />
                          )}
                        />
                      </Grid>

                      {/* Action Buttons */}
                      <Grid item xs={12}>
                        <Stack direction="row" spacing={2} justifyContent="flex-end">
                          <Button variant="outlined" color="inherit" onClick={handleCancel} disabled={isSubmitting}>
                            Hủy
                          </Button>
                          <Button type="submit" variant="contained" startIcon={<Save2 size={16} />} disabled={isSubmitting || !isDirty}>
                            {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                          </Button>
                        </Stack>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

EmployeeTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func.isRequired
};
