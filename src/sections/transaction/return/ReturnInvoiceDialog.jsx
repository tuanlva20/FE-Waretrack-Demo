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
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// project-imports
import { getOrderList } from 'api/order';

// assets
import { CloseCircle, SearchNormal1 } from 'iconsax-reactjs';
import { NumericFormat } from 'react-number-format';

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
        status: 'confirmed', // Only confirmed orders can be returned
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
      // Mock data for development
      const mockInvoices = [
        {
          id: 1,
          code: 'HD091575',
          createdAt: new Date('2025-11-15T16:27:00'),
          customer: {
            name: 'PHƯƠNG - ONE ONE',
            phone: '0972.963.844'
          },
          receiver: {
            name: 'PHƯƠNG - NV : ONE ONE'
          },
          totalAmount: 4220000
        },
        {
          id: 2,
          code: 'HD091574',
          createdAt: new Date('2025-11-15T16:23:00'),
          customer: {
            name: 'PHƯƠNG - ONE ONE',
            phone: '0972.963.844'
          },
          receiver: {
            name: 'PHƯƠNG - NV : ONE ONE'
          },
          totalAmount: 9750000
        },
        {
          id: 3,
          code: 'HD091573',
          createdAt: new Date('2025-11-15T16:22:00'),
          customer: {
            name: 'KHÁNH - ONE ONE',
            phone: '0866.800.870'
          },
          receiver: {
            name: 'KHÁNH - NV : ONE ONE'
          },
          totalAmount: 221000
        },
        {
          id: 4,
          code: 'HD091572',
          createdAt: new Date('2025-11-15T16:21:00'),
          customer: {
            name: 'KHÁNH - ONE ONE',
            phone: '0866.800.870'
          },
          receiver: {
            name: 'KHÁNH - NV : ONE ONE'
          },
          totalAmount: 221000
        },
        {
          id: 5,
          code: 'HD091571',
          createdAt: new Date('2025-11-15T16:20:00'),
          customer: {
            name: 'KHÁNH - ONE ONE',
            phone: '0866.800.870'
          },
          receiver: {
            name: 'KHÁNH - NV : ONE ONE'
          },
          totalAmount: 300000
        },
        {
          id: 6,
          code: 'HD091570',
          createdAt: new Date('2025-11-15T16:20:00'),
          customer: {
            name: 'KHÁNH - ONE ONE',
            phone: '0866.800.870'
          },
          receiver: {
            name: 'KHÁNH - NV : ONE ONE'
          },
          totalAmount: 306000
        }
      ];
      setInvoices(mockInvoices);
      setPagination(prev => ({
        ...prev,
        total: 2192,
        totalPages: Math.ceil(2192 / prev.pageSize)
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
              <Typography variant="h6" sx={{ mb: 1 }}>
                Tìm kiếm
              </Typography>

              {/* Search Type */}
              <Box>
                <Button
                  fullWidth
                  variant={searchType === 'code' ? 'contained' : 'outlined'}
                  onClick={() => setSearchType('code')}
                  sx={{ justifyContent: 'flex-start', mb: 1 }}
                >
                  Theo mã hóa đơn
                </Button>
                <Button
                  fullWidth
                  variant={searchType === 'orderCode' ? 'contained' : 'outlined'}
                  onClick={() => setSearchType('orderCode')}
                  sx={{ justifyContent: 'flex-start', mb: 1 }}
                >
                  Theo mã vận đơn bán
                </Button>
                <Button
                  fullWidth
                  variant={searchType === 'customerName' ? 'contained' : 'outlined'}
                  onClick={() => setSearchType('customerName')}
                  sx={{ justifyContent: 'flex-start', mb: 1 }}
                >
                  Theo khách hàng hoặc ĐT
                </Button>
                <Button
                  fullWidth
                  variant={searchType === 'goodsCode' ? 'contained' : 'outlined'}
                  onClick={() => setSearchType('goodsCode')}
                  sx={{ justifyContent: 'flex-start', mb: 1 }}
                >
                  Theo mã hàng
                </Button>
                <Button
                  fullWidth
                  variant={searchType === 'goodsName' ? 'contained' : 'outlined'}
                  onClick={() => setSearchType('goodsName')}
                  sx={{ justifyContent: 'flex-start' }}
                >
                  Theo tên hàng
                </Button>
              </Box>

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
                        sx: { mb: 1 }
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
                        size: 'small'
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

              {/* Table Header */}
              <Box sx={{ display: 'flex', gap: 2, px: 2, py: 1, bgcolor: 'primary.lighter', borderRadius: 1 }}>
                <Typography sx={{ flex: '0 0 120px', fontWeight: 600 }}>Mã hóa đơn</Typography>
                <Typography sx={{ flex: '0 0 150px', fontWeight: 600 }}>Thời gian</Typography>
                <Typography sx={{ flex: 1, fontWeight: 600 }}>Nhân viên</Typography>
                <Typography sx={{ flex: 1, fontWeight: 600 }}>Khách hàng</Typography>
                <Typography sx={{ flex: '0 0 120px', fontWeight: 600, textAlign: 'right' }}>Tổng công</Typography>
                <Typography sx={{ flex: '0 0 80px', fontWeight: 600 }}>Hành động</Typography>
              </Box>

              {/* Invoice List */}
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
                <Stack spacing={1}>
                  {invoices.map((invoice) => (
                    <Box
                      key={invoice.id}
                      sx={{
                        display: 'flex',
                        gap: 2,
                        px: 2,
                        py: 1.5,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        alignItems: 'center',
                        '&:hover': {
                          bgcolor: 'action.hover'
                        }
                      }}
                    >
                      <Typography
                        sx={{ flex: '0 0 120px', color: 'primary.main', fontWeight: 500, cursor: 'pointer' }}
                        onClick={() => onInvoiceSelect(invoice)}
                      >
                        {invoice.code}
                      </Typography>
                      <Typography sx={{ flex: '0 0 150px', fontSize: '0.875rem' }}>
                        {formatDate(invoice.createdAt)}
                      </Typography>
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontSize: '0.875rem' }}>{invoice.customer.name}</Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                          ({invoice.customer.phone})
                        </Typography>
                      </Box>
                      <Typography sx={{ flex: 1, fontSize: '0.875rem' }}>
                        {invoice.receiver.name}
                      </Typography>
                      <Typography sx={{ flex: '0 0 120px', textAlign: 'right', fontWeight: 600 }}>
                        <NumericFormat
                          value={invoice.totalAmount}
                          displayType="text"
                          thousandSeparator=","
                          decimalScale={0}
                        />
                      </Typography>
                      <Box sx={{ flex: '0 0 80px' }}>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => onInvoiceSelect(invoice)}
                        >
                          Chọn
                        </Button>
                      </Box>
                    </Box>
                  ))}
                </Stack>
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
