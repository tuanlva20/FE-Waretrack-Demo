import PropTypes from 'prop-types';

// material-ui
import Chip from '@mui/material/Chip';

// assets
import {
    CloseCircle,
    DocumentText,
    MoneyTime,
    TickCircle,
    TruckFast
} from 'iconsax-reactjs';

// project imports
import { ORDER_STATUS } from 'types/order';

// ==============================|| ORDER STATUS CHIP ||============================== //

/**
 * Reusable chip component for displaying order status
 * @param {Object} props
 * @param {string} props.status - Order status value
 * @param {string} props.size - Chip size (small, medium)
 * @param {Object} props.sx - Additional styles
 */
export default function OrderStatusChip({ status, size = 'small', sx = {} }) {
  // Status configuration with colors and icons
  const statusConfig = {
    [ORDER_STATUS.TEMPORARY]: {
      color: 'default',
      icon: <DocumentText size={12} />,
      label: 'Phiếu tạm'
    },
    [ORDER_STATUS.DELIVERING]: {
      color: 'info',
      icon: <TruckFast size={12} />,
      label: 'Đang giao hàng'
    },
    [ORDER_STATUS.COMPLETED]: {
      color: 'success',
      icon: <TickCircle size={12} variant="Bold" />,
      label: 'Hoàn thành'
    },
    [ORDER_STATUS.DEBT]: {
      color: 'warning',
      icon: <MoneyTime size={12} />,
      label: 'Còn công nợ'
    },
    [ORDER_STATUS.CANCELLED]: {
      color: 'error',
      icon: <CloseCircle size={12} />,
      label: 'Đã hủy'
    }
  };

  const config = statusConfig[status] || {
    color: 'default',
    icon: <DocumentText size={12} />,
    label: status
  };

  return (
    <Chip
      icon={config.icon}
      label={config.label}
      color={config.color}
      size={size}
      sx={{
        fontSize: '12px',
        '& .MuiChip-icon': {
          marginLeft: '8px'
        },
        ...sx
      }}
    />
  );
}

OrderStatusChip.propTypes = {
  status: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['small','medium']),
  sx: PropTypes.object
};
