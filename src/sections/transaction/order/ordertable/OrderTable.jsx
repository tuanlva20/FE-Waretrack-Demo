import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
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
import { openSnackbar } from 'api/snackbar';
import MainCard from 'components/MainCard';
import OrderStatusChip from 'components/OrderStatusChip';
import TabPanel from 'components/TabPanel';
import { a11yProps } from 'components/a11yProps';
import {
  IndeterminateCheckbox,
  TablePagination
} from 'components/third-party/react-table';
import { ORDER_STATUS, SALES_CHANNEL } from 'types/order';
import DeliveryAssignmentDialog from '../DeliveryAssignmentDialog';
import OrderFilter from '../OrderFilter';
import OrderTableHead from './OrderTableHead';
import OrderTableRow from './OrderTableRow';

// assets
import { Add, ArrowDown2, DocumentText, Edit, TruckFast } from 'iconsax-reactjs';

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
  onProcessOrder,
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
  const [expandedRow, setExpandedRow] = useState(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);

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
        meta: { align: 'center', style: { width: '50px' } },
        cell: ({ row }) => (
          <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
            {calculateSTT(row.index)}
          </Typography>
        )
      },
      {
        header: 'Mã đặt hàng',
        accessorKey: 'code',
        meta: { 
          align: 'left',
          style: { minWidth: '85px', maxWidth: '100px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Thời gian',
        accessorKey: 'createdAt',
        meta: { 
          align: 'center',
          style: { minWidth: '85px', maxWidth: '95px' }
        },
        cell: ({ getValue }) => {
          const date = new Date(getValue());
          return (
            <Tooltip title={date.toLocaleString('vi-VN')} placement="top">
              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                {date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: '2-digit' })}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Khách hàng',
        accessorKey: 'customer',
        meta: { 
          align: 'left',
          style: { minWidth: '110px', maxWidth: '140px' }
        },
        cell: ({ getValue }) => {
          const customer = getValue();
          return (
            <Tooltip title={`${customer?.name || 'N/A'}${customer?.phone ? ' - ' + customer.phone : ''}`} placement="top">
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {customer?.name || 'N/A'}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Ngày giao dự kiến',
        accessorKey: 'expectedDeliveryDate',
        meta: { 
          align: 'center',
          style: { minWidth: '85px', maxWidth: '95px' }
        },
        cell: ({ getValue }) => {
          const date = getValue() ? new Date(getValue()) : null;
          if (!date) return <Typography variant="caption" color="textSecondary">-</Typography>;
          
          return (
            <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
              {date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: '2-digit' })}
            </Typography>
          );
        }
      },
      {
        header: 'Trạng thái',
        accessorKey: 'status',
        meta: { align: 'center'},
        cell: ({ getValue }) => {
          const status = getValue();
          return <OrderStatusChip status={status} />;
        }
      },
      {
        header: 'Người nhận',
        accessorKey: 'receiver',
        meta: { 
          align: 'left',
          style: { minWidth: '95px', maxWidth: '120px' }
        },
        cell: ({ getValue }) => {
          const receiver = getValue();
          return (
            <Tooltip title={receiver?.name || 'N/A'} placement="top">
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
                {receiver?.name || 'N/A'}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Người tạo',
        accessorKey: 'creator',
        meta: { 
          align: 'left',
          style: { minWidth: '110px', maxWidth: '140px' }
        },
        cell: ({ getValue }) => {
          const creator = getValue();
          return (
            <Tooltip title={creator?.name || 'N/A'} placement="top">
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
                {creator?.name || 'N/A'}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Ghi chú',
        accessorKey: 'notes',
        meta: { 
          align: 'left',
          style: { minWidth: '100px', maxWidth: '150px' }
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
        header: 'Kênh bán',
        accessorKey: 'salesChannel',
        meta: { align: 'center', style: { minWidth: '85px', maxWidth: '145px' } },
        cell: ({ getValue }) => {
          const channel = getValue();
          const isQuickSale = channel === 'Bán Nhanh';
          
          return (
            <Chip
              label={channel}
              color={isQuickSale ? 'primary' : 'secondary'}
              size="small"
              variant="outlined"
            />
          );
        }
      },
      {
        header: 'Hóa đơn',
        accessorKey: 'hasInvoice',
        meta: { align: 'center', style: { minWidth: '90px' } },
        cell: ({ getValue, row }) => {
          const hasInvoice = getValue();
          const invoiceNumber = row.original.invoiceNumber;
          
          if (hasInvoice && invoiceNumber) {
            return (
              <Tooltip title={`Số HĐ: ${invoiceNumber}`} placement="top">
                <Chip 
                  label="Đã xuất HĐ" 
                  color="success" 
                  size="small" 
                  variant="light"
                  sx={{ fontSize: '0.75rem' }}
                />
              </Tooltip>
            );
          }
          
          return (
            <Chip 
              label="Chưa xuất" 
              color="default" 
              size="small" 
              variant="outlined"
              sx={{ fontSize: '0.75rem' }}
            />
          );
        }
      },
      {
        header: 'Tổng tiền',
        accessorKey: 'totalAmount',
        meta: { align: 'right', style: { minWidth: '100px' } },
        cell: ({ getValue }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
            <NumericFormat
              value={getValue()}
              displayType="text"
              thousandSeparator=","
              style={{ 
                fontWeight: 600,
                fontSize: '0.8125rem',
                color: theme.palette.primary.main
              }}
            />
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem', color: theme.palette.primary.main }}>
              ₫
            </Typography>
          </Box>
        )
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

  const handleRowClick = (orderId) => {
    setExpandedRow(expandedRow === orderId ? null : orderId);
  };

  // Handle delivery assignment
  const handleOpenDeliveryDialog = () => {
    const selectedOrders = selectedRows.map(index => data[index]);
    
    // Kiểm tra xem các đơn hàng đã chọn có phải là "Bán Giao Hàng" không
    const nonDeliveryOrders = selectedOrders.filter(order => order.salesChannel !== SALES_CHANNEL.DELIVERY_SALE);
    
    if (nonDeliveryOrders.length > 0) {
      openSnackbar({
        open: true,
        message: `Không thể cài đặt giao hàng cho ${nonDeliveryOrders.length} đơn hàng "Bán Nhanh". Vui lòng chỉ chọn các đơn hàng "Bán Giao Hàng".`,
        variant: 'alert',
        alert: { color: 'error' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
      return;
    }
    
    // Kiểm tra xem các đơn hàng đã chọn có phải là "Phiếu tạm" không
    const nonTemporaryOrders = selectedOrders.filter(order => order.status !== ORDER_STATUS.TEMPORARY);
    
    if (nonTemporaryOrders.length > 0) {
      const statusList = [...new Set(nonTemporaryOrders.map(order => order.status))].join(', ');
      openSnackbar({
        open: true,
        message: `Chỉ có thể cài đặt giao hàng cho đơn hàng "Phiếu tạm". Có ${nonTemporaryOrders.length} đơn hàng đang ở trạng thái: ${statusList}`,
        variant: 'alert',
        alert: { color: 'error' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
      return;
    }
    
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

  // Handle action menu
  const handleOpenActionMenu = (event) => {
    setActionMenuAnchor(event.currentTarget);
  };

  const handleCloseActionMenu = () => {
    setActionMenuAnchor(null);
  };

  const handleBulkUpdate = () => {
    // TODO: Implement bulk update dialog
    openSnackbar({
      open: true,
      message: 'Tính năng cập nhật hàng loạt đang được phát triển',
      variant: 'alert',
      alert: { color: 'info' },
      anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
    });
    setActionMenuAnchor(null);
  };

  const handleBulkCreateInvoice = () => {
    const selectedOrders = getSelectedOrders();
    
    // Check if selected orders are completed
    const nonCompletedOrders = selectedOrders.filter(order => order.status !== ORDER_STATUS.COMPLETED);
    
    if (nonCompletedOrders.length > 0) {
      openSnackbar({
        open: true,
        message: `Chỉ có thể xuất hóa đơn cho đơn hàng đã hoàn thành. Có ${nonCompletedOrders.length} đơn hàng chưa hoàn thành.`,
        variant: 'alert',
        alert: { color: 'error' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
      return;
    }
    
    // Check if any order already has invoice
    const ordersWithInvoice = selectedOrders.filter(order => order.hasInvoice);
    
    if (ordersWithInvoice.length > 0) {
      openSnackbar({
        open: true,
        message: `Có ${ordersWithInvoice.length} đơn hàng đã được xuất hóa đơn. Vui lòng bỏ chọn các đơn hàng này.`,
        variant: 'alert',
        alert: { color: 'warning' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
      return;
    }
    
    // Redirect to invoice page with selected order IDs
    const orderIds = selectedOrders.map(order => order.id).join(',');
    window.location.href = `/transaction/invoice?orders=${orderIds}`;
    setActionMenuAnchor(null);
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    
    // Map tab index to status for API
    const tabStatuses = [null, ORDER_STATUS.TEMPORARY, ORDER_STATUS.DELIVERING, ORDER_STATUS.DEBT];
    const status = tabStatuses[newValue];
    
    // Update filters with new status while preserving ALL other filters
    // Remove tabType and use status instead
    const newFilters = { ...filters };
    delete newFilters.tabType;
    
    onFiltersChange({
      ...newFilters,
      status: status || undefined, // undefined for "all" tab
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
      status: null,
      count: pagination?.total || 0 
    },
    { 
      label: 'Phiếu tạm', 
      status: ORDER_STATUS.TEMPORARY,
      count: null // Will be shown when active
    },
    { 
      label: 'Đang giao hàng', 
      status: ORDER_STATUS.DELIVERING,
      count: null // Will be shown when active
    },
    { 
      label: 'Còn công nợ', 
      status: ORDER_STATUS.DEBT,
      count: null // Will be shown when active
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
                  <>
                    <Chip 
                      label={`${selectedRows.length} đơn hàng đã chọn`}
                      color="info"
                    />
                    <Button
                      variant="outlined"
                      color="primary"
                      endIcon={<ArrowDown2 />}
                      onClick={handleOpenActionMenu}
                      size="small"
                    >
                      Hành động
                    </Button>
                    <Menu
                      anchorEl={actionMenuAnchor}
                      open={Boolean(actionMenuAnchor)}
                      onClose={handleCloseActionMenu}
                    >
                      <MenuItem onClick={handleBulkUpdate}>
                        <Edit size={18} style={{ marginRight: 8 }} />
                        Cập nhật hàng loạt
                      </MenuItem>
                      <MenuItem onClick={handleBulkCreateInvoice}>
                        <DocumentText size={18} style={{ marginRight: 8 }} />
                        Xuất hóa đơn hàng loạt
                      </MenuItem>
                      <MenuItem onClick={handleOpenDeliveryDialog}>
                        <TruckFast size={18} style={{ marginRight: 8 }} />
                        Giao hàng
                      </MenuItem>
                    </Menu>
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
                <Table 
                  stickyHeader
                  size="small"
                  sx={{
                    borderCollapse: 'collapse',
                    '& .MuiTableCell-root': {
                      // px: 1,
                      // py: 0.75,
                      fontSize: '0.8125rem'
                    },
                    '& .MuiTableCell-head': {
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      // px: 1,
                      // py: 1
                    }
                  }}
                >
                  <TableHead>
                    <OrderTableHead table={table} />
                  </TableHead>
                  <TableBody>
                    {table.getRowModel().rows.map((row, index) => (
                      <OrderTableRow 
                        key={row.id}
                        row={row}
                        index={index}
                        selected={selectedRows.includes(index)}
                        onSelect={() => handleSelectRow(index)}
                        onClick={() => handleRowClick(row.original.id)}
                        expanded={expandedRow === row.original.id}
                        order={row.original}
                        onRefresh={onRefresh}
                        onProcessOrder={onProcessOrder}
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
