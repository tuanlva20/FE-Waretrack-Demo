import PropTypes from 'prop-types';
import { NumericFormat } from 'react-number-format';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Controller } from 'react-hook-form';

// assets
import { Location, User } from 'iconsax-reactjs';

// ==============================|| DELIVERY TAB ||============================== //

/**
 * Tab Bán Giao Hàng - Có khách hàng và địa chỉ
 * @param {Object} props - Component props
 * @param {Object} props.control - React Hook Form control
 * @param {Array} props.customers - Danh sách khách hàng
 * @param {Object} props.errors - Form errors
 * @param {Object} props.watchedValues - Form watched values
 * @param {Function} props.handleAmountChange - Handler cho thay đổi số tiền
 * @param {Function} props.handleAmountFocus - Handler cho focus input
 */
export default function DeliveryTab({ 
  control, 
  customers, 
  errors, 
  watchedValues, 
  handleAmountChange, 
  handleAmountFocus 
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <>
      {/* Customer Selection */}
      <Box>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
          <User size={16} />
          <Typography variant="caption" color="text.secondary">
            Tên người nhận <span style={{ color: 'red' }}>*</span>
          </Typography>
        </Stack>
        <Controller
          name="customerId"
          control={control}
          render={({ field }) => (
            <Autocomplete
              size="small"
              options={customers}
              getOptionLabel={(option) => option.name || ''}
              value={customers.find(c => c.id === field.value) || null}
              onChange={(event, newValue) => {
                field.onChange(newValue ? newValue.id : null);
              }}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  placeholder="Chọn khách hàng"
                  error={!!errors.customerId}
                />
              )}
            />
          )}
        />
      </Box>

      {/* Phone */}
      <TextField
        fullWidth
        size="small"
        placeholder="Số điện thoại"
        value={customers.find(c => c.id === watchedValues.customerId)?.phone || ''}
        disabled
      />

      {/* Delivery Address Selection */}
      <Box>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
          <Location size={16} />
          <Typography variant="caption" color="text.secondary">
            Địa chỉ giao hàng
          </Typography>
        </Stack>
        <Autocomplete
          size="small"
          options={[
            'Lạc Long Quân, Phường Thắng Lợi, Thành phố Pleiku, Gia Lai'
          ]}
          value="Lạc Long Quân, Phường Thắng Lợi, Thành phố Pleiku, Gia Lai"
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              placeholder="Chọn địa chỉ"
            />
          )}
        />
      </Box>

      {/* Address Detail */}
      <TextField
        fullWidth
        size="small"
        placeholder="Địa chỉ chi tiết (Số nhà, ngõ, đường)"
      />

      {/* Location Fields */}
      <Stack direction="row" spacing={1}>
        <TextField
          fullWidth
          size="small"
          placeholder="Tỉnh/TP - Quận/Huyện"
        />
        <TextField
          fullWidth
          size="small"
          placeholder="Phường/Xã"
        />
      </Stack>

      {/* Note for delivery */}
      <TextField
        fullWidth
        size="small"
        placeholder="Ghi chú cho tài xế"
        multiline
        rows={2}
      />

      {/* Financial Inputs */}
      <Stack spacing={isMobile ? 1.5 : 2}>
        {/* Promotion Amount */}
        <Stack direction="row" alignItems="center" spacing={2}>
          <Typography variant="body2" sx={{ minWidth: 80, fontWeight: 600 }}>
            Khuyến mãi:
          </Typography>
          <Controller
            name="promotionAmount"
            control={control}
            render={({ field }) => (
              <NumericFormat
                {...field}
                customInput={TextField}
                size="small"
                placeholder="0"
                thousandSeparator=","
                isAllowed={(values) => {
                  const { floatValue } = values;
                  return floatValue >= 0;
                }}
                onChange={(e) => handleAmountChange(e, field)}
                onFocus={(e) => handleAmountFocus(e, field)}
                value={field.value}
                slotProps={{ input: { startAdornment: 'VNĐ' } }}
                sx={{ flex: 1 }}
              />
            )}
          />
        </Stack>

        {/* Customer Payment */}
        <Stack direction="row" alignItems="center" spacing={2}>
          <Typography variant="body2" sx={{ minWidth: 80, fontWeight: 600 }}>
            Khách trả:
          </Typography>
          <Controller
            name="customerPaidAmount"
            control={control}
            render={({ field }) => (
              <NumericFormat
                {...field}
                customInput={TextField}
                size="small"
                placeholder="0"
                thousandSeparator=","
                isAllowed={(values) => {
                  const { floatValue } = values;
                  return floatValue >= 0;
                }}
                onChange={(e) => handleAmountChange(e, field)}
                onFocus={(e) => handleAmountFocus(e, field)}
                value={field.value}
                slotProps={{ input: { startAdornment: 'VNĐ' } }}
                sx={{ flex: 1 }}
              />
            )}
          />
        </Stack>
      </Stack>
    </>
  );
}

DeliveryTab.propTypes = {
  control: PropTypes.object.isRequired,
  customers: PropTypes.array.isRequired,
  errors: PropTypes.object.isRequired,
  watchedValues: PropTypes.object.isRequired,
  handleAmountChange: PropTypes.func.isRequired,
  handleAmountFocus: PropTypes.func.isRequired
};
