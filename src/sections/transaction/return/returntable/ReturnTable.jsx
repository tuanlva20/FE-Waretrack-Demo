import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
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
import MainCard from 'components/MainCard';
import TabPanel from 'components/TabPanel';
import { a11yProps } from 'components/a11yProps';
import { TablePagination } from 'components/third-party/react-table';
import ReturnTableEmptyState from './ReturnTableEmptyState';

// assets
import { Add, DocumentText, TickCircle } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta(itemRank);
  return itemRank.passed;
};


// ==============================|| RETURN TABLE ||============================== //

export default function ReturnTable({
  data = [],
  pagination,
  filters,
  onFiltersChange,
  isLoading = false,
  onRefresh,
  onCreateReturn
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

  // Format date
  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN');
  };

  // Format time
  const formatTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
      case 'Hoàn thành':
        return 'success';
      case 'pending':
      case 'Chờ xử lý':
        return 'warning';
      case 'cancelled':
      case 'Đã hủy':
        return 'error';
      default:
        return 'default';
    }
  };

  // Columns config cho bảng trả hàng
  const columns = useMemo(() => {
    return [
      { 
        header: 'STT', 
        accessorKey: 'id', 
        meta: { align: 'center' },
        cell: ({ row }) => calculateSTT(row.index)
      },
      {
        header: 'Mã trả hàng',
        accessorKey: 'code',
        meta: { 
          align: 'left',
          style: { minWidth: '120px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Thời gian',
        accessorKey: 'createdAt',
        meta: { 
          align: 'center',
          style: { minWidth: '140px' }
        },
        cell: ({ getValue }) => {
          const date = getValue();
          return (
            <Stack spacing={0.5}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {formatDate(date)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {formatTime(date)}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Khách hàng',
        accessorKey: 'customer',
        meta: { 
          align: 'left',
          style: { minWidth: '200px' }
        },
        cell: ({ getValue }) => {
          const customer = getValue();
          return (
            <Stack spacing={0.5}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {customer?.name || 'N/A'}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {customer?.phone || ''}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Cần trả khách',
        accessorKey: 'totalAmount',
        meta: { align: 'right' },
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.error.main }}>
            <NumericFormat
              value={getValue() || 0}
              displayType="text"
              thousandSeparator=","
              decimalScale={0}
            />
          </Typography>
        )
      },
      {
        header: 'Đã trả khách',
        accessorKey: 'paidAmount',
        meta: { align: 'right' },
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            <NumericFormat
              value={getValue() || 0}
              displayType="text"
              thousandSeparator=","
              decimalScale={0}
            />
          </Typography>
        )
      },
      {
        header: 'Trạng thái',
        accessorKey: 'status',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const status = getValue();
          const color = getStatusColor(status);
          
          return (
            <Chip
              label={status}
              color={color}
              size="small"
              sx={{ fontWeight: 500 }}
            />
          );
        }
      },
      {
        header: 'Ghi chú',
        accessorKey: 'notes',
        meta: { 
          align: 'left',
          style: { minWidth: '200px' }
        },
        cell: ({ getValue }) => {
          const notes = getValue();
          return (
            <Tooltip title={notes || ''} placement="top">
              <Typography 
                variant="body2" 
                sx={{ 
                  maxWidth: '200px',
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
    const statuses = ['all', 'completed'];
    const status = statuses[newValue];
    
    // Update filters with new status while preserving ALL other filters
    onFiltersChange({
      ...filters,
      status: status !== 'all' ? status : 'all',
      page: 1 // Reset to first page when changing tab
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
      icon: <DocumentText size={20} />, 
      status: 'all' 
    },
    { 
      label: 'Đã duyệt', 
      icon: <TickCircle size={20} />, 
      status: 'completed' 
    }
  ];

  return (
    <>
      <MainCard content={false}>
        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="return tabs"
          >
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
                {...a11yProps(index)}
              />
            ))}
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
                    label={`${selectedRows.length} phiếu trả đã chọn`}
                    color="info"
                  />
                )}
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={onCreateReturn}
                >
                  Trả hàng
                </Button>
              </Stack>
            </Stack>

            {/* Table */}
            <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                  <CircularProgress />
                </Box>
              ) : data.length === 0 ? (
                <Box sx={{ p: 4 }}>
                  <ReturnTableEmptyState onCreateReturn={onCreateReturn} />
                </Box>
              ) : (
                <Table stickyHeader>
                  <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableCell
                            key={header.id}
                            align={header.column.columnDef.meta?.align || 'left'}
                            sx={{
                              fontWeight: 600,
                              backgroundColor: theme.palette.primary.lighter,
                              ...header.column.columnDef.meta?.style
                            }}
                          >
                            {header.isPlaceholder ? null : (
                              <Box>{header.column.columnDef.header}</Box>
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableHead>
                  <TableBody>
                    {table.getRowModel().rows.map((row) => (
                      <TableRow 
                        key={row.id}
                        hover
                        selected={selectedRows.includes(row.index)}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            align={cell.column.columnDef.meta?.align || 'left'}
                          >
                            {cell.column.columnDef.cell ? cell.column.columnDef.cell(cell) : null}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TableContainer>

            {/* Pagination - only show when not loading and has data */}
            {!isLoading && data.length > 0 && (
              <>
                <Divider sx={{ mt: 2 }} />
                <Box sx={{ p: 2 }}>
                  <TablePagination
                    {...{
                      setPageSize: (pageSize) => onFiltersChange({ ...filters, pageSize }),
                      setPageIndex: (pageIndex) => onFiltersChange({ ...filters, page: pageIndex + 1 }),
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
    </>
  );
}

ReturnTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onCreateReturn: PropTypes.func
};
