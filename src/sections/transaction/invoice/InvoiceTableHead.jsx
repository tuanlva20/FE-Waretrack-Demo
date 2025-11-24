import PropTypes from 'prop-types';

// material-ui
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

// ==============================|| INVOICE TABLE HEAD ||============================== //

export default function InvoiceTableHead({ table }) {
  return (
    <>
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const meta = header.column.columnDef.meta;
            return (
              <TableCell
                key={header.id}
                align={meta?.align || 'left'}
                sx={{
                  ...meta?.style,
                  py: 1.5,
                  px: 1.5
                }}
              >
                {header.isPlaceholder ? null : header.column.columnDef.header}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}

InvoiceTableHead.propTypes = {
  table: PropTypes.object.isRequired
};
