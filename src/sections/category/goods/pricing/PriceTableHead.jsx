import PropTypes from 'prop-types';

// material-ui
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

// ==============================|| PRICE TABLE HEAD ||============================== //

export default function PriceTableHead({ table }) {
  const { getHeaderGroups } = table;

  return (
    <>
      {/* Header Row */}
      {getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableCell
              key={header.id}
              colSpan={header.colSpan}
              sx={{
                position: 'sticky',
                top: 0,
                zIndex: 1,
                bgcolor: 'secondary.main',
                borderBottom: 1,
                borderColor: 'divider',
                textAlign: header.column.columnDef.meta?.align || 'left',
                ...header.column.columnDef.meta?.style
              }}
            >
              {header.isPlaceholder ? null : (
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    color: 'white',
                  }}
                >
                  {typeof header.column.columnDef.header === 'function'
                    ? header.column.columnDef.header(header.getContext())
                    : header.column.columnDef.header}
                </Typography>
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}

    </>
  );
}

PriceTableHead.propTypes = {
  table: PropTypes.object.isRequired
};
