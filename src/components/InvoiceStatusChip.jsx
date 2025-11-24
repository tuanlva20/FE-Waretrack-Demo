import PropTypes from 'prop-types';

// material-ui
import Chip from '@mui/material/Chip';

// project-imports
import { INVOICE_STATUS, INVOICE_STATUS_COLORS } from 'types/invoice';

// ==============================|| INVOICE STATUS CHIP ||============================== //

export default function InvoiceStatusChip({ status }) {
  const color = INVOICE_STATUS_COLORS[status] || 'default';

  return (
    <Chip
      label={status}
      color={color}
      size="small"
      variant="combined"
      sx={{
        fontWeight: 500,
        fontSize: '0.75rem',
        minWidth: '95px'
      }}
    />
  );
}

InvoiceStatusChip.propTypes = {
  status: PropTypes.oneOf(Object.values(INVOICE_STATUS)).isRequired
};
