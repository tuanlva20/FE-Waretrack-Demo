import PropTypes from 'prop-types';
import { forwardRef, useEffect, useState } from 'react';

// material-ui
import AppBar from '@mui/material/AppBar';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Slide from '@mui/material/Slide';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { styled, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import viLocale from 'date-fns/locale/vi';

// third-party
import { NumericFormat } from 'react-number-format';

// project-imports
import { getAvailableOrders } from 'api/invoice';
import { openSnackbar } from 'api/snackbar';
import { SearchMST } from 'assets/icons';
import { parseApiError, severityFromParsedError } from 'utils/errorHandler';
import InvoiceIssueDialog from './InvoiceIssueDialog';
import TaxLookupDialog from './TaxLookupDialog';

// assets
import { CloseCircle, Printer, Save2 } from 'iconsax-reactjs';

// ==============================|| STYLED COMPONENTS ||============================== //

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

const StyledTableRow = styled(TableRow)(({ theme, edited }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: edited ? '#fff3cd' : theme.palette.action.hover
  },
  '&:nth-of-type(even)': {
    backgroundColor: edited ? '#fff3cd' : theme.palette.background.paper
  },
  // Highlight edited rows with yellow background
  ...(edited && {
    backgroundColor: '#fff3cd !important',
    '& .MuiTableCell-root': {
      fontWeight: 600
    }
  }),
  // hide last border
  '&:last-of-type td, &:last-of-type th': {
    border: 0
  }
}));

// ==============================|| TRANSITION ||============================== //

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

// ==============================|| INVOICE CREATE DIALOG ||============================== //

export default function InvoiceCreateDialog({ open, onClose, onConfirm, editData = null, mode = 'create' }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  
  const [loading, setLoading] = useState(false);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date());
  const [invoiceSymbol, setInvoiceSymbol] = useState('1C25MTH');
  const [allSteps, setAllSteps] = useState(true);
  const [selectForCustomer, setSelectForCustomer] = useState(false);
  const [sendEmail, setSendEmail] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');
  const [items, setItems] = useState([]);
  
  // Additional customer fields
  const [customerCode, setCustomerCode] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [taxCodeCCCD, setTaxCodeCCCD] = useState('');
  const [dvqhnsCode, setDvqhnsCode] = useState('');
  const [cccdNumber, setCccdNumber] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('TMCK');
  const [bankAccount, setBankAccount] = useState('');
  const [salesPerson, setSalesPerson] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  
  // Track edited items and invoice status
  const [editedItems, setEditedItems] = useState(new Set());
  const [invoiceStatus, setInvoiceStatus] = useState('CHUA_PHAT_HANH'); // CHUA_PHAT_HANH, DA_PHAT_HANH, HUY
  
  // Invoice Issue Dialog
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  
  // Tax lookup dialog state
  const [taxLookupOpen, setTaxLookupOpen] = useState(false);

  const isEdit = Boolean(editData);
  const isViewMode = mode === 'view';
  const dialogTitle = isViewMode ? 'Chi tiết hóa đơn' : (isEdit ? 'Sửa hóa đơn' : 'Tạo hóa đơn');

  // Fetch available orders on mount
  useEffect(() => {
    if (open) {
      fetchAvailableOrders();
    }
  }, [open]);

  const fetchAvailableOrders = async () => {
    try {
      setLoading(true);
      const response = await getAvailableOrders();
      setAvailableOrders(response.orders || []);
    } catch (error) {
      const parsedError = parseApiError(error);
      const severity = severityFromParsedError(parsedError);

      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể tải danh sách đơn hàng',
        variant: 'alert',
        alert: { color: severity },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle order selection
  const handleOrderChange = (event) => {
    const orderId = event.target.value;
    setSelectedOrderId(orderId);

    const order = availableOrders.find((o) => o.id === orderId);
    if (order) {
      // Set customer information
      if (order.customer) {
        setCustomerCode(order.customer.code || '');
        setCustomerName(order.customer.name || '');
        setTaxCodeCCCD(order.customer.taxCode || '');
        setCccdNumber(order.customer.cccdNumber || '');
        setCustomerAddress(order.customer.address || '');
        setCustomerPhone(order.customer.phone || '');
        setCustomerEmail(order.customer.email || '');
        setBuyerName(order.customer.buyerName || order.customer.name || '');
        setBankAccount(order.customer.bankAccount || '');
      }

      // Set sales person
      if (order.salesPerson) {
        setSalesPerson(order.salesPerson.name || '');
      }

      // Set items with calculated fields
      const orderItems = (order.items || []).map((item) => {
        const quantity = item.quantity || 0;
        const unitPrice = item.unitPrice || 0;
        const discount = item.discount || 0;
        const taxRate = item.taxRate || 10; // Default 10% VAT

        const subtotal = quantity * unitPrice - discount;
        const taxAmount = Math.round(subtotal * taxRate / 100);
        const total = subtotal + taxAmount;

        return {
          ...item,
          goodsCode: item.goodsCode || item.code || '',
          goodsName: item.goodsName || item.name || '',
          unit: item.unit || item.unitName || 'Cái',
          quantity,
          unitPrice,
          discount,
          taxRate,
          taxAmount,
          total
        };
      });

      setItems(orderItems);
    }
  };

  // Handle item price change
  const handleItemPriceChange = (index, newPrice) => {
    const updatedItems = [...items];
    const item = updatedItems[index];
    const subtotal = item.quantity * newPrice - (item.discount || 0);
    const taxAmount = Math.round(subtotal * (item.taxRate / 100));
    const total = subtotal + taxAmount;
    
    updatedItems[index] = {
      ...item,
      unitPrice: newPrice,
      taxAmount,
      total
    };

    setItems(updatedItems);
    
    // Mark this item as edited
    setEditedItems(prev => new Set(prev).add(index));
  };


  // Handle tax lookup dialog open
  const handleTaxLookup = () => {
    if (!taxCodeCCCD.trim()) {
      openSnackbar({
        open: true,
        message: 'Vui lòng nhập mã số thuế',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }
    setTaxLookupOpen(true);
  };

  // Handle tax data update from dialog
  const handleTaxDataUpdate = (data) => {
    if (data.customerName) setCustomerName(data.customerName);
    if (data.customerAddress) setCustomerAddress(data.customerAddress);
  };

  // Calculate totals
  const calculateTotals = () => {
    const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    
    const totalAmount = items.reduce((sum, item) => {
      const subtotal = (item.quantity || 0) * (item.unitPrice || 0);
      return sum + subtotal;
    }, 0);

    const taxAmount = items.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
    const finalAmount = totalAmount + taxAmount;

    return { totalQuantity, totalAmount, taxAmount, finalAmount };
  };

  const totals = calculateTotals();

  const handleConfirm = () => {
    if (!selectedOrderId) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn đơn hàng',
        variant: 'alert',
        alert: { color: 'warning' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
      return;
    }

    const data = {
      orderId: selectedOrderId,
      invoiceDate: invoiceDate.toISOString(),
      invoiceSymbol,
      autoIssue: allSteps,
      sendEmail,
      customerEmail: sendEmail ? customerEmail : undefined,
      items: items.map((item) => ({
        goodsId: item.goodsId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discount: item.discount,
        taxRate: item.taxRate
      }))
    };

    onConfirm(data);
  };

  // Handle print and save action
  const handlePrintAndSave = () => {
    if (!selectedOrderId) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn đơn hàng trước khi thực hiện',
        variant: 'alert',
        alert: { color: 'warning' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
      return;
    }
    setIssueDialogOpen(true);
  };

  // Handle issue dialog confirm
  const handleIssueConfirm = async (issueData) => {
    try {
      // First save the invoice
      await handleConfirm();
      
      // Then handle the issue/print logic
      // This could be passed to parent component or handled here
      console.log('Issue data:', issueData);
      
      setIssueDialogOpen(false);
    } catch (error) {
      console.error('Error in print and save:', error);
    }
  };

  const handleCloseIssueDialog = () => {
    setIssueDialogOpen(false);
  };

  const handleClose = () => {
    // Reset form
    setSelectedOrderId('');
    setInvoiceDate(new Date());
    setInvoiceSymbol('1C25MTH');
    setInvoiceNumber('');
    setAllSteps(true);
    setSelectForCustomer(false);
    setSendEmail(false);
    setCustomerEmail('');
    setItems([]);
    
    // Reset customer fields
    setCustomerCode('');
    setCustomerName('');
    setTaxCodeCCCD('');
    setDvqhnsCode('');
    setCccdNumber('');
    setCustomerAddress('');
    setCustomerPhone('');
    setBuyerName('');
    setPaymentMethod('TMCK');
    setBankAccount('');
    setSalesPerson('');
    
    // Reset edited items and status
    setEditedItems(new Set());
    setInvoiceStatus('CHUA_PHAT_HANH');
    
    onClose();
  };

  const selectedOrder = availableOrders.find((o) => o.id === selectedOrderId);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={viLocale}>
      <Dialog
        fullScreen
        open={open}
        onClose={handleClose}
        slots={{ transition: Transition }}
        aria-labelledby="invoice-dialog-title"
      >
        {/* AppBar Header */}
        <AppBar sx={{ position: 'relative' }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
              <CloseCircle />
            </IconButton>
            <Typography sx={{ ml: 2, mr:1, flex: 1, textTransform: 'capitalize', fontWeight: 600 }} variant="h5">
              {dialogTitle}
            </Typography>
            <Stack direction="row" spacing={1}>
              {!isViewMode && (
                <Button
                  variant="contained"
                  startIcon={<Printer />}
                  onClick={handlePrintAndSave}
                  disabled={!selectedOrderId || loading}
                  sx={{
                    bgcolor: 'white',
                    color: 'primary.main',
                    '&:hover': {
                      bgcolor: 'primary.100'
                    },
                    '&:disabled': {
                      color: 'grey.500'
                    }
                  }}
                >
                  In & Cất
                </Button>
              )}
              <Button
                variant="contained"
                startIcon={<Save2 />}
                onClick={handleConfirm}
                disabled={!selectedOrderId || loading}
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  '&:hover': {
                    bgcolor: 'primary.100'
                  },
                  '&:disabled': {
                    color: 'grey.500'
                  }
                }}
              >
                {isViewMode ? 'Đóng' : 'Lưu'}
              </Button>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Main Content - Single Column Layout */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column',
          height: 'calc(100vh - 64px)', 
          overflow: 'hidden'
        }}>
          
          {/* TOP SECTION - Information Input Area */}
          <Box sx={{ 
            flex: '0 0 auto',
            borderBottom: 1, 
            borderColor: 'divider',
            overflow: 'auto',
            maxHeight: '60vh'
          }}>
            <Box sx={{ p: isMobile ? 1.5 : 2 }}>
              <Grid container spacing={3}>
                {/* Section 1: Customer Information */}
                <Grid item size={{ xs: 12, md:12, lg: 8 }} sx={{ 
                  borderRight: { lg: '1px solid #D4D7DC' }, 
                  pr: { lg: 2 }
                }}>
                  <Typography variant="subtitle1" sx={{fontWeight: 600, mb: 1 }}>
                    Thông tin khách hàng
                  </Typography>
                  
                  <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Autocomplete
                        fullWidth
                        options={availableOrders}
                        value={availableOrders.find(order => order.id === selectedOrderId) || null}
                        onChange={(event, newValue) => {
                          if (newValue) {
                            handleOrderChange({ target: { value: newValue.id } });
                          } else {
                            handleOrderChange({ target: { value: '' } });
                          }
                        }}
                        getOptionLabel={(option) => {
                          // Return empty string to let custom startAdornment handle display
                          return '';
                        }}
                        filterOptions={(options, { inputValue }) => {
                          return options.filter(option => 
                            option.code.toLowerCase().includes(inputValue.toLowerCase()) ||
                            (option.customer?.name || '').toLowerCase().includes(inputValue.toLowerCase())
                          );
                        }}
                        renderInput={(params) => {
                          const selectedOrder = availableOrders.find(order => order.id === selectedOrderId);
                          return (
                            <TextField
                              {...params}
                              variant="standard"
                              label="Chọn đơn hàng để xuất hóa đơn"
                              // placeholder="Tìm theo mã đơn hàng hoặc tên khách hàng..."
                              disabled={loading}
                              InputProps={{
                                ...params.InputProps,
                                startAdornment: selectedOrder ? (
                                  <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                                    <Typography variant="body2">
                                      {selectedOrder.code}
                                      {selectedOrder.orderDate && (' - ' + new Date(selectedOrder.orderDate).toLocaleDateString('vi-VN'))}
                                      {' - '}{new Intl.NumberFormat('vi-VN').format(selectedOrder.totalAmount || 0)} đ
                                    </Typography>
                                  </Box>
                                ) : params.InputProps.startAdornment
                              }}
                            />
                          );
                        }}
                        renderOption={(props, option) => (
                          <Box component="li" {...props}>
                            <Box sx={{ width: '100%' }}>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                  <Typography variant="body2" fontWeight={500}>
                                    {option.code}{option.orderDate && (' - ' + new Date(option.orderDate).toLocaleDateString('vi-VN'))}
                                  </Typography>
                                  <Typography variant="caption" color="textSecondary">
                                    {option.customer?.name || ''}
                                  </Typography>
                                </Box>
                                <Box sx={{ textAlign: 'right' }}>
                                  <Typography variant="body2" fontWeight={500} color="primary">
                                    <NumericFormat
                                      value={option.totalAmount || 0}
                                      displayType="text"
                                      thousandSeparator=","
                                      suffix=" đ"
                                    />
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                          </Box>
                        )}
                        noOptionsText={loading ? "Đang tải..." : "Không có đơn hàng khả dụng"}
                        loading={loading}
                        disabled={loading}
                        sx={{ maxWidth: 400 }}
                      />
                      <TextField
                        fullWidth
                        variant="standard"
                        label="Mã khách hàng"
                        value={customerCode}
                        onChange={(e) => setCustomerCode(e.target.value)}
                      />
                      <TextField
                        fullWidth
                        variant="standard"
                        label="Tên khách hàng"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                      />
                    </Stack>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
                      fullWidth
                      variant="standard"
                      label="MST/CCCD chủ hộ"
                      placeholder="Nhập mã số thuế (chỉ số)"
                      value={taxCodeCCCD}
                      onChange={(e) => {
                        // Only allow numbers
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        setTaxCodeCCCD(value);
                      }}
                      inputProps={{
                        inputMode: 'numeric',
                        pattern: '[0-9]*',
                        maxLength: 13 // MST thường có tối đa 13 số
                      }}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="large"
                                onClick={handleTaxLookup}
                                disabled={!taxCodeCCCD.trim()}
                                color='primary'
                              >
                                <SearchMST />
                              </IconButton>
                            </InputAdornment>
                          )
                        }
                      }}
                    />
                    <TextField
                      fullWidth
                      variant="standard"
                      label="Số CCCD"
                      value={cccdNumber}
                      onChange={(e) => setCccdNumber(e.target.value)}
                    />
                    <TextField
                      fullWidth
                      variant="standard"
                      label="Số điện thoại"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                    </Stack>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
                      fullWidth
                      variant="standard"
                      label="Địa chỉ"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                    />
                    </Stack>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField 
                      fullWidth
                      variant="standard"
                      label="Người mua hàng"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                    />
                    <TextField
                      fullWidth
                      variant="standard"
                      select
                      label="Hình thức thanh toán"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <MenuItem value="TMCK">Tiền mặt/Chuyển khoản</MenuItem>
                      <MenuItem value="TM">Tiền mặt</MenuItem>
                      <MenuItem value="CK">Chuyển khoản</MenuItem>
                      <MenuItem value="THE">Thẻ</MenuItem>
                    </TextField>
                    <TextField
                      fullWidth
                      variant="standard"
                      label="Tài khoản ngân hàng"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                    />
                    </Stack>
                    
                    
                    <TextField
                      fullWidth
                      variant="standard"
                      label="Nhân viên bán hàng"
                      value={salesPerson}
                      onChange={(e) => setSalesPerson(e.target.value)}
                      sx={{sm: 6, md: 6, lg: 4}}
                    />
                    
                  </Stack>
                </Grid>

                {/* Section 2: Invoice Information */}
                <Grid item size={{ xs: 12, md: 8, lg: 2 }}>
                  <Typography variant="subtitle1" sx={{  fontWeight: 600, mb: 1 }}>
                    Thông tin hóa đơn
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      fullWidth
                      variant="standard"
                      label="Ký hiệu HĐ"
                      value={invoiceSymbol}
                      onChange={(e) => setInvoiceSymbol(e.target.value)}
                    />
                    
                    <TextField
                      fullWidth
                      variant="standard"
                      label="Số HĐ"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      placeholder="Tự động tạo"
                    />
                    <TextField
                      fullWidth
                      variant="standard"
                      label="Mã số DVQHNS"
                      value={dvqhnsCode}
                      onChange={(e) => setDvqhnsCode(e.target.value)}
                    />
                    <DatePicker
                      label="Ngày HĐ"
                      value={invoiceDate}
                      onChange={(newValue) => setInvoiceDate(newValue)}
                      format="dd/MM/yyyy"
                      disabled
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          variant: 'standard',
                          InputProps: {
                            sx: {
                              '& .MuiPickersInputBase-sectionsContainer': {
                                padding: '0px 14px 0px 0px'
                              }
                            }
                          }
                        }
                      }}
                    />
                  </Stack>
                </Grid>

                {/* Section 3: Total Payment */}
                <Grid item size={{ xs: 12, md:4, lg: 2 }}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                    Tổng tiền thanh toán
                  </Typography>
                  <Box sx={{ 
                    p: 3, 
                    bgcolor: 'primary.50', 
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'primary.main',
                    textAlign: 'center',
                    height: 'fit-content'
                  }}>
                    <Stack spacing={2} alignItems="center">
                      <Chip 
                        label={
                          invoiceStatus === 'CHUA_PHAT_HANH' ? 'CHƯA PHÁT HÀNH' :
                          invoiceStatus === 'DA_PHAT_HANH' ? 'ĐÃ PHÁT HÀNH' :
                          'HỦY'
                        }
                        color={
                          invoiceStatus === 'CHUA_PHAT_HANH' ? 'primary' :
                          invoiceStatus === 'DA_PHAT_HANH' ? 'success' :
                          'error'
                        }
                        variant="container"
                        size="medium"
                      />
                      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 1 }}>
                        <Typography variant="h4" color="primary" fontWeight={700}>
                          <NumericFormat
                            value={calculateTotals().finalAmount}
                            displayType="text"
                            thousandSeparator=","
                          />
                        </Typography>
                      </Box>
                      <Stack spacing={1} sx={{ width: '100%' }}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2">Tổng tiền hàng:</Typography>
                          <Typography variant="body2" fontWeight={600}>
                            <NumericFormat
                              value={calculateTotals().totalAmount}
                              displayType="text"
                              thousandSeparator=","
                            />
                          </Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2">Thuế GTGT:</Typography>
                          <Typography variant="body2" fontWeight={600}>
                            <NumericFormat
                              value={calculateTotals().taxAmount}
                              displayType="text"
                              thousandSeparator=","
                            />
                          </Typography>
                        </Stack>
                      </Stack>
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Box>

          {/* BOTTOM SECTION - Product Table */}
          <Box sx={{ 
            flex: 1,
            minHeight: isMobile ? '480px' : '420px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <Box sx={{ p: isMobile ? 1 : 1.5, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="h5" sx={{ fontSize: isMobile ? '1rem' : '1.25rem' }}>
                Hàng hóa ({items.length})
              </Typography>
            </Box>
            
            {/* Product Table/Cards */}
            {items.length > 0 ? (
              <Box sx={{ 
                flex: 1, 
                minHeight: isMobile ? '440px' : '380px',
                overflow: 'auto', 
                p: isMobile ? 0.5 : 1 
              }}>
                {/* Desktop Table View */}
                <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
                  <TableContainer sx={{ height: '100%' }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          <StyledTableCell sx={{ minWidth: 40 }}>#</StyledTableCell>
                          <StyledTableCell sx={{ minWidth: 80 }}>Mã hàng</StyledTableCell>
                          <StyledTableCell sx={{ minWidth: 150 }}>Tên hàng</StyledTableCell>
                          <StyledTableCell align="center" sx={{ minWidth: 60 }}>ĐVT</StyledTableCell>
                          <StyledTableCell align="right" sx={{ minWidth: 80 }}>Số lượng</StyledTableCell>
                          <StyledTableCell align="right" sx={{ minWidth: 100 }}>Đơn giá</StyledTableCell>
                          <StyledTableCell align="right" sx={{ minWidth: 100 }}>Thành tiền</StyledTableCell>
                          <StyledTableCell align="right" sx={{ minWidth: 80 }}>% thuế </StyledTableCell>
                          <StyledTableCell align="right" sx={{ minWidth: 100 }}>Tiền thuế GTGT</StyledTableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {items.map((item, index) => (
                          <StyledTableRow key={index} hover edited={editedItems.has(index)}>
                            <StyledTableCell>{index + 1}</StyledTableCell>
                            <StyledTableCell>
                              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                                {item.goodsCode}
                              </Typography>
                            </StyledTableCell>
                            <StyledTableCell>
                              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                                {item.goodsName}
                              </Typography>
                            </StyledTableCell>
                            <StyledTableCell align="center">
                              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                                {item.unit}
                              </Typography>
                            </StyledTableCell>
                            <StyledTableCell align="right">
                              <NumericFormat
                                value={item.quantity}
                                displayType="text"
                                thousandSeparator=","
                                style={{ fontSize: '0.8125rem' }}
                              />
                            </StyledTableCell>
                            <StyledTableCell align="right">
                              <NumericFormat
                                value={item.unitPrice}
                                displayType="input"
                                thousandSeparator=","
                                onValueChange={(values) => handleItemPriceChange(index, values.floatValue || 0)}
                                customInput={TextField}
                                variant="standard"
                                size="small"
                                sx={{
                                  '& .MuiInput-input': {
                                    fontSize: '0.8125rem',
                                    textAlign: 'right',
                                    fontWeight: editedItems.has(index) ? 700 : 400,
                                    padding: '2px 4px'
                                  }
                                }}
                              />
                            </StyledTableCell>
                            <StyledTableCell align="right">
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  fontSize: '0.8125rem',
                                  fontWeight: editedItems.has(index) ? 700 : 400
                                }}
                              >
                                <NumericFormat
                                  value={item.quantity * item.unitPrice}
                                  displayType="text"
                                  thousandSeparator=","
                                />
                              </Typography>
                            </StyledTableCell>
                            <StyledTableCell align="right">
                              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                                {item.taxRate}%
                              </Typography>
                            </StyledTableCell>
                            <StyledTableCell align="right">
                              <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                                <NumericFormat
                                  value={item.taxAmount}
                                  displayType="text"
                                  thousandSeparator=","
                                />
                              </Typography>
                            </StyledTableCell>
                          </StyledTableRow>
                        ))}
                        
                        {/* Summary Row */}
                        <StyledTableRow>
                          <StyledTableCell colSpan={4} align="right">
                            <Typography variant="body2" fontWeight={600}>
                              Tổng cộng:
                            </Typography>
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            <Typography variant="body2" fontWeight={600}>
                              <NumericFormat
                                value={calculateTotals().totalQuantity}
                                displayType="text"
                                thousandSeparator=","
                              />
                            </Typography>
                          </StyledTableCell>
                          <StyledTableCell />
                          <StyledTableCell align="right">
                            <Typography variant="body2" fontWeight={600}>
                              <NumericFormat
                                value={calculateTotals().totalAmount}
                                displayType="text"
                                thousandSeparator=","
                              />
                            </Typography>
                          </StyledTableCell>
                          <StyledTableCell />
                          <StyledTableCell align="right">
                            <Typography variant="body2" fontWeight={600}>
                              <NumericFormat
                                value={calculateTotals().taxAmount}
                                displayType="text"
                                thousandSeparator=","
                              />
                            </Typography>
                          </StyledTableCell>
                        </StyledTableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                {/* Mobile & Tablet Card View - Ultra Compact Layout */}
                <Box sx={{ display: { xs: 'block', lg: 'none' } }}>
                  <Stack spacing={0.5}>
                    {items.map((item, index) => (
                      <Card 
                        key={index} 
                        variant="outlined"
                        sx={{
                          bgcolor: editedItems.has(index) ? 'warning.50' : 'background.paper',
                          border: editedItems.has(index) ? '1px solid' : undefined,
                          borderColor: editedItems.has(index) ? 'warning.main' : undefined
                        }}
                      >
                        <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                          {/* Row 1: Product Name - Single line */}
                          <Typography variant="body2" fontWeight={600} sx={{ 
                            fontSize: '0.8rem',
                            lineHeight: 1.1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            // whiteSpace: 'nowrap',
                            mb: 0.5
                          }}>
                            #{index + 1}. {item.goodsCode} - {item.goodsName}
                          </Typography>
                          

                          {/* Row 2: All data in one aligned row */}
                          <Stack direction="row" spacing={0.5} alignItems="baseline">
                            {/* Quantity */}
                            <Box sx={{ minWidth: 35 }}>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
                                SL
                              </Typography>
                              <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1 }}>
                                <NumericFormat
                                  value={item.quantity}
                                  displayType="text"
                                  thousandSeparator=","
                                />
                              </Typography>
                            </Box>

                            {/* Unit Price */}
                            <Box flex={1} sx={{ minWidth: 80 }}>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
                                Đơn giá
                              </Typography>
                              <NumericFormat
                                value={item.unitPrice}
                                displayType="input"
                                thousandSeparator=","
                                onValueChange={(values) => handleItemPriceChange(index, values.floatValue || 0)}
                                customInput={TextField}
                                variant="standard"
                                size="small"
                                fullWidth
                                sx={{
                                  '& .MuiInput-input': {
                                    fontSize: '0.75rem',
                                    fontWeight: editedItems.has(index) ? 700 : 500,
                                    color: editedItems.has(index) ? 'warning.main' : 'text.primary',
                                    padding: '0',
                                    lineHeight: 1
                                  },
                                  '& .MuiInput-root': {
                                    '&:before': { borderBottomWidth: 1 },
                                    '&:after': { borderBottomWidth: 1 }
                                  }
                                }}
                              />
                            </Box>

                            {/* DVT */}
                            <Box sx={{ minWidth: 50 }}>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
                                ĐVT
                              </Typography>
                              <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1 }}>
                                {item.unit}
                              </Typography>
                            </Box>

                            {/* Tax Rate */}
                            <Box sx={{ minWidth: 40 }}>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
                                Thuế
                              </Typography>
                              <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1 }}>
                                {item.taxRate}%
                              </Typography>
                            </Box>

                            {/* Tax Amount */}
                            <Box sx={{ minWidth: 55, textAlign: 'right' }}>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
                                T.Thuế
                              </Typography>
                              <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1 }}>
                                <NumericFormat
                                  value={item.taxAmount}
                                  displayType="text"
                                  thousandSeparator=","
                                  suffix="đ"
                                />
                              </Typography>
                            </Box>

                            {/* Total Amount */}
                            <Box sx={{ minWidth: 65, textAlign: 'right' }}>
                              <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
                                T.Tiền
                              </Typography>
                              <Typography 
                                variant="body2" 
                                fontWeight={600}
                                color={editedItems.has(index) ? 'warning.main' : 'primary.main'}
                                sx={{ fontSize: '0.8rem', lineHeight: 1 }}
                              >
                                <NumericFormat
                                  value={item.quantity * item.unitPrice}
                                  displayType="text"
                                  thousandSeparator=","
                                  suffix="đ"
                                />
                              </Typography>
                            </Box>
                          </Stack>
                        </CardContent>
                      </Card>
                    ))}
                    
                    {/* Summary Card */}
                    <Card variant="outlined" sx={{ bgcolor: 'primary.50' }}>
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Stack spacing={1}>
                          <Typography variant="subtitle2" fontWeight={600} color="primary">
                            Tổng cộng
                          </Typography>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2">Tổng tiền hàng:</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              <NumericFormat
                                value={calculateTotals().totalAmount}
                                displayType="text"
                                thousandSeparator=","
                                suffix=" VNĐ"
                              />
                            </Typography>
                          </Stack>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2">Tổng thuế GTGT:</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              <NumericFormat
                                value={calculateTotals().taxAmount}
                                displayType="text"
                                thousandSeparator=","
                                suffix=" VNĐ"
                              />
                            </Typography>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Stack>
                </Box>
              </Box>
            ) : ( 
              <Box sx={{ 
                flex: 1, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'text.secondary'
              }}>
                <Typography variant="body1">
                  Chọn đơn hàng để hiển thị danh sách sản phẩm
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Dialog>

      {/* Tax Lookup Dialog */}
      <TaxLookupDialog
        open={taxLookupOpen}
        onClose={() => setTaxLookupOpen(false)}
        taxCode={taxCodeCCCD}
        onDataUpdate={handleTaxDataUpdate}
      />

      <InvoiceIssueDialog
        open={issueDialogOpen}
        onClose={handleCloseIssueDialog}
        selectedOrders={selectedOrderId ? [{
          id: selectedOrderId,
          code: availableOrders.find(order => order.id === selectedOrderId)?.code || '',
          customer: availableOrders.find(order => order.id === selectedOrderId)?.customer || {}
        }] : []}
        onConfirm={handleIssueConfirm}
      />

    </LocalizationProvider>
  );
}

InvoiceCreateDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  editData: PropTypes.object,
  mode: PropTypes.oneOf(['create', 'edit', 'view'])
};
