import PropTypes from 'prop-types';

// material-ui
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '@mui/material/styles';
import { flexRender } from '@tanstack/react-table';

// assets
import { Eye } from 'iconsax-reactjs';

// ==============================|| HISTORY TABLE ROW ||============================== //

export default function HistoryTableRow({ row, onViewDetail }) {
  const theme = useTheme();
  const historyRecord = row.original;

  const handleViewDetail = (e) => {
    e.stopPropagation();
    if (onViewDetail) {
      onViewDetail(historyRecord);
    }
  };

  return (
    <TableRow
      hover
      sx={{
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: theme.palette.action.hover
        }
      }}
      onClick={handleViewDetail}
    >
      {row.getVisibleCells().map((cell) => {
        // Check if this is the action column
        if (cell.column.id === 'actions') {
          return (
            <TableCell key={cell.id} {...cell.column.columnDef.meta}>
              <Tooltip title="Xem chi tiết">
                <IconButton
                  size="small"
                  color="primary"
                  onClick={handleViewDetail}
                >
                  <Eye size={18} />
                </IconButton>
              </Tooltip>
            </TableCell>
          );
        }

        return (
          <TableCell key={cell.id} {...cell.column.columnDef.meta}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

HistoryTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  onViewDetail: PropTypes.func
};
