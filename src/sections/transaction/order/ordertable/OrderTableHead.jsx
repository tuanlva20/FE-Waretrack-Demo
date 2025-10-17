import PropTypes from 'prop-types';

// material-ui
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Typography from '@mui/material/Typography';

// ==============================|| ORDER TABLE HEAD ||============================== //

export default function OrderTableHead({ table, selectedRows, onSelectAll }) {
  const { getHeaderGroups } = table;
  const allSelected = selectedRows.length > 0 && selectedRows.length === table.getRowModel().rows.length;
  const someSelected = selectedRows.length > 0 && selectedRows.length < table.getRowModel().rows.length;

  return (
    <>
      {getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const align = header.column.columnDef.meta?.align || 'left';
            const style = header.column.columnDef.meta?.style || {};

            if (header.id === 'select') {
              return (
                <TableCell
                  key={header.id}
                  align="center"
                  sx={{ 
                    position: 'sticky', 
                    left: 0, 
                    zIndex: 1,
                    bgcolor: 'background.paper',
                    borderRight: 1,
                    borderColor: 'divider'
                  }}
                >
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={onSelectAll}
                    color="primary"
                    size="small"
                  />
                </TableCell>
              );
            }

            return (
              <TableCell
                key={header.id}
                align={align}
                style={style}
                sx={{
                  position: header.id === 'code' ? 'sticky' : 'static',
                  left: header.id === 'code' ? 50 : 'auto',
                  zIndex: header.id === 'code' ? 1 : 'auto',
                  bgcolor: header.id === 'code' ? 'background.paper' : 'transparent',
                  borderRight: header.id === 'code' ? 1 : 0,
                  borderColor: header.id === 'code' ? 'divider' : 'transparent',
                  minWidth: style.minWidth || 'auto',
                  width: style.width || 'auto'
                }}
              >
                {header.column.getCanSort() ? (
                  <TableSortLabel
                    active={!!header.column.getIsSorted()}
                    direction={header.column.getIsSorted()}
                    onClick={header.column.getToggleSortingHandler()}
                    sx={{ 
                      '& .MuiTableSortLabel-icon': {
                        fontSize: '1rem'
                      }
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {header.isPlaceholder ? null : header.column.columnDef.header}
                    </Typography>
                  </TableSortLabel>
                ) : (
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {header.isPlaceholder ? null : header.column.columnDef.header}
                  </Typography>
                )}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}

OrderTableHead.propTypes = {
  table: PropTypes.object.isRequired,
  selectedRows: PropTypes.array.isRequired,
  onSelectAll: PropTypes.func.isRequired
};
