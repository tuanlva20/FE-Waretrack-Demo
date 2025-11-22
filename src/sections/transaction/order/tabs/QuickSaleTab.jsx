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
import { User } from 'iconsax-reactjs';

// ==============================|| QUICK SALE TAB ||============================== //

/**
 * Tab Bán Thường - Nhân viên tự nhận hàng
 * @param {Object} props - Component props
 * @param {Object} props.control - React Hook Form control
 * @param {Array} props.users - Danh sách nhân viên
 * @param {Object} props.errors - Form errors
 * @param {Object} props.watchedValues - Form watched values
 * @param {Function} props.handleAmountChange - Handler cho thay đổi số tiền
 * @param {Function} props.handleAmountFocus - Handler cho focus input
 */
export default function QuickSaleTab({ 
  control, 
  users, 
  errors, 
  watchedValues, 
  handleAmountChange, 
  handleAmountFocus 
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <>
      {/* Employee Selection */}
      <Box>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
          <User size={16} />
          <Typography variant="caption" color="text.secondary">
            Nhân viên nhận hàng <span style={{ color: 'red' }}>*</span>
          </Typography>
        </Stack>
        <Controller
          name="receiverId"
          control={control}
          render={({ field }) => {
            // Type-safe comparison: convert both to string for comparison
            // Handle null/undefined field.value
            const selectedUser = field.value != null 
              ? users.find(u => String(u.id) === String(field.value))
              : null;
            
            return (
              <Autocomplete
                size={"small"}
                options={users}
                getOptionLabel={(option) => option.name || ''}
                value={selectedUser || null}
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
                isOptionEqualToValue={(option, value) => String(option.id) === String(value?.id)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size={isMobile ? "medium" : "small"}
                    placeholder="Tìm theo tên hoặc SĐT"
                    error={!!errors.receiverId}
                  />
                )}
              />
            );
          }}
        />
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

QuickSaleTab.propTypes = {
  control: PropTypes.object.isRequired,
  users: PropTypes.array.isRequired,
  errors: PropTypes.object.isRequired,
  watchedValues: PropTypes.object.isRequired,
  handleAmountChange: PropTypes.func.isRequired,
  handleAmountFocus: PropTypes.func.isRequired
};
