import { TableCell, TableRow } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { flexRender } from '@tanstack/react-table';
import PropTypes from 'prop-types';
import { Fragment } from 'react';

// ==============================|| GOODS FORM TABLE - ROW ||============================== //

export default function GoodsFormTableRow({ row, onEdit, onDelete }) {
  const theme = useTheme();

  return (
    <Fragment key={row.id}>
      <TableRow
        sx={{
          '&:hover': {
            backgroundColor: alpha(theme.palette.primary.main, 0.04)
          }
        }}
      >
        {row.getVisibleCells().map((cell) => (
          <TableCell 
            key={cell.id} 
            {...cell.column.columnDef.meta}
            sx={cell.column.columnDef.meta?.style}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    </Fragment>
  );
}

GoodsFormTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func
};