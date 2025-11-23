import PropTypes from 'prop-types';

// material-ui
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

// ==============================|| INVENTORY CHECK TABLE HEAD ||============================== //

export default function InventoryCheckTableHead({ table }) {
  return (
    <TableHead>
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
              {header.isPlaceholder ? null : header.column.columnDef.header}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableHead>
  );
}

InventoryCheckTableHead.propTypes = {
  table: PropTypes.object.isRequired
};
