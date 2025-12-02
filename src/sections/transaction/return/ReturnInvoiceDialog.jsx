import PropTypes from 'prop-types';
import { useCallback, useEffect, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// project-imports
import { getOrderList } from 'api/order';

// assets
import { CloseCircle, SearchNormal1 } from 'iconsax-reactjs';
import { NumericFormat } from 'react-number-format';
import { ORDER_STATUS } from '../../../types/order';

// ==============================|| STYLED COMPONENTS ||==============================

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.grey[100],
    color: theme.palette.text.primary,
    fontWeight: 600
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: '0.8125rem'
  }
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(even)': {
    backgroundColor: theme.palette.action.hover
  },
  '&:hover': {
    backgroundColor: theme.palette.action.selected
  },
  // hide last border
  '&:last-of-type td, &:last-of-type th': {
    border: 0
  }
}));

// ==============================|| RETURN INVOICE DIALOG ||============================== //

export default function ReturnInvoiceDialog({ open, onClose, onQuickReturn, onInvoiceSelect }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('code'); // code, customerName, goodsCode, goodsName
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 7,
    total: 0,
    totalPages: 0
  });

  // Fetch invoices
  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    try {
      const filters = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        search: searchTerm,
        searchType: searchType,
        startDate: startDate?.toISOString() || '',
        endDate: endDate?.toISOString() || '',
        status: ORDER_STATUS.COMPLETED, // Only confirmed orders can be returned
        sortBy: 'createdAt',
        sortDirection: 'desc'
      };
      
      const response = await getOrderList(filters);
      setInvoices(response.orders || []);
      setPagination(prev => ({
        ...prev,
        total: response.pagination?.total || 0,
        totalPages: response.pagination?.totalPages || 0
      }));
    } catch (error) {
      console.error('Error fetching invoices:', error);
      // Set empty array when API fails, so "Không tìm thấy hóa đơn nào" message will be displayed
      setInvoices([]);
      setPagination(prev => ({
        ...prev,
        total: 0,
        totalPages: 0
      }));
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchTerm, searchType, startDate, endDate]);

  // Load data when dialog opens
  useEffect(() => {
    if (open) {
      fetchInvoices();
    }
  }, [open, fetchInvoices]);

  // Handle search
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchInvoices();
  };

  // Handle page change
  const handlePageChange = (event, value) => {
    setPagination(prev => ({ ...prev, page: value }));
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          minHeight: '600px'
        }
      }}
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4">Chọn hóa đơn trả hàng</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseCircle />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2}>
          {/* Left Side - Filters */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Stack spacing={2}>
              {/* Date Range */}
              <Box>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  Thời gian
                </Typography>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Từ ngày"
                    value={startDate}
                    onChange={setStartDate}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: 'small',
                        sx: { mb: 2 },
                        InputLabelProps: {
                          shrink: true
                        }
                      }
                    }}
                  />
                  <DatePicker
                    label="Đến ngày"
                    value={endDate}
                    onChange={setEndDate}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: 'small',
                        InputLabelProps: {
                          shrink: true
                        }
                      }
                    }}
                  />
                </LocalizationProvider>
              </Box>
            </Stack>
          </Grid>

          {/* Right Side - Invoice List */}
          <Grid size={{ xs: 12, md: 9 }}>
            <Stack spacing={2}>
              {/* Search Bar */}
              <TextField
                fullWidth
                placeholder="Nhập từ khóa tìm kiếm..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchNormal1 />
                    </InputAdornment>
                  )
                }}
              />

              {/* Invoice Table */}
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : invoices.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">
                    Không tìm thấy hóa đơn nào
                  </Typography>
                </Box>
              ) : (
                <TableContainer sx={{ maxHeight: 400 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <StyledTableCell sx={{ minWidth: 120 }}>Mã hóa đơn</StyledTableCell>
                        <StyledTableCell sx={{ minWidth: 150 }}>Thời gian</StyledTableCell>
                        <StyledTableCell sx={{ minWidth: 200 }}>Khách hàng</StyledTableCell>
                        <StyledTableCell sx={{ minWidth: 150 }}>Nhân viên</StyledTableCell>
                        <StyledTableCell align="right" sx={{ minWidth: 120 }}>Tổng cộng</StyledTableCell>
                        <StyledTableCell align="center" sx={{ minWidth: 100 }}>Hành động</StyledTableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {invoices.map((invoice) => (
                        <StyledTableRow key={invoice.id} hover>
                          <StyledTableCell>
                            <Typography
                              sx={{ color: 'primary.main', fontWeight: 500, cursor: 'pointer' }}
                              onClick={() => onInvoiceSelect(invoice)}
                            >
                              {invoice.code}
                            </Typography>
                          </StyledTableCell>
                          <StyledTableCell>
                            <Typography variant="body2">
                              {formatDate(invoice.createdAt)}
                            </Typography>
                          </StyledTableCell>
                          <StyledTableCell>
                            <Box>
                              <Typography variant="body2">
                                {invoice.customer ? invoice.customer.name : ''}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {invoice.customer ? `(${invoice.customer.phone})` : ''}
                              </Typography>
                            </Box>
                          </StyledTableCell>
                          <StyledTableCell>
                            <Typography variant="body2">
                              {invoice.receiver ? invoice.receiver.name : ''}
                            </Typography>
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            <Typography variant="body2" fontWeight={600}>
                              <NumericFormat
                                value={invoice.totalAmount}
                                displayType="text"
                                thousandSeparator=","
                                decimalScale={0}
                              />
                            </Typography>
                          </StyledTableCell>
                          <StyledTableCell align="center">
                            <Button
                              variant="contained"
                              size="small"
                              onClick={() => onInvoiceSelect(invoice)}
                            >
                              Chọn
                            </Button>
                          </StyledTableCell>
                        </StyledTableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {/* Pagination */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Hiển thị {((pagination.page - 1) * pagination.pageSize) + 1} - {Math.min(pagination.page * pagination.pageSize, pagination.total)} trên tổng số {pagination.total} hóa đơn
                </Typography>
                <Pagination
                  count={pagination.totalPages}
                  page={pagination.page}
                  onChange={handlePageChange}
                  color="primary"
                  showFirstButton
                  showLastButton
                />
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onQuickReturn} variant="contained" size="large">
          Trả nhanh
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ReturnInvoiceDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onQuickReturn: PropTypes.func.isRequired,
  onInvoiceSelect: PropTypes.func.isRequired
};
