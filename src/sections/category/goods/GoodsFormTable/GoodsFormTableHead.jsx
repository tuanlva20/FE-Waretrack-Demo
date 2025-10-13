import { Stack, TableCell, TableRow } from '@mui/material';
import { flexRender } from '@tanstack/react-table';
import { HeaderSort } from 'components/third-party/react-table';
import PropTypes from 'prop-types';

// ==============================|| GOODS FORM TABLE - HEAD ||============================== //

export default function GoodsFormTableHead({ table }) {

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

GoodsFormTableHead.propTypes = {
  table: PropTypes.object.isRequired
};
