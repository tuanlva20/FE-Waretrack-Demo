import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import Tabs from '@mui/material/Tabs';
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
import { NumericFormat } from 'react-number-format';

// project-imports
import InventoryCheckStatusChip from 'components/InventoryCheckStatusChip';
import MainCard from 'components/MainCard';
import TabPanel from 'components/TabPanel';
import { a11yProps } from 'components/a11yProps';
import { IndeterminateCheckbox, TablePagination } from 'components/third-party/react-table';
import { INVENTORY_CHECK_STATUS } from 'types/inventoryCheck';
import InventoryCheckTableHead from './InventoryCheckTableHead';
import InventoryCheckTableRow from './InventoryCheckTableRow';

// assets
import { Add, DocumentDownload } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta(itemRank);
  return itemRank.passed;
};

// ==============================|| INVENTORY CHECK TABLE ||============================== //

export default function InventoryCheckTable({
  data,
  pagination,
  loading,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  onCreateInventoryCheck,
  onEditInventoryCheck,
  onDeleteInventoryCheck,
  onViewDetail,
  filters,
  onFiltersChange
}) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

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
        id: 'select',
        header: ({ table }) => (
          <IndeterminateCheckbox
            checked={selectedRows.length > 0 && selectedRows.length === data.length}
            indeterminate={selectedRows.length > 0 && selectedRows.length < data.length}
            onChange={handleSelectAll}
          />
        ),
        cell: ({ row }) => (
          <IndeterminateCheckbox
            checked={selectedRows.includes(row.index)}
            onChange={() => handleSelectRow(row.index)}
          />
        ),
        meta: { align: 'center' }
      },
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
        header: 'Mã kiểm kho',
        accessorKey: 'code',
        meta: { 
          align: 'left',
          style: { minWidth: '100px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', fontSize: '0.8125rem' }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Thời gian',
        accessorKey: 'createdAt',
        meta: { 
          align: 'center',
          style: { minWidth: '120px' }
        },
        cell: ({ getValue }) => {
          const date = new Date(getValue());
          return (
            <Tooltip title={date.toLocaleString('vi-VN')} placement="top">
              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                {date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                {' '}
                {date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Ngày cân bằng',
        accessorKey: 'balancedAt',
        meta: { 
          align: 'center',
          style: { minWidth: '120px' }
        },
        cell: ({ getValue }) => {
          const date = getValue() ? new Date(getValue()) : null;
          if (!date) return <Typography variant="caption" color="textSecondary">-</Typography>;
          
          return (
            <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
              {date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: '2-digit' })}
              {' '}
              {date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
            </Typography>
          );
        }
      },
      {
        header: 'Trạng thái',
        accessorKey: 'status',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const status = getValue();
          return <InventoryCheckStatusChip status={status} />;
        }
      },
      {
        header: 'SL thực tế',
        accessorKey: 'totalActualStock',
        meta: { align: 'right', style: { minWidth: '80px' } },
        cell: ({ getValue }) => {
          // Làm tròn đến 3 chữ số thập phân
          const value = Math.round((getValue() || 0) * 1000) / 1000;
          return (
            <NumericFormat
              value={value}
              displayType="text"
              thousandSeparator=","
              decimalScale={3}
              fixedDecimalScale={false}
              style={{ fontWeight: 500, fontSize: '0.8125rem' }}
            />
          );
        }
      },
      {
        header: 'SL lệch',
        accessorKey: 'totalDifferenceStock',
        meta: { align: 'right', style: { minWidth: '90px' } },
        cell: ({ getValue }) => {
          // Làm tròn đến 3 chữ số thập phân
          // const value = Math.round((getValue() || 0) * 1000) / 1000;
          const value = getValue() || 0;
          return (
            <NumericFormat
              value={value}
              displayType="text"
              thousandSeparator=","
              decimalScale={3}
              fixedDecimalScale={false}
              prefix={value > 0 ? '+' : ''}
              style={{ 
                fontWeight: 600, 
                fontSize: '0.8125rem',
                color: value > 0 ? theme.palette.success.main : value < 0 ? theme.palette.error.main : 'inherit'
              }}
            />
          );
        }
      },
      {
        header: 'Tổng chênh lệch',
        accessorKey: 'totalDifferenceValue',
        meta: { align: 'right', style: { minWidth: '110px' } },
        cell: ({ getValue }) => {
          // Làm tròn số nguyên (>=0.5 làm tròn lên)
          const value = Math.round(getValue() || 0);
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
              <NumericFormat
                value={value}
                displayType="text"
                thousandSeparator=","
                decimalScale={0}
                style={{ 
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  color: value > 0 ? theme.palette.success.main : value < 0 ? theme.palette.error.main : 'inherit'
                }}
              />
            </Box>
          );
        }
      },
      {
        header: 'Ghi chú',
        accessorKey: 'notes',
        meta: { 
          align: 'left',
          style: { minWidth: '150px', maxWidth: '200px' }
        },
        cell: ({ getValue }) => {
          const notes = getValue();
          return (
            <Tooltip title={notes || ''} placement="top">
              <Typography 
                variant="body2" 
                sx={{ 
                  fontSize: '0.8125rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {notes || '-'}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Hành động',
        id: 'actions',
        meta: { align: 'center', style: { width: '100px' } },
        cell: () => null // Rendered in TableRow
      }
    ];
  }, [theme, calculateSTT, selectedRows, data]);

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

  // Handle row selection
  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedRows(data.map((_, index) => index));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (index) => {
    setSelectedRows(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    
    // Map tab index to status for API
    const tabStatuses = [null, INVENTORY_CHECK_STATUS.TEMPORARY, INVENTORY_CHECK_STATUS.BALANCED];
    const status = tabStatuses[newValue];
    
    onFiltersChange({
      ...filters,
      status: status || undefined,
      page: 1
    });
  };

  // Handle refresh - reset to first tab
  const handleRefresh = () => {
    setActiveTab(0);
    onRefresh();
  };

  // Tab configuration
  const tabs = [
    { 
      label: 'Tất cả', 
      status: null,
      count: pagination?.total || 0 
    },
    { 
      label: 'Phiếu tạm', 
      status: INVENTORY_CHECK_STATUS.TEMPORARY,
      count: null
    },
    { 
      label: 'Đã cân bằng kho', 
      status: INVENTORY_CHECK_STATUS.BALANCED,
      count: null
    }
  ];

  return (
    <MainCard content={false}>
      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="inventory check tabs"
        >
          {tabs.map((tab, index) => {
            const isActive = activeTab === index;
            const displayCount = isActive ? (pagination?.total || 0) : null;
            
            return (
              <Tab
                key={index}
                label={tab.label}
                icon={
                  displayCount !== null && displayCount > 0 ? (
                    <Chip 
                      label={displayCount} 
                      color={index === 0 ? "primary" : "default"}
                      variant="light" 
                      size="small" 
                    />
                  ) : null
                }
                iconPosition="end"
                {...a11yProps(index)}
              />
            );
          })}
        </Tabs>
      </Box>

      {/* Tab Panels */}
      {tabs.map((tab, index) => (
        <TabPanel key={index} value={activeTab} index={index}>
          {/* Toolbar */}
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
          >
            <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
              {selectedRows.length > 0 && (
                <Chip 
                  label={`${selectedRows.length} phiếu đã chọn`}
                  color="info"
                />
              )}
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<DocumentDownload />}
              >
                Xuất file
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={onCreateInventoryCheck}
              >
                Kiểm kho
              </Button>
            </Stack>
          </Stack>

          {/* Table */}
          <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                <CircularProgress />
              </Box>
            ) : data.length === 0 ? (
              <Box sx={{ p: 4 }}>
                <Alert severity="info">
                  Không có dữ liệu phiếu kiểm kho để hiển thị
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
                  <InventoryCheckTableHead table={table} />
                </TableHead>
                <TableBody>
                  {table.getRowModel().rows.map((row, index) => (
                    <InventoryCheckTableRow 
                      key={row.id}
                      row={row}
                      index={index}
                      selected={selectedRows.includes(index)}
                      onSelect={() => handleSelectRow(index)}
                      onClick={() => onViewDetail && onViewDetail(row.original)}
                      onEdit={onEditInventoryCheck}
                      onDelete={onDeleteInventoryCheck}
                      onView={onViewDetail}
                    />
                  ))}
                </TableBody>
              </Table>
            )}
          </TableContainer>

          {/* Pagination */}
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
        </TabPanel>
      ))}
    </MainCard>
  );
}

InventoryCheckTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onCreateInventoryCheck: PropTypes.func,
  onEditInventoryCheck: PropTypes.func,
  onDeleteInventoryCheck: PropTypes.func,
  onViewDetail: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired
};
