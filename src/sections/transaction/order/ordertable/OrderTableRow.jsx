import PropTypes from 'prop-types';

// material-ui
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { useTheme } from '@mui/material/styles';

// ==============================|| ORDER TABLE ROW ||============================== //

export default function OrderTableRow({ row, index, selected, onSelect, onClick }) {
  const theme = useTheme();

  return (
    <TableRow
      hover
      selected={selected}
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        '&:hover': {
          bgcolor: 'action.hover'
        },
        '&.Mui-selected': {
          bgcolor: 'primary.lighter',
          '&:hover': {
            bgcolor: 'primary.lighter'
          }
        }
      }}
    >
      {row.getVisibleCells().map((cell, cellIndex) => {
        const align = cell.column.columnDef.meta?.align || 'left';
        const style = cell.column.columnDef.meta?.style || {};

        if (cell.column.id === 'select') {
          return (
            <TableCell
              key={cell.id}
              align="center"
              onClick={(e) => e.stopPropagation()}
              sx={{ 
                position: 'sticky', 
                left: 0, 
                zIndex: 1,
                bgcolor: selected ? 'primary.lighter' : 'background.paper',
                borderRight: 1,
                borderColor: 'divider'
              }}
            >
              <Checkbox
                checked={selected}
                onChange={onSelect}
                color="primary"
                size="small"
              />
            </TableCell>
          );
        }

        return (
          <TableCell
            key={cell.id}
            align={align}
            style={style}
            sx={{
              position: cell.column.id === 'code' ? 'sticky' : 'static',
              left: cell.column.id === 'code' ? 50 : 'auto',
              zIndex: cell.column.id === 'code' ? 1 : 'auto',
              bgcolor: cell.column.id === 'code' ? (selected ? 'primary.lighter' : 'background.paper') : 'transparent',
              borderRight: cell.column.id === 'code' ? 1 : 0,
              borderColor: cell.column.id === 'code' ? 'divider' : 'transparent',
              minWidth: style.minWidth || 'auto',
              width: style.width || 'auto',
              whiteSpace: 'nowrap'
            }}
          >
            {cell.renderValue()}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

OrderTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  selected: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
  onClick: PropTypes.func.isRequired
};
