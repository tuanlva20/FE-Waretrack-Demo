import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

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
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import viLocale from 'date-fns/locale/vi';

// project-imports
import { getEmployeesList } from 'api/employee';

// assets
import { TruckFast } from 'iconsax-reactjs';

// ==============================|| DELIVERY ASSIGNMENT DIALOG ||============================== //

export default function DeliveryAssignmentDialog({ open, onClose, selectedOrders, onConfirm }) {
  const [formData, setFormData] = useState({
    employeeId: '',
    deliveryDate: new Date()
  });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Fetch employees list when dialog opens
  useEffect(() => {
    if (open) {
      fetchEmployees();
    }
  }, [open]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await getEmployeesList({
        page: 0,
        pageSize: 100,
        status: 'active'
      });
      setEmployees(response?.data?.content || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.employeeId) {
      newErrors.employeeId = 'Vui lòng chọn nhân viên giao hàng';
    }

    if (!formData.deliveryDate) {
      newErrors.deliveryDate = 'Vui lòng chọn ngày giao hàng';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = () => {
    if (validate()) {
      onConfirm({
        orderIds: selectedOrders.map(order => order.id),
        employeeId: formData.employeeId,
        deliveryDate: formData.deliveryDate
      });
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData({
      employeeId: '',
      deliveryDate: new Date()
    });
    setErrors({});
    onClose();
  };

  const selectedEmployee = employees.find(emp => emp.id === formData.employeeId);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <TruckFast size={24} variant="Bold" />
          <Typography variant="h5">Cài đặt giao hàng</Typography>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Selected orders info */}
          <Grid size={12}>
            <Box
              sx={{
                p: 2,
                bgcolor: 'primary.lighter',
                borderRadius: 1,
                border: '1px dashed',
                borderColor: 'primary.main'
              }}
            >
              <Typography variant="subtitle2" color="primary">
                Số đơn hàng được chọn: <strong>{selectedOrders.length}</strong>
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {selectedOrders.map(order => order.code).join(', ')}
              </Typography>
            </Box>
          </Grid>

          {/* Delivery person selector */}
          <Grid size={12}>
            <FormControl fullWidth error={Boolean(errors.employeeId)}>
              <InputLabel id="employee-select-label" shrink>
                Nhân viên giao hàng <span style={{ color: 'red' }}>*</span>
              </InputLabel>
              <Select
                labelId="employee-select-label"
                id="employee-select"
                value={formData.employeeId}
                label="Nhân viên giao hàng *"
                onChange={(e) => handleChange('employeeId', e.target.value)}
                disabled={loading}
                displayEmpty
                notched
                inputProps={{
                  'aria-label': 'Chọn nhân viên giao hàng'
                }}
              >
                <MenuItem value="" disabled>
                  <Typography variant="body2" color="textSecondary">
                    -- Chọn nhân viên giao hàng --
                  </Typography>
                </MenuItem>
                {employees.map((employee) => (
                  <MenuItem key={employee.id} value={employee.id}>
                    <Stack>
                      <Typography variant="body1">{employee.fullName}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {employee.code} • {employee.phone}
                      </Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
              {errors.employeeId && (
                <FormHelperText>{errors.employeeId}</FormHelperText>
              )}
            </FormControl>
          </Grid>

          {/* Selected employee info */}
          {selectedEmployee && (
            <Grid size={12}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'secondary.lighter',
                  borderRadius: 1
                }}
              >
                <Typography variant="subtitle2" gutterBottom>
                  Thông tin nhân viên
                </Typography>
                <Stack spacing={0.5}>
                  <Typography variant="body2">
                    <strong>Họ tên:</strong> {selectedEmployee.fullName}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Mã NV:</strong> {selectedEmployee.code}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Điện thoại:</strong> {selectedEmployee.phone}
                  </Typography>
                  {selectedEmployee.email && (
                    <Typography variant="body2">
                      <strong>Email:</strong> {selectedEmployee.email}
                    </Typography>
                  )}
                  {selectedEmployee.address && (
                    <Typography variant="body2">
                      <strong>Địa chỉ:</strong> {selectedEmployee.address}
                    </Typography>
                  )}
                  {selectedEmployee.department && (
                    <Typography variant="body2">
                      <strong>Phòng ban:</strong> {selectedEmployee.department.name}
                    </Typography>
                  )}
                </Stack>
              </Box>
            </Grid>
          )}

          {/* Delivery date picker */}
          <Grid size={12}>
            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={viLocale}>
              <FormControl fullWidth error={Boolean(errors.deliveryDate)}>
                <DateTimePicker
                  label="Ngày giao hàng *"
                  value={formData.deliveryDate}
                  onChange={(newValue) => handleChange('deliveryDate', newValue)}
                  format="dd/MM/yyyy HH:mm"
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.deliveryDate),
                      helperText: errors.deliveryDate
                    }
                  }}
                />
              </FormControl>
            </LocalizationProvider>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="secondary" variant="outlined">
          Hủy bỏ
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          startIcon={<TruckFast />}
          disabled={loading}
        >
          Xác nhận giao hàng
        </Button>
      </DialogActions>
    </Dialog>
  );
}

DeliveryAssignmentDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  selectedOrders: PropTypes.array.isRequired,
  onConfirm: PropTypes.func.isRequired
};
