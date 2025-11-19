import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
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

// project-imports
import MainCard from 'components/MainCard';
import { HeaderSort, TablePagination } from 'components/third-party/react-table';
import DeliveryFilter from './DeliveryFilter';
import DeliveryPrintDialog from './DeliveryPrintDialog';

// assets
import { DocumentDownload, Eye, Printer, TruckFast } from 'iconsax-reactjs';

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

  // Calculate STT based on pagination
  const calculateSTT = (rowIndex) => {
    const currentPage = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 10;
    return (currentPage - 1) * pageSize + rowIndex + 1;
  };

  // Status colors
  const getStatusColor = (status) => {
    const statusColors = {
      'Đang giao': 'warning',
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
                {employee?.fullName || 'N/A'}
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
            label={getValue()}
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
            label={getValue()}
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
                {table.getRowModel().rows.map((row) => (
                  <TableRow 
                    key={row.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell 
                        key={cell.id} 
                        {...cell.column.columnDef.meta}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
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
