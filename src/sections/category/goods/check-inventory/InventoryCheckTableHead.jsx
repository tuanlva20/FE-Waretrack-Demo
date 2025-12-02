import PropTypes from 'prop-types';

// material-ui
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { flexRender } from '@tanstack/react-table';

// ==============================|| INVENTORY CHECK TABLE HEAD ||============================== //

export default function InventoryCheckTableHead({ table }) {
  return (
    <>
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableCell
              key={header.id}
              sx={{
                textAlign: header.column.columnDef.meta?.align || 'left',
                fontWeight: 600,
                fontSize: '0.8125rem',
                ...header.column.columnDef.meta?.style
              }}
            >
              {header.isPlaceholder
                ? null
                : flexRender(header.column.columnDef.header, header.getContext())}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

InventoryCheckTableHead.propTypes = {
  table: PropTypes.object.isRequired
};
