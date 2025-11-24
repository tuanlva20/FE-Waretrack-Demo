import PropTypes from 'prop-types';

// material-ui
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { useTheme } from '@mui/material/styles';

// third-party
import { flexRender } from '@tanstack/react-table';

// ==============================|| INVOICE TABLE ROW ||============================== //

export default function InvoiceTableRow({ row, selected, onDoubleClick }) {
  const theme = useTheme();

  return (
    <TableRow
      hover
      selected={selected}
      onDoubleClick={onDoubleClick}
      sx={{
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: theme.palette.action.hover
        },
        ...(selected && {
          backgroundColor: theme.palette.primary.lighter,
          '&:hover': {
            backgroundColor: theme.palette.primary.light
          }
        })
      }}
    >
      {row.getVisibleCells().map((cell) => {
        const meta = cell.column.columnDef.meta;
        return (
          <TableCell
            key={cell.id}
            align={meta?.align || 'left'}
            sx={{
              ...meta?.style,
              py: 1,
              px: 1.5
            }}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

InvoiceTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  selected: PropTypes.bool,
  invoice: PropTypes.object,
  onRefresh: PropTypes.func,
  onDoubleClick: PropTypes.func
};
