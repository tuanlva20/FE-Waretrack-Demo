import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { NumericFormat } from 'react-number-format';

// project-imports
import { getDeliveryDetail } from 'api/delivery';
import { getOrderDetail } from 'api/order';
import MainCard from 'components/MainCard';
import OrderStatusChip from 'components/OrderStatusChip';
import { HeaderSort, TablePagination } from 'components/third-party/react-table';
import OrderDetailDialog from 'sections/transaction/order/OrderDetailDialog';
import DeliveryFilter from './DeliveryFilter';
import DeliveryPrintDialog from './DeliveryPrintDialog';

// assets
import { ArrowDown2, ArrowUp2, DocumentDownload, Eye, Printer, TruckFast } from 'iconsax-reactjs';

// ==============================|| DELIVERY TABLE ||============================== //

export default function DeliveryTable({
  data,
  pagination,
  loading,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  filters,
  onFiltersChange
}) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'deliveryDate', desc: true }]);
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});
  const [deliveryOrders, setDeliveryOrders] = useState({});
  const [loadingOrders, setLoadingOrders] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailOpen, setOrderDetailOpen] = useState(false);

  // Calculate STT based on pagination
  const calculateSTT = (rowIndex) => {
    const currentPage = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 10;
    return (currentPage - 1) * pageSize + rowIndex + 1;
  };

  // Status colors
  const getStatusColor = (status) => {
    const statusColors = {
      'Đang giao': 'secondary',
      'Hoàn thành': 'success',
      'Đã hủy': 'error'
    };
    return statusColors[status] || 'default';
  };

  // Columns config
  const columns = useMemo(() => {
    return [
      {
        header: 'STT',
        accessorKey: 'id',
        meta: { align: 'center' },
        cell: ({ row }) => calculateSTT(row.index)
      },
      {
        header: 'Mã đơn giao',
        accessorKey: 'code',
        meta: { 
          align: 'left',
          style: { minWidth: '150px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Ngày giao hàng',
        accessorKey: 'deliveryDate',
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
        header: 'Nhân viên giao hàng',
        accessorKey: 'employee',
        meta: { 
          align: 'left',
          style: { minWidth: '200px' }
        },
        cell: ({ getValue }) => {
          const employee = getValue();
          return (
            <Stack spacing={0.5}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {employee?.name || ''}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {employee?.code || ''} • {employee?.phone || ''}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Số lượng đơn giao',
        accessorKey: 'totalOrders',
        meta: { align: 'center' },
        cell: ({ getValue }) => (
          <Chip
            label={getValue()}
            color="primary"
            size="small"
            sx={{ fontWeight: 600, minWidth: 50 }}
          />
        )
      },
      {
        header: 'Đơn thành công',
        accessorKey: 'successOrders',
        meta: { align: 'center' },
        cell: ({ getValue }) => (
          <Chip
            label={getValue() || 0}
            color="success"
            size="small"
            sx={{ fontWeight: 600, minWidth: 50 }}
          />
        )
      },
      {
        header: 'Đơn thất bại',
        accessorKey: 'failedOrders',
        meta: { align: 'center' },
        cell: ({ getValue }) => (
          <Chip
            label={getValue() || 0}
            color="error"
            size="small"
            sx={{ fontWeight: 600, minWidth: 50 }}
          />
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
        header: 'Hành động',
        meta: { 
          align: 'center',
          style: { minWidth: '150px' }
        },
        cell: ({ row }) => (
          <Stack direction="row" spacing={0} justifyContent="center">
            <Tooltip title="Xem chi tiết">
              <IconButton 
                color="primary" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  // Handle view detail - could open a detail dialog
                  console.log('View detail:', row.original.id);
                }}
              >
                <Eye size={18} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xuất đơn tổng">
              <IconButton 
                color="secondary" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  // Handle export summary - download as Excel/PDF
                  console.log('Export summary:', row.original.id);
                }}
              >
                <DocumentDownload size={18} />
              </IconButton>
            </Tooltip>
            <Tooltip title="In đơn giao hàng">
              <IconButton 
                color="success" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrintClick(row.original.id);
                }}
              >
                <Printer size={18} />
              </IconButton>
            </Tooltip>
          </Stack>
        )
      }
    ];
  }, [theme, calculateSTT]);

  // Handle print button click
  const handlePrintClick = (deliveryId) => {
    setSelectedDeliveryId(deliveryId);
    setPrintDialogOpen(true);
  };

  const handleClosePrintDialog = () => {
    setPrintDialogOpen(false);
    setSelectedDeliveryId(null);
  };

  // Handle row expand/collapse
  const handleRowToggle = async (deliveryId) => {
    const isExpanded = expandedRows[deliveryId];
    
    setExpandedRows(prev => ({
      ...prev,
      [deliveryId]: !isExpanded
    }));

    // Fetch orders if not already loaded and expanding
    if (!isExpanded && !deliveryOrders[deliveryId]) {
      setLoadingOrders(prev => ({ ...prev, [deliveryId]: true }));
      try {
        const deliveryDetail = await getDeliveryDetail(deliveryId);
        // Map deliveryOrders to extract order objects
        const orders = (deliveryDetail.deliveryOrders || []).map(deliveryOrder => deliveryOrder.order);
        setDeliveryOrders(prev => ({
          ...prev,
          [deliveryId]: orders
        }));
      } catch (error) {
        console.error('Error fetching delivery orders:', error);
        setDeliveryOrders(prev => ({
          ...prev,
          [deliveryId]: []
        }));
      } finally {
        setLoadingOrders(prev => ({ ...prev, [deliveryId]: false }));
      }
    }
  };

  // Handle order click
  const handleOrderClick = async (orderId) => {
    try {
      const orderDetail = await getOrderDetail(orderId);
      setSelectedOrder(orderDetail);
      setOrderDetailOpen(true);
    } catch (error) {
      console.error('Error fetching order detail:', error);
    }
  };

  const handleCloseOrderDetail = () => {
    setOrderDetailOpen(false);
    setSelectedOrder(null);
  };

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting
    },
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: pagination?.totalPages || 0
  });

  return (
    <>
      {/* Filter Component */}
      <DeliveryFilter
        filters={filters}
        onFiltersChange={onFiltersChange}
        onRefresh={onRefresh}
        loading={loading}
        totalItems={pagination?.total || 0}
        displayedItems={data.length}
      />

      <MainCard content={false}>
        {/* Toolbar */}
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', p: 3 }}
        >
          <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TruckFast size={24} variant="Bold" />
            Quản lý giao hàng
          </Typography>

          <Stack direction="row" spacing={1}>
            <Typography variant="body2" color="textSecondary">
              Tổng: <strong>{pagination?.total || 0}</strong> đơn giao
            </Typography>
          </Stack>
        </Stack>

        <Divider />

        {/* Table */}
        <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
              <CircularProgress />
            </Box>
          ) : data.length === 0 ? (
            <Box sx={{ p: 4 }}>
              <Alert severity="info">
                Không có dữ liệu giao hàng để hiển thị
              </Alert>
            </Box>
          ) : (
            <Table stickyHeader>
              <TableHead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableCell 
                        key={header.id} 
                        {...header.column.columnDef.meta}
                      >
                        {header.isPlaceholder ? null : (
                          <Stack direction="row" spacing={1} alignItems="center">
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {header.column.getCanSort() && (
                              <HeaderSort column={header.column} sort />
                            )}
                          </Stack>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody>
                {table.getRowModel().rows.map((row) => {
                  const deliveryId = row.original.id;
                  const isExpanded = expandedRows[deliveryId];
                  const orders = deliveryOrders[deliveryId] || [];
                  const isLoadingOrders = loadingOrders[deliveryId];

                  return (
                    <>
                      <TableRow 
                        key={row.id}
                        hover
                        sx={{ 
                          cursor: 'pointer',
                          bgcolor: isExpanded ? 'action.hover' : 'inherit'
                        }}
                        onClick={() => handleRowToggle(deliveryId)}
                      >
                        <TableCell align="center">
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <IconButton size="small">
                              {isExpanded ? <ArrowUp2 size={16} /> : <ArrowDown2 size={16} />}
                            </IconButton>
                            <Typography variant="body2">{calculateSTT(row.index)}</Typography>
                          </Stack>
                        </TableCell>
                        {row.getVisibleCells().slice(1).map((cell) => (
                          <TableCell 
                            key={cell.id} 
                            {...cell.column.columnDef.meta}
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>

                      {/* Expandable Row */}
                      <TableRow>
                        <TableCell colSpan={9} sx={{ p: 0, border: 0 }}>
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box sx={{ p: 3, bgcolor: 'grey.50' }}>
                              <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                                Danh sách đơn hàng ({orders.length})
                              </Typography>
                              
                              {isLoadingOrders ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                                  <CircularProgress size={30} />
                                </Box>
                              ) : orders.length === 0 ? (
                                <Alert severity="info">Không có đơn hàng nào</Alert>
                              ) : (
                                <Table size="small" sx={{ bgcolor: 'background.paper' }}>
                                  <TableHead>
                                    <TableRow>
                                      <TableCell>STT</TableCell>
                                      <TableCell>Mã đơn hàng</TableCell>
                                      <TableCell>Khách hàng</TableCell>
                                      <TableCell align="center">Trạng thái</TableCell>
                                      <TableCell align="right">Tổng tiền</TableCell>
                                      <TableCell align="center">Hành động</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {orders.map((order, index) => (
                                      <TableRow 
                                        key={order.id}
                                        hover
                                        sx={{ cursor: 'pointer' }}
                                        onClick={() => handleOrderClick(order.id)}
                                      >
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>
                                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                            {order.code}
                                          </Typography>
                                        </TableCell>
                                        <TableCell>
                                          <Stack spacing={0.5}>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                              {order.customer?.name || ''}
                                            </Typography>
                                            <Typography variant="caption" color="textSecondary">
                                              {order.customer?.phone || ''}
                                            </Typography>
                                          </Stack>
                                        </TableCell>
                                        <TableCell align="center">
                                          <OrderStatusChip status={order.status} />
                                        </TableCell>
                                        <TableCell align="right">
                                          <NumericFormat
                                            value={order.totalAmount || 0}
                                            displayType="text"
                                            thousandSeparator=","
                                            suffix=" ₫"
                                            style={{ fontWeight: 600 }}
                                          />
                                        </TableCell>
                                        <TableCell align="center">
                                          <Tooltip title="Xem chi tiết">
                                            <IconButton 
                                              size="small" 
                                              color="primary"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleOrderClick(order.id);
                                              }}
                                            >
                                              <Eye size={18} />
                                            </IconButton>
                                          </Tooltip>
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              )}
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        {/* Pagination */}
        {!loading && data.length > 0 && (
          <>
            <Divider />
            <Box sx={{ p: 2 }}>
              <TablePagination
                {...{
                  setPageSize: onPageSizeChange || (() => {}),
                  setPageIndex: onPageChange || (() => {}),
                  getState: () => ({
                    pagination: {
                      pageIndex: (pagination?.page || 1) - 1,
                      pageSize: pagination?.pageSize || 10
                    }
                  }),
                  getPageCount: () => pagination?.totalPages || 0,
                  initialPageSize: pagination?.pageSize || 10
                }}
              />
            </Box>
          </>
        )}
      </MainCard>

      {/* Print Dialog */}
      <DeliveryPrintDialog
        open={printDialogOpen}
        onClose={handleClosePrintDialog}
        deliveryId={selectedDeliveryId}
      />

      {/* Order Detail Dialog */}
      <OrderDetailDialog
        open={orderDetailOpen}
        onClose={handleCloseOrderDetail}
        order={selectedOrder}
        onRefresh={onRefresh}
      />
    </>
  );
}

DeliveryTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired
};
