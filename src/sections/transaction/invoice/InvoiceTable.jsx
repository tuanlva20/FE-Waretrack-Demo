import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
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
import { NumericFormat } from 'react-number-format';

// project-imports
import { openSnackbar } from 'api/snackbar';
import InvoiceStatusChip from 'components/InvoiceStatusChip';
import MainCard from 'components/MainCard';
import { IndeterminateCheckbox, TablePagination } from 'components/third-party/react-table';
import { INVOICE_STATUS } from 'types/invoice';
import InvoiceFilter from './InvoiceFilter';
import InvoiceIssueDialog from './InvoiceIssueDialog';
import InvoiceTableHead from './InvoiceTableHead';
import InvoiceTableRow from './InvoiceTableRow';

// assets
import { Add, ArrowDown2, DocumentText, Eye, Printer, Send2, TickCircle } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta(itemRank);
  return itemRank.passed;
};

// ==============================|| INVOICE TABLE ||============================== //

export default function InvoiceTable({
  data,
  pagination,
  loading,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  onIssueInvoices,
  onSendToCustomer,
  onSendToTaxAuthority,
  onCreateInvoice,
  onViewInvoice,
  onPrintInvoice,
  filters,
  onFiltersChange
}) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);

  // Function to calculate STT based on pagination
  const calculateSTT = useCallback(
    (rowIndex) => {
      const currentPage = pagination?.page || 1;
      const pageSize = pagination?.pageSize || 10;
      return (currentPage - 1) * pageSize + rowIndex + 1;
    },
    [pagination?.page, pagination?.pageSize]
  );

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
          <IndeterminateCheckbox checked={selectedRows.includes(row.index)} onChange={() => handleSelectRow(row.index)} />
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
        header: 'Ngày hóa đơn',
        accessorKey: 'invoiceDate',
        meta: { align: 'center', style: { minWidth: '85px', maxWidth: '95px' } },
        cell: ({ getValue }) => {
          const date = new Date(getValue());
          return (
            <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
              {date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
            </Typography>
          );
        }
      },
      {
        header: 'Số hóa đơn',
        accessorKey: 'invoiceNumber',
        meta: { align: 'left', style: { minWidth: '100px' } },
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
            {getValue() || '-'}
          </Typography>
        )
      },
      {
        header: 'Khách hàng',
        accessorKey: 'customer',
        meta: { align: 'left', style: { minWidth: '120px', maxWidth: '160px' } },
        cell: ({ getValue }) => {
          const customer = getValue();
          return (
            <Tooltip title={customer?.name || 'N/A'} placement="top">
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
        header: 'Mã đơn hàng',
        accessorKey: 'orderCode',
        meta: { align: 'left', style: { minWidth: '100px' } },
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
            {getValue() || '-'}
          </Typography>
        )
      },
      {
        header: 'Trạng thái hóa đơn',
        accessorKey: 'status',
        meta: { align: 'center', style: { minWidth: '110px' } },
        cell: ({ getValue }) => {
          const status = getValue();
          return <InvoiceStatusChip status={status} />;
        }
      },
      {
        header: 'Đã cấp mã',
        accessorKey: 'isSentToTax',
        meta: { align: 'center', style: { minWidth: '90px' } },
        cell: ({ getValue, row }) => {
          const isSentToTax = getValue();
          const taxCode = row.original.taxCode;
          
          if (isSentToTax && taxCode) {
            return (
              <Stack direction="column" alignItems="center" spacing={0.5}>
                <Chip label="Đã cấp mã" color="success" size="small" variant="light" />
                <Typography variant="caption" color="textSecondary">
                  {taxCode}
                </Typography>
              </Stack>
            );
          }
          
          return <Typography variant="caption" color="textSecondary">-</Typography>;
        }
      },
      {
        header: 'Thành tiền',
        accessorKey: 'finalAmount',
        meta: { align: 'right', style: { minWidth: '110px' } },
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
      },
      {
        header: 'Tiền thuế GTGT',
        accessorKey: 'taxAmount',
        meta: { align: 'right', style: { minWidth: '100px' } },
        cell: ({ getValue }) => (
          <NumericFormat
            value={getValue()}
            displayType="text"
            thousandSeparator=","
            suffix=" ₫"
            style={{
              fontSize: '0.8125rem'
            }}
          />
        )
      },
      {
        header: 'Hành động',
        accessorKey: 'actions',
        meta: { align: 'center', style: { minWidth: '100px' } },
        cell: ({ row }) => (
          <Stack direction="row" spacing={0} justifyContent="center">
            <Tooltip title="Xem chi tiết">
              <IconButton 
                color="primary" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleViewInvoice(row.original);
                }}
              >
                <Eye size={18} />
              </IconButton>
            </Tooltip>
            <Tooltip title="In hóa đơn">
              <IconButton 
                color="success" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrintInvoice(row.original);
                }}
              >
                <Printer size={18} />
              </IconButton>
            </Tooltip>
          </Stack>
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
    setSelectedRows((prev) => {
      if (prev.includes(index)) {
        return prev.filter((i) => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const getSelectedInvoices = () => {
    return selectedRows.map((index) => data[index]);
  };

  // Handle actions
  const handleOpenIssueDialog = () => {
    const selectedInvoices = getSelectedInvoices();
    const nonDraftInvoices = selectedInvoices.filter((inv) => inv.status !== INVOICE_STATUS.DRAFT);

    if (nonDraftInvoices.length > 0) {
      openSnackbar({
        open: true,
        message: `Chỉ có thể phát hành hóa đơn nháp. Có ${nonDraftInvoices.length} hóa đơn đã được phát hành.`,
        variant: 'alert',
        alert: { color: 'error' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
      return;
    }

    setIssueDialogOpen(true);
    setActionMenuAnchor(null);
  };

  const handleCloseIssueDialog = () => {
    setIssueDialogOpen(false);
  };

  const handleIssueConfirm = async (data) => {
    if (onIssueInvoices) {
      await onIssueInvoices(data);
      setSelectedRows([]);
      setIssueDialogOpen(false);
    }
  };

  const handleSendToCustomer = () => {
    const selectedInvoices = getSelectedInvoices();
    const invoiceIds = selectedInvoices.map((inv) => inv.id);
    
    if (onSendToCustomer) {
      onSendToCustomer({ invoiceIds });
      setSelectedRows([]);
    }
    setActionMenuAnchor(null);
  };

  const handleSendToTaxAuthority = () => {
    const selectedInvoices = getSelectedInvoices();
    const invoiceIds = selectedInvoices.map((inv) => inv.id);
    
    if (onSendToTaxAuthority) {
      onSendToTaxAuthority({ invoiceIds });
      setSelectedRows([]);
    }
    setActionMenuAnchor(null);
  };

  const handleOpenActionMenu = (event) => {
    setActionMenuAnchor(event.currentTarget);
  };

  const handleCloseActionMenu = () => {
    setActionMenuAnchor(null);
  };

  // Handle view invoice
  const handleViewInvoice = (invoice) => {
    if (onViewInvoice) {
      onViewInvoice(invoice);
    }
  };

  // Handle print invoice
  const handlePrintInvoice = (invoice) => {
    if (onPrintInvoice) {
      onPrintInvoice(invoice);
    }
  };

  // Handle double click on row
  const handleRowDoubleClick = (invoice) => {
    handleViewInvoice(invoice);
  };

  return (
    <>
      {/* Filter Component */}
      <InvoiceFilter
        filters={filters}
        onFiltersChange={onFiltersChange}
        onRefresh={onRefresh}
        loading={loading}
        totalItems={pagination?.total || 0}
        displayedItems={data.length}
      />

      <MainCard content={false}>
        {/* Toolbar */}
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', p: 2 }}>
          <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
            {selectedRows.length > 0 && (
              <>
                <Chip label={`${selectedRows.length} hóa đơn đã chọn`} color="info" />
                <Button
                  variant="outlined"
                  color="primary"
                  endIcon={<ArrowDown2 />}
                  onClick={handleOpenActionMenu}
                  size="small"
                >
                  Hành động
                </Button>
                <Menu anchorEl={actionMenuAnchor} open={Boolean(actionMenuAnchor)} onClose={handleCloseActionMenu}>
                  <MenuItem onClick={handleOpenIssueDialog}>
                    <TickCircle size={18} style={{ marginRight: 8 }} />
                    Phát hành hóa đơn
                  </MenuItem>
                  <MenuItem onClick={handleSendToCustomer}>
                    <Send2 size={18} style={{ marginRight: 8 }} />
                    Gửi khách hàng
                  </MenuItem>
                  <MenuItem onClick={handleSendToTaxAuthority}>
                    <DocumentText size={18} style={{ marginRight: 8 }} />
                    Gửi CQT cấp mã
                  </MenuItem>
                </Menu>
              </>
            )}
          </Stack>

          <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
            <Typography variant="body2" color="textSecondary">
              Tổng: {pagination?.total || 0} hóa đơn
            </Typography>
            
            {onCreateInvoice && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={onCreateInvoice}
                size="medium"
              >
                Thêm hóa đơn
              </Button>
            )}
          </Stack>
        </Stack>

        <Divider />

        {/* Table */}
        <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
              <CircularProgress />
            </Box>
          ) : data.length === 0 ? (
            <Box sx={{ p: 4 }}>
              <Alert severity="info">Không có dữ liệu hóa đơn để hiển thị</Alert>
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
                <InvoiceTableHead table={table} />
              </TableHead>
              <TableBody>
                {table.getRowModel().rows.map((row, index) => (
                  <InvoiceTableRow
                    key={row.id}
                    row={row}
                    index={index}
                    selected={selectedRows.includes(index)}
                    onSelect={() => handleSelectRow(index)}
                    invoice={row.original}
                    onRefresh={onRefresh}
                    onDoubleClick={() => handleRowDoubleClick(row.original)}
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
      </MainCard>

      {/* Invoice Issue Dialog */}
      <InvoiceIssueDialog
        open={issueDialogOpen}
        onClose={handleCloseIssueDialog}
        selectedOrders={getSelectedInvoices().map((inv) => ({
          id: inv.orderId,
          code: inv.orderCode,
          customer: inv.customer
        }))}
        onConfirm={handleIssueConfirm}
      />
    </>
  );
}

InvoiceTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onIssueInvoices: PropTypes.func,
  onSendToCustomer: PropTypes.func,
  onSendToTaxAuthority: PropTypes.func,
  onCreateInvoice: PropTypes.func,
  onViewInvoice: PropTypes.func,
  onPrintInvoice: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired
};
