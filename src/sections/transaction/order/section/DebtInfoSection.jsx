import PropTypes from 'prop-types';
import { NumericFormat } from 'react-number-format';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// ==============================|| DEBT INFO SECTION ||============================== //

/**
 * Component hiển thị thông tin công nợ
 * @param {Object} props - Component props
 * @param {Object} props.debtInfo - Thông tin công nợ
 * @param {number} props.debtInfo.currentDebt - Công nợ hiện tại
 * @param {number} props.debtInfo.debtLimit - Công nợ cho phép
 * @param {number} props.debtInfo.newTotalDebt - Tổng công nợ sau đơn hàng
 * @param {boolean} props.debtInfo.isDebtExceeded - Có vượt giới hạn không
 * @param {string} props.debtInfo.debtType - Loại công nợ ('store' hoặc 'employee')
 * @param {boolean} props.isMobile - Có phải mobile không
 */
export default function DebtInfoSection({ debtInfo, isMobile = false }) {
  const {
    currentDebt,
    debtLimit,
    newTotalDebt,
    isDebtExceeded,
    debtType
  } = debtInfo;

  return (
    <Box sx={{ 
      p: 1.5, 
      bgcolor: isDebtExceeded ? 'error.lighter' : 'info.lighter',
      borderRadius: 1,
      border: 1,
      borderColor: isDebtExceeded ? 'error.main' : 'info.main'
    }}>
      <Stack spacing={1}>
        {/* Header */}
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Typography 
            variant="subtitle2" 
            sx={{ 
              fontWeight: 600, 
              color: isDebtExceeded ? 'error.main' : 'info.main',
              fontSize: isMobile ? '0.875rem' : '0.95rem'
            }}
          >
            Thông tin công nợ {debtType === 'store' ? 'cửa hàng' : 'nhân viên'}
          </Typography>
        </Stack>
        
        {/* Debt Limit */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography 
            variant="body2" 
            sx={{ 
              fontSize: isMobile ? '0.75rem' : '0.813rem',
              color: 'text.secondary'
            }}
          >
            Công nợ cho phép:
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 600, 
              fontSize: isMobile ? '0.75rem' : '0.813rem',
              color: 'text.primary'
            }}
          >
            <NumericFormat
              value={debtLimit}
              displayType="text"
              thousandSeparator=","
            />
          </Typography>
        </Stack>

           {/* Current Debt */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography 
            variant="body2" 
            sx={{ 
              fontSize: isMobile ? '0.75rem' : '0.813rem',
              color: 'text.secondary'
            }}
          >
            Công nợ hiện tại:
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 600, 
              fontSize: isMobile ? '0.75rem' : '0.813rem',
              color: 'text.primary'
            }}
          >
            <NumericFormat
              value={currentDebt}
              displayType="text"
              thousandSeparator=","
            />
          </Typography>
        </Stack>
        
        {/* New Total Debt */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography 
            variant="body2" 
            sx={{ 
              fontSize: isMobile ? '0.75rem' : '0.813rem', 
              fontWeight: 600,
              color: 'text.primary'
            }}
          >
            Tổng công nợ sau đơn hàng:
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 700, 
              fontSize: isMobile ? '0.75rem' : '0.813rem',
              color: isDebtExceeded ? 'error.main' : 'text.primary'
            }}
          >
            <NumericFormat
              value={newTotalDebt}
              displayType="text"
              thousandSeparator=","
            />
          </Typography>
        </Stack>
        
        {/* Alert when debt exceeded */}
        {isDebtExceeded && (
          <Alert 
            severity="error" 
            sx={{ 
              mt: 1, 
              fontSize: isMobile ? '0.75rem' : '0.813rem',
              '& .MuiAlert-message': {
                fontSize: isMobile ? '0.75rem' : '0.813rem'
              }
            }}
          >
            Công nợ vượt quá giới hạn. Vui lòng liên hệ quản trị viên!
          </Alert>
        )}
      </Stack>
    </Box>
  );
}

DebtInfoSection.propTypes = {
  debtInfo: PropTypes.shape({
    currentDebt: PropTypes.number.isRequired,
    debtLimit: PropTypes.number.isRequired,
    newTotalDebt: PropTypes.number.isRequired,
    isDebtExceeded: PropTypes.bool.isRequired,
    debtType: PropTypes.oneOf(['store', 'employee']).isRequired
  }).isRequired,
  isMobile: PropTypes.bool
};
