import PropTypes from 'prop-types';
import React, { useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import { getUsersList, updateOrderStatus } from 'api/order';
import { openSnackbar } from 'api/snackbar';
import { ORDER_STATUS } from 'types/order';
import { getErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| DELIVERY INFO DIALOG ||============================== //

// Validation schema
const deliveryInfoSchema = yup.object().shape({
  deliveryDate: yup.date().required('Ngày giao hàng là bắt buộc'),
  driverId: yup.number().required('Tài xế là bắt buộc'),
  notes: yup.string().required('Ghi chú giao hàng là bắt buộc')
});

const defaultDeliveryInfoValues = {
  deliveryDate: new Date(),
  driverId: null,
  notes: ''
};

export default function DeliveryInfoDialog({ open, onClose, order, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [drivers, setDrivers] = useState([]);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(deliveryInfoSchema),
    defaultValues: defaultDeliveryInfoValues,
    mode: 'onBlur'
  });

  // Load drivers on mount
  React.useEffect(() => {
    if (open) {
      const loadDrivers = async () => {
        try {
          const driversData = await getUsersList('driver');
          setDrivers(driversData);
        } catch (error) {
          console.error('Error loading drivers:', error);
          // Use mock data for development
          setDrivers([
            { id: 1, name: 'NGUYỄN VĂN A - Tài xế 001', code: 'DRIVER001', phone: '0123456789' },
            { id: 2, name: 'TRẦN VĂN B - Tài xế 002', code: 'DRIVER002', phone: '0987654321' }
          ]);
        }
      };
      loadDrivers();
    }
  }, [open]);

  const handleClose = () => {
    reset(defaultDeliveryInfoValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const statusData = {
        status: ORDER_STATUS.DELIVERING,
        deliveryDate: data.deliveryDate.toISOString(),
        driverId: data.driverId,
        notes: data.notes
      };

      await updateOrderStatus(order.id, statusData);

      // Show success message
      openSnackbar({
        open: true,
        message: 'Cập nhật thông tin giao hàng thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Close dialog and notify parent
      handleClose();
      if (onSuccess) onSuccess();
      
    } catch (error) {
      const parsedError = parseApiError(error);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi cập nhật thông tin giao hàng: ${getErrorMessage(parsedError)}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error updating delivery info:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!order) return null;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        aria-labelledby="delivery-info-dialog-title"
      >
        <DialogTitle id="delivery-info-dialog-title">
          <Typography variant="h5">Thông tin giao hàng</Typography>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                  Mã đơn hàng
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {order.code}
                </Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                  Khách hàng
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                  {order.customer?.name || 'N/A'}
                </Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                  Địa chỉ giao hàng
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                  {order.customer?.address || 'Chưa có địa chỉ'}
                </Typography>
              </Box>

              <form onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={3}>
                  <Controller
                    name="deliveryDate"
                    control={control}
                    render={({ field }) => (
                      <DateTimePicker
                        label="Ngày giao hàng *"
                        value={field.value}
                        onChange={field.onChange}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.deliveryDate,
                            helperText: errors.deliveryDate?.message
                          }
                        }}
                      />
                    )}
                  />

                  <Controller
                    name="driverId"
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        options={drivers}
                        getOptionLabel={(option) => option.name || ''}
                        value={drivers.find(d => d.id === field.value) || null}
                        onChange={(event, newValue) => {
                          field.onChange(newValue ? newValue.id : null);
                        }}
                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Tài xế *"
                            placeholder="Chọn tài xế giao hàng"
                            error={!!errors.driverId}
                            helperText={errors.driverId?.message}
                          />
                        )}
                      />
                    )}
                  />

                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={4}
                        label="Ghi chú giao hàng *"
                        placeholder="Nhập ghi chú về việc giao hàng..."
                        error={!!errors.notes}
                        helperText={errors.notes?.message}
                      />
                    )}
                  />
                </Stack>
              </form>
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<Save2 />}
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting || !isValid}
          >
            Cập nhật giao hàng
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<CloseCircle />}
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}

DeliveryInfoDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  order: PropTypes.object,
  onSuccess: PropTypes.func
};
