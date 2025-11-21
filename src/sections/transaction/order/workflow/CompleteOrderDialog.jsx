import PropTypes from 'prop-types';
import React, { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';
import * as yup from 'yup';

// project-imports
import { updateOrderStatus } from 'api/order';
import { openSnackbar } from 'api/snackbar';
import { ORDER_STATUS } from 'types/order';
import { getErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { CloseCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| COMPLETE ORDER DIALOG ||============================== //

// Validation schema
const completeOrderSchema = yup.object().shape({
  paymentStatus: yup.string().required('Trạng thái thanh toán là bắt buộc'),
  paidAmount: yup.number().min(0, 'Số tiền đã trả không được âm'),
  paymentMethod: yup.string().required('Phương thức thanh toán là bắt buộc'),
  notes: yup.string().required('Ghi chú hoàn thành là bắt buộc')
});

const defaultCompleteOrderValues = {
  paymentStatus: 'completed',
  paidAmount: 0,
  paymentMethod: 'cash',
  notes: ''
};

const paymentMethods = [
  { value: 'cash', label: 'Tiền mặt' },
  { value: 'bank_transfer', label: 'Chuyển khoản' },
  { value: 'card', label: 'Thẻ' },
  { value: 'wallet', label: 'Ví điện tử' }
];

export default function CompleteOrderDialog({ open, onClose, order, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(completeOrderSchema),
    defaultValues: defaultCompleteOrderValues,
    mode: 'onBlur'
  });

  // Watch form values
  const watchedValues = watch();

  // Set default paid amount to total amount when dialog opens
  React.useEffect(() => {
    if (open && order) {
      setValue('paidAmount', order.totalAmount || 0);
    }
  }, [open, order, setValue]);

  const handleClose = () => {
    reset(defaultCompleteOrderValues);
    setIsSubmitting(false);
    onClose();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      // Determine final status based on payment
      const finalStatus = data.paidAmount >= order.totalAmount 
        ? ORDER_STATUS.COMPLETED 
        : ORDER_STATUS.DEBT;

      const statusData = {
        status: finalStatus,
        paidAmount: data.paidAmount,
        paymentMethod: data.paymentMethod,
        notes: data.notes
      };

      await updateOrderStatus(order.id, statusData);

      // Show success message
      const statusMessage = finalStatus === ORDER_STATUS.COMPLETED 
        ? 'Hoàn thành đơn hàng thành công'
        : 'Cập nhật trạng thái công nợ thành công';

      openSnackbar({
        open: true,
        message: statusMessage,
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
        message: `Lỗi khi hoàn thành đơn hàng: ${getErrorMessage(parsedError)}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error completing order:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!order) return null;

  const totalAmount = order.totalAmount || 0;
  const paidAmount = watchedValues.paidAmount || 0;
  const remainingAmount = totalAmount - paidAmount;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="complete-order-dialog-title"
    >
      <DialogTitle id="complete-order-dialog-title">
        <Typography variant="h5">Hoàn thành đơn hàng</Typography>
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
                Tổng tiền đơn hàng
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                <NumericFormat
                  value={totalAmount}
                  displayType="text"
                  thousandSeparator=","
                  suffix=" ₫"
                />
              </Typography>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={3}>
                {/* Payment Status */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Trạng thái thanh toán *
                  </Typography>
                  <Controller
                    name="paymentStatus"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        {...field}
                        value={field.value}
                        onChange={field.onChange}
                      >
                        <FormControlLabel
                          value="completed"
                          control={<Radio />}
                          label="Đã thanh toán đủ"
                        />
                        <FormControlLabel
                          value="partial"
                          control={<Radio />}
                          label="Thanh toán một phần (Còn công nợ)"
                        />
                      </RadioGroup>
                    )}
                  />
                </Box>

                {/* Paid Amount */}
                <Controller
                  name="paidAmount"
                  control={control}
                  render={({ field }) => (
                    <NumericFormat
                      customInput={TextField}
                      label="Số tiền đã trả *"
                      fullWidth
                      value={field.value}
                      onValueChange={(values) => {
                        field.onChange(values.floatValue || 0);
                      }}
                      thousandSeparator=","
                      suffix=" ₫"
                      error={!!errors.paidAmount}
                      helperText={errors.paidAmount?.message}
                    />
                  )}
                />

                {/* Remaining Amount Display */}
                {paidAmount < totalAmount && (
                  <Box sx={{ p: 2, bgcolor: 'warning.lighter', borderRadius: 1 }}>
                    <Typography variant="body2" color="warning.dark">
                      <strong>Còn thiếu:</strong> 
                      <NumericFormat
                        value={remainingAmount}
                        displayType="text"
                        thousandSeparator=","
                        suffix=" ₫"
                        style={{ marginLeft: 8 }}
                      />
                    </Typography>
                  </Box>
                )}

                {/* Payment Method */}
                <Controller
                  name="paymentMethod"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.paymentMethod}>
                      <InputLabel>Phương thức thanh toán *</InputLabel>
                      <Select
                        {...field}
                        label="Phương thức thanh toán *"
                      >
                        {paymentMethods.map((method) => (
                          <MenuItem key={method.value} value={method.value}>
                            {method.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />

                {/* Notes */}
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={4}
                      label="Ghi chú hoàn thành *"
                      placeholder="Nhập ghi chú khi hoàn thành đơn hàng..."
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
          {paidAmount >= totalAmount ? 'Hoàn thành đơn hàng' : 'Cập nhật công nợ'}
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
  );
}

CompleteOrderDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  order: PropTypes.object,
  onSuccess: PropTypes.func
};
