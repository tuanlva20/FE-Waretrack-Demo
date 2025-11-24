import PropTypes from 'prop-types';

// material-ui
import Stack from '@mui/material/Stack';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { flexRender } from '@tanstack/react-table';
import { HeaderSort } from 'components/third-party/react-table';

// ==============================|| HISTORY TABLE HEAD ||============================== //

export default function HistoryTableHead({ table }) {
  return (
    <>
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            return (
              <TableCell 
                key={header.id} 
                {...header.column.columnDef.meta}
                sx={{
                  ...header.column.columnDef.meta?.style,
                  backgroundColor: 'grey.100',
                  fontWeight: 600,
                  borderBottom: '2px solid',
                  borderBottomColor: 'grey.300'
                }}
              >
                {header.isPlaceholder ? null : (
                  <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.column.getCanSort() && <HeaderSort column={header.column} />}
                  </Stack>
                )}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}

HistoryTableHead.propTypes = {
  table: PropTypes.object.isRequired
};
