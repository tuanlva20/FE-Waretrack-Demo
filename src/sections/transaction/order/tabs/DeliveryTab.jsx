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
 * @param {Function} props.setValue - React Hook Form setValue
 */
export default function DeliveryTab({ 
  control, 
  customers, 
  users = [],
  errors, 
  watchedValues, 
  handleAmountChange, 
  handleAmountFocus,
  setValue,
  isProcessMode = false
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
              options={Array.isArray(customers) ? customers : []}
              getOptionLabel={(option) => option.name || ''}
              value={Array.isArray(customers) ? customers.find(c => c.id === field.value) || null : null}
              onChange={(event, newValue) => {
                field.onChange(newValue ? newValue.id : null);
                // Auto-fill address fields when customer is selected
                if (newValue && setValue) {
                  setValue('deliveryAddress', newValue.address || '');
                  setValue('deliveryProvince', newValue.provinceName || '');
                  setValue('deliveryWard', newValue.wardName || '');
                }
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

      {/* Driver (Nhân viên giao hàng) - Only show in process mode */}
      {isProcessMode && (
        <Box>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
            <User size={16} />
            <Typography variant="caption" color="text.secondary">
              Nhân viên giao hàng
            </Typography>
          </Stack>
          <Controller
            name="driverId"
            control={control}
            render={({ field }) => (
              <Autocomplete
                size="small"
                options={users}
                getOptionLabel={(option) => option.name || ''}
                value={users.find(u => u.id === field.value) || null}
                onChange={(event, newValue) => {
                  field.onChange(newValue ? newValue.id : null);
                }}
                filterOptions={(options, { inputValue }) => {
                  if (!inputValue) return options;
                  const searchLower = inputValue.toLowerCase();
                  return options.filter(option => 
                    option.name?.toLowerCase().includes(searchLower) ||
                    option.phone?.includes(inputValue)
                  );
                }}
                isOptionEqualToValue={(option, value) => option.id === value?.id}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    placeholder="Tìm theo tên hoặc SĐT"
                  />
                )}
              />
            )}
          />
        </Box>
      )}

      {/* Phone */}
      <TextField
        fullWidth
        size="small"
        placeholder="Số điện thoại"
        value={Array.isArray(customers) ? customers.find(c => c.id === watchedValues.customerId)?.phone || '' : ''}
        disabled
      />

      {/* Delivery Address Selection */}
      <Box>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
          <Location size={16} />
          <Typography variant="caption" color="text.secondary">
            Địa chỉ nhận hàng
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

      <Box>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
          <Location size={16} />
          <Typography variant="caption" color="text.secondary">
            Địa chỉ giao hàng
          </Typography>
        </Stack>
        <Stack direction="column" spacing={1}>
          {/* Address Detail */}
          <Controller
            name="deliveryAddress"
            control={control}
            defaultValue=""
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                size="small"
                placeholder="Địa chỉ chi tiết (Số nhà, ngõ, đường)"
              />
            )}
          />

          {/* Location Fields */}
          <Stack direction="row" spacing={1}>
            <Controller
              name="deliveryProvince"
              control={control}
              defaultValue=""
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="Tỉnh/TP - Quận/Huyện"
                />
              )}
            />
            <Controller
              name="deliveryWard"
              control={control}
              defaultValue=""
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="Phường/Xã"
                />
              )}
            />
          </Stack>
                {/* Note for delivery */}
      <Controller
        name="notes"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            size="small"
            placeholder="Ghi chú cho tài xế"
            multiline
            rows={2}
          />
        )}
      />
        </Stack>
      </Box>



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
  users: PropTypes.array,
  errors: PropTypes.object.isRequired,
  watchedValues: PropTypes.object.isRequired,
  handleAmountChange: PropTypes.func.isRequired,
  handleAmountFocus: PropTypes.func.isRequired,
  setValue: PropTypes.func,
  isProcessMode: PropTypes.bool
};
