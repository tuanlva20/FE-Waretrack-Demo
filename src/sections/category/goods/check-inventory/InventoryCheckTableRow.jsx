import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '@mui/material/styles';

// assets
import { Edit2, Eye, Trash } from 'iconsax-reactjs';

// ==============================|| INVENTORY CHECK TABLE ROW ||============================== //

export default function InventoryCheckTableRow({ 
  row,
  index,
  selected,
  onSelect,
  onClick,
  onEdit,
  onDelete,
  onView
}) {
  const theme = useTheme();

  return (
    <TableRow
      hover
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        '&:nth-of-type(odd)': {
          bgcolor: 'grey.50'
        },
        '&:nth-of-type(even)': {
          bgcolor: 'transparent'
        },
        '&:hover': {
          bgcolor: 'action.hover'
        },
        ...theme.applyStyles('dark', {
          '&:nth-of-type(odd)': {
            bgcolor: 'divider'
          }
        })
      }}
    >
      {row.getVisibleCells().map((cell) => {
        const columnId = cell.column.id;
        
        // Render select cell
        if (columnId === 'select') {
          return (
            <TableCell
              key={cell.id}
              sx={{
                textAlign: 'center',
                ...cell.column.columnDef.meta?.style
              }}
            >
              <Checkbox
                checked={selected}
                onChange={(e) => {
                  e.stopPropagation();
                  if (onSelect) onSelect();
                }}
                size="small"
              />
            </TableCell>
          );
        }

        // Render actions cell
        if (columnId === 'actions') {
          return (
            <TableCell
              key={cell.id}
              sx={{
                textAlign: 'center',
                ...cell.column.columnDef.meta?.style
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                {onView && (
                  <Tooltip title="Xem chi tiết">
                    <IconButton
                      color="primary"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onView(row.original);
                      }}
                    >
                      <Eye size={16} />
                    </IconButton>
                  </Tooltip>
                )}
                {onEdit && row.original.status === 'Phiếu tạm' && (
                  <Tooltip title="Chỉnh sửa">
                    <IconButton
                      color="primary"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(row.original);
                      }}
                    >
                      <Edit2 size={16} />
                    </IconButton>
                  </Tooltip>
                )}
                {onDelete && row.original.status === 'Phiếu tạm' && (
                  <Tooltip title="Xóa">
                    <IconButton
                      color="error"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(row.original);
                      }}
                    >
                      <Trash size={16} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </TableCell>
          );
        }

        // Render other cells
        return (
          <TableCell
            key={cell.id}
            sx={{
              textAlign: cell.column.columnDef.meta?.align || 'left',
              ...cell.column.columnDef.meta?.style
            }}
          >
            {typeof cell.column.columnDef.cell === 'function'
              ? cell.column.columnDef.cell(cell.getContext())
              : cell.getValue()}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

InventoryCheckTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  selected: PropTypes.bool,
  onSelect: PropTypes.func,
  onClick: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onView: PropTypes.func
};
