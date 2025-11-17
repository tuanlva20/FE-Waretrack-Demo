import PropTypes from 'prop-types';

// material-ui
import TableCell from '@mui/material/TableCell';
import { useTheme } from '@mui/material/styles';

// ==============================|| RETURN TABLE CELL ||============================== //

export default function ReturnTableCell({ children, align = 'left', style = {} }) {
  const theme = useTheme();

  return (
    <TableCell
      align={align}
      sx={{
        ...style,
        fontWeight: align === 'right' ? 600 : 'normal',
        fontSize: '0.875rem',
        padding: '12px 16px'
      }}
    >
      {children}
    </TableCell>
  );
}

ReturnTableCell.propTypes = {
  children: PropTypes.node,
  align: PropTypes.string,
  style: PropTypes.object
};
