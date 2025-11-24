import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { rankItem } from '@tanstack/match-sorter-utils';
import {
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable
} from '@tanstack/react-table';

// project-imports
import { formatActionType, getActionTypeColor } from 'api/history';
import MainCard from 'components/MainCard';
import { TablePagination } from 'components/third-party/react-table';
import HistoryFilter from './HistoryFilter';
import HistoryTableHead from './HistoryTableHead';
import HistoryTableRow from './HistoryTableRow';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta(itemRank);
  return itemRank.passed;
};

// ==============================|| HISTORY TABLE ||============================== //

export default function HistoryTable({
  data,
  pagination,
  loading,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  onViewDetail,
  filters,
  onFiltersChange
}) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'changedAt', desc: true }]);
  const [globalFilter, setGlobalFilter] = useState('');

  // Function to calculate STT based on pagination
  const calculateSTT = useCallback((rowIndex) => {
    const currentPage = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 10;
    return (currentPage - 1) * pageSize + rowIndex + 1;
  }, [pagination?.page, pagination?.pageSize]);

  // Columns config
  const columns = useMemo(() => {
    return [
      { 
        header: 'STT', 
        accessorKey: 'id', 
        meta: { align: 'center', style: { width: '50px' } },
        cell: ({ row }) => (
          <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
            {calculateSTT(row.index)}
          </Typography>
        )
      },
      {
        header: 'Mã đơn hàng',
        accessorKey: 'orderCode',
        meta: { 
          align: 'left',
          style: { minWidth: '100px', maxWidth: '120px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Thời gian',
        accessorKey: 'changedAt',
        meta: { 
          align: 'center',
          style: { minWidth: '140px', maxWidth: '160px' }
        },
        cell: ({ getValue }) => {
          const date = new Date(getValue());
          return (
            <Tooltip title={date.toLocaleString('vi-VN')} placement="top">
              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                {date.toLocaleDateString('vi-VN', { 
                  day: '2-digit', 
                  month: '2-digit', 
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Loại thay đổi',
        accessorKey: 'actionType',
        meta: { 
          align: 'center',
          style: { minWidth: '120px', maxWidth: '150px' }
        },
        cell: ({ getValue }) => {
          const actionType = getValue();
          return (
            <Chip
              label={formatActionType(actionType)}
              color={getActionTypeColor(actionType)}
              size="small"
              variant="outlined"
            />
          );
        }
      },
      {
        header: 'Người thay đổi',
        accessorKey: 'changedBy',
        meta: { 
          align: 'left',
          style: { minWidth: '150px', maxWidth: '180px' }
        },
        cell: ({ getValue }) => {
          const user = getValue();
          return (
            <Tooltip title={user?.email || ''} placement="top">
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 500,
                  fontSize: '0.8125rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {user?.name || 'N/A'}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Mô tả thay đổi',
        accessorKey: 'changesSummary',
        meta: { 
          align: 'left',
          style: { minWidth: '200px' }
        },
        cell: ({ getValue }) => {
          const summary = getValue();
          return (
            <Tooltip title={summary || ''} placement="top">
              <Typography 
                variant="body2" 
                sx={{ 
                  fontSize: '0.8125rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {summary || '-'}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Trường thay đổi',
        accessorKey: 'fieldsChanged',
        meta: { 
          align: 'left',
          style: { minWidth: '150px' }
        },
        cell: ({ getValue }) => {
          const fields = getValue() || [];
          if (fields.length === 0) return <Typography variant="caption" color="textSecondary">-</Typography>;
          
          return (
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {fields.slice(0, 3).map((field, index) => (
                <Chip
                  key={index}
                  label={field}
                  size="small"
                  variant="outlined"
                  color="default"
                  sx={{ fontSize: '0.7rem', height: '20px' }}
                />
              ))}
              {fields.length > 3 && (
                <Chip
                  label={`+${fields.length - 3}`}
                  size="small"
                  variant="outlined"
                  color="primary"
                  sx={{ fontSize: '0.7rem', height: '20px' }}
                />
              )}
            </Box>
          );
        }
      },
      {
        id: 'actions',
        header: 'Thao tác',
        meta: { 
          align: 'center',
          style: { width: '80px' }
        },
        cell: () => null // Rendered in HistoryTableRow
      }
    ];
  }, [theme, calculateSTT]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: fuzzyFilter,
    debugTable: true,
    manualPagination: true,
    pageCount: pagination?.totalPages || 0,
    enableGlobalFilter: false,
    enableSorting: false
  });

  return (
    <>
      {/* Filter Component */}
      <HistoryFilter
        filters={filters}
        onFiltersChange={onFiltersChange}
        onRefresh={onRefresh}
        loading={loading}
        totalItems={pagination?.total || 0}
        displayedItems={data.length}
      />

      <MainCard content={false}>
        {/* Table */}
        <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
              <CircularProgress />
            </Box>
          ) : data.length === 0 ? (
            <Box sx={{ p: 4 }}>
              <Alert severity="info">
                Không có dữ liệu lịch sử để hiển thị
              </Alert>
            </Box>
          ) : (
            <Table 
              stickyHeader
              size="small"
              sx={{
                borderCollapse: 'collapse',
                '& .MuiTableCell-root': {
                  fontSize: '0.8125rem'
                },
                '& .MuiTableCell-head': {
                  fontWeight: 600,
                  fontSize: '0.8125rem'
                }
              }}
            >
              <TableHead>
                <HistoryTableHead table={table} />
              </TableHead>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <HistoryTableRow 
                    key={row.id}
                    row={row}
                    onViewDetail={onViewDetail}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        {/* Pagination - only show when not loading and has data */}
        {!loading && data.length > 0 && (
          <>
            <Divider sx={{ mt: 2 }} />
            <Box sx={{ p: 2 }}>
              <TablePagination
                {...{
                  setPageSize: onPageSizeChange ? (pageSize) => onPageSizeChange(pageSize) : table.setPageSize,
                  setPageIndex: onPageChange ? (pageIndex) => onPageChange(pageIndex) : table.setPageIndex,
                  getState: () => {
                    const state = {
                      pagination: {
                        pageIndex: (pagination?.page || 1) - 1,
                        pageSize: pagination?.pageSize || 10
                      }
                    };
                    return state;
                  },
                  getPageCount: () => pagination?.totalPages || 0,
                  initialPageSize: pagination?.pageSize || 10
                }}
              />
            </Box>
          </>
        )}
      </MainCard>
    </>
  );
}

HistoryTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onViewDetail: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired
};
