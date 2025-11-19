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
import MainCard from 'components/MainCard';
import TabPanel from 'components/TabPanel';
import { a11yProps } from 'components/a11yProps';
import {
  IndeterminateCheckbox,
  TablePaginationorder
} from 'components/third-party/react-table';
import { ORDER_STATUS_COLORS } from 'types/order';
import DeliveryAssignmentDialog from '../DeliveryAssignmentDialog';
import OrderFilter from '../OrderFilter';
import OrderTableHead from './OrderTableHead';
import OrderTableRow from './OrderTableRow';

// assets
import { Add, Document, DocumentText, TickCircle, TruckFast } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta(itemRank);
  return itemRank.passed;
};

// ==============================|| ORDER TABLE ||============================== //

export default function OrderTable({
  data,
  pagination,
  loading,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  onCreateOrder,
  onEditOrder,
  onViewOrderDetail,
  filters,
  onFiltersChange,
  onDeliveryAssign
}) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false);

  // Function to calculate STT based on pagination
  const calculateSTT = useCallback((rowIndex) => {
    const currentPage = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 10;
    return (currentPage - 1) * pageSize + rowIndex + 1;
  }, [pagination?.page, pagination?.pageSize]);

  // Columns config cho bảng đơn hàng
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
        meta: { align: 'center' },
        cell: ({ row }) => calculateSTT(row.index)
      },
      {
        header: 'Mã đặt hàng',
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
          const date = new Date(getValue());
          return (
            <Stack spacing={0.5}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {date.toLocaleDateString('vi-VN')}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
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
                {customer?.code || ''} • {customer?.phone || ''}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Ngày giao dự kiến',
        accessorKey: 'expectedDeliveryDate',
        meta: { 
          align: 'center',
          style: { minWidth: '140px' }
        },
        cell: ({ getValue }) => {
          const date = getValue() ? new Date(getValue()) : null;
          if (!date) return <Typography variant="body2" color="textSecondary">Chưa xác định</Typography>;
          
          return (
            <Stack spacing={0.5}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {date.toLocaleDateString('vi-VN')}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Trạng thái',
        accessorKey: 'status',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const status = getValue();
          const color = ORDER_STATUS_COLORS[status] || 'default';
          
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
        header: 'Người nhận đặt',
        accessorKey: 'receiver',
        meta: { 
          align: 'left',
          style: { minWidth: '150px' }
        },
        cell: ({ getValue }) => {
          const receiver = getValue();
          return (
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {receiver?.name || 'N/A'}
            </Typography>
          );
        }
      },
      {
        header: 'Người tạo',
        accessorKey: 'creator',
        meta: { 
          align: 'left',
          style: { minWidth: '150px' }
        },
        cell: ({ getValue }) => {
          const creator = getValue();
          return (
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {creator?.name || 'N/A'}
            </Typography>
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
      },
      {
        header: 'Kênh bán',
        accessorKey: 'salesChannel',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const channel = getValue();
          const isQuickSale = channel === 'Bán Nhanh';
          
          return (
            <Chip
              label={channel}
              color={isQuickSale ? 'primary' : 'secondary'}
              size="small"
              variant={isQuickSale ? 'filled' : 'outlined'}
              sx={{ fontWeight: 500 }}
            />
          );
        }
      },
      {
        header: 'Tổng tiền',
        accessorKey: 'totalAmount',
        meta: { align: 'right' },
        cell: ({ getValue }) => (
          <NumericFormat
            value={getValue()}
            displayType="text"
            thousandSeparator=","
            suffix=" ₫"
            style={{ 
              fontWeight: 600,
              color: theme.palette.primary.main
            }}
          />
        )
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

  const handleRowClick = (order) => {
    onViewOrderDetail(order);
  };

  // Handle delivery assignment
  const handleOpenDeliveryDialog = () => {
    setDeliveryDialogOpen(true);
  };

  const handleCloseDeliveryDialog = () => {
    setDeliveryDialogOpen(false);
  };

  const handleDeliveryAssignConfirm = async (deliveryData) => {
    if (onDeliveryAssign) {
      await onDeliveryAssign(deliveryData);
      setSelectedRows([]);
    }
  };

  const getSelectedOrders = () => {
    return selectedRows.map(index => data[index]);
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    
    // Map tab index to tabType for API
    const tabTypes = ['all', 'temporary', 'processed'];
    const tabType = tabTypes[newValue];
    
    // Update filters with new tabType while preserving ALL other filters
    onFiltersChange({
      ...filters,
      tabType,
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
      tabType: 'all' 
    },
    { 
      label: 'Phiếu tạm', 
      icon: <Document size={20} />, 
      tabType: 'temporary' 
    },
    { 
      label: 'Đã xử lý', 
      icon: <TickCircle size={20} />, 
      tabType: 'processed' 
    }
  ];

  return (
    <>
      {/* Filter Component */}
      <OrderFilter
        filters={filters}
        onFiltersChange={onFiltersChange}
        onRefresh={handleRefresh}
        loading={loading}
        totalItems={pagination?.total || 0}
        displayedItems={data.length}
      />

      <MainCard content={false}>
        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="order tabs"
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
                  <>
                    <Chip 
                      label={`${selectedRows.length} đơn hàng đã chọn`}
                      color="info"
                    />
                    <Button
                      variant="outlined"
                      color="primary"
                      startIcon={<TruckFast />}
                      onClick={handleOpenDeliveryDialog}
                    >
                      Cài đặt giao hàng
                    </Button>
                  </>
                )}
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={onCreateOrder}
                >
                  Tạo đơn hàng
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
                    Không có dữ liệu đơn hàng để hiển thị
                  </Alert>
                </Box>
              ) : (
                <Table stickyHeader>
                  <TableHead>
                    <OrderTableHead 
                      table={table} 
                      selectedRows={selectedRows}
                      onSelectAll={handleSelectAll}
                    />
                  </TableHead>
                  <TableBody>
                    {table.getRowModel().rows.map((row, index) => (
                      <OrderTableRow 
                        key={row.id}
                        row={row}
                        index={index}
                        selected={selectedRows.includes(index)}
                        onSelect={() => handleSelectRow(index)}
                        onClick={() => handleRowClick(row.original)}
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
          </TabPanel>
        ))}
      </MainCard>

      {/* Delivery Assignment Dialog */}
      <DeliveryAssignmentDialog
        open={deliveryDialogOpen}
        onClose={handleCloseDeliveryDialog}
        selectedOrders={getSelectedOrders()}
        onConfirm={handleDeliveryAssignConfirm}
      />
    </>
  );
}

OrderTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onCreateOrder: PropTypes.func,
  onEditOrder: PropTypes.func,
  onViewOrderDetail: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onDeliveryAssign: PropTypes.func
};
