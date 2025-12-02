import PropTypes from 'prop-types';

// material-ui
import Chip from '@mui/material/Chip';

// assets
import { DocumentText, TickCircle } from 'iconsax-reactjs';

// project imports
import { INVENTORY_CHECK_STATUS } from 'types/inventoryCheck';

// ==============================|| INVENTORY CHECK STATUS CHIP ||============================== //

/**
 * Reusable chip component for displaying inventory check status
 * @param {Object} props
 * @param {string} props.status - Inventory check status value
 * @param {string} props.size - Chip size (small, medium)
 * @param {Object} props.sx - Additional styles
 */
export default function InventoryCheckStatusChip({ status, size = 'small', sx = {} }) {
  // Status configuration with colors and icons
  const statusConfig = {
    [INVENTORY_CHECK_STATUS.TEMPORARY]: {
      color: 'secondary',
      icon: <DocumentText size={12} />,
      label: 'Phiếu tạm'
    },
    [INVENTORY_CHECK_STATUS.BALANCED]: {
      color: 'success',
      icon: <TickCircle size={12} />,
      label: 'Đã cân bằng kho'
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

InventoryCheckStatusChip.propTypes = {
  status: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['small', 'medium']),
  sx: PropTypes.object
};
