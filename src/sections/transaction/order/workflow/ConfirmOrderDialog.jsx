import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import { updateOrderStatus } from 'api/order';
import { openSnackbar } from 'api/snackbar';
import { ORDER_STATUS } from 'types/order';
import { getErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| CONFIRM ORDER DIALOG ||============================== //

// Validation schema
const confirmOrderSchema = yup.object().shape({
  notes: yup.string().required('Ghi chú xác nhận là bắt buộc')
});

const defaultConfirmOrderValues = {
  notes: ''
};

export default function ConfirmOrderDialog({ open, onClose, order, onSuccess, onReturnOrder }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(confirmOrderSchema),
    defaultValues: defaultConfirmOrderValues,
    mode: 'onBlur'
  });

  const handleClose = () => {
    reset(defaultConfirmOrderValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const statusData = {
        status: ORDER_STATUS.CONFIRMED,
        notes: data.notes
      };

      await updateOrderStatus(order.id, statusData);

      // Show success message
      openSnackbar({
        open: true,
        message: 'Xác nhận đơn hàng thành công',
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
        message: `Lỗi khi xác nhận đơn hàng: ${getErrorMessage(parsedError)}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error confirming order:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!order) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="confirm-order-dialog-title"
    >
      <DialogTitle id="confirm-order-dialog-title">
        <Typography variant="h5">Xác nhận đơn hàng</Typography>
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
                Tổng tiền
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {order.totalAmount?.toLocaleString('vi-VN')} ₫
              </Typography>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={4}
                    label="Ghi chú xác nhận *"
                    placeholder="Nhập ghi chú khi xác nhận đơn hàng..."
                    error={!!errors.notes}
                    helperText={errors.notes?.message}
                  />
                )}
              />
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
          Xác nhận đơn hàng
        </Button>
        {onReturnOrder && (
          <Button
            variant="outlined"
            color="warning"
            onClick={() => {
              onReturnOrder(order);
              handleClose();
            }}
          >
            Trả hàng
          </Button>
        )}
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
  );
}

ConfirmOrderDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  order: PropTypes.object,
  onSuccess: PropTypes.func,
  onReturnOrder: PropTypes.func
};
