import PropTypes from 'prop-types';

// material-ui
import Chip from '@mui/material/Chip';

// assets
import { CloseCircle, DocumentText, TickCircle } from 'iconsax-reactjs';

// project imports
import { PurchaseImportStatus } from 'types/purchaseImport';

// ==============================|| PURCHASE IMPORT STATUS CHIP ||============================== //

/**
 * Reusable chip component for displaying purchase import status
 * @param {Object} props
 * @param {string} props.status - Purchase import status value
 * @param {string} props.size - Chip size (small, medium)
 * @param {Object} props.sx - Additional styles
 */
export default function PurchaseImportStatusChip({ status, size = 'small', sx = {} }) {
  // Status configuration with colors and icons
  const statusConfig = {
    [PurchaseImportStatus.TEMPORARY]: {
      color: 'secondary',
      icon: <DocumentText size={12} />,
      label: 'Phiếu tạm'
    },
    [PurchaseImportStatus.COMPLETED]: {
      color: 'success',
      icon: <TickCircle size={12} />,
      label: 'Đã nhập hàng'
    },
    [PurchaseImportStatus.CANCELLED]: {
      color: 'error',
      icon: <CloseCircle size={12} />,
      label: 'Đã hủy'
    }
  };

  const config = statusConfig[status] || {
    color: 'default',
    icon: <DocumentText size={12} />,
    label: status || 'Phiếu tạm'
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

PurchaseImportStatusChip.propTypes = {
  status: PropTypes.string,
  size: PropTypes.oneOf(['small', 'medium']),
  sx: PropTypes.object
};
