import PropTypes from 'prop-types';
import { forwardRef, useEffect, useRef, useState } from 'react';

// material-ui
import AppBar from '@mui/material/AppBar';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Slide from '@mui/material/Slide';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';
import * as yup from 'yup';

// project-imports
import { getGoodsList } from 'api/goods';
import { getCustomersList, getOrderList, getUsersList } from 'api/order';
import { createReturn } from 'api/return';
import { openSnackbar } from 'api/snackbar';

// assets
import {
  Add,
  CloseCircle,
  Minus,
  Money,
  MoneyChange,
  Save2,
  SearchNormal1,
  Trash
} from 'iconsax-reactjs';

// ==============================|| TRANSITION ||============================== //

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

// ==============================|| RETURN DIALOG ||============================== //

// Validation schema
const returnFormSchema = yup.object().shape({
  code: yup.string(),
  notes: yup.string(),
  customerId: yup.number().required('Khách hàng là bắt buộc'),
  employeeId: yup.number().nullable(),
  supplierId: yup.number().nullable(),
  storeDebt: yup.number().min(0, 'Công nợ cửa hàng không được âm'),
  employeeDebt: yup.number().min(0, 'Công nợ nhân viên không được âm'),
  discountAmount: yup.number().min(0, 'Giảm giá không được âm'),
  returnOtherFeeAmount: yup.number().min(0, 'Hoàn trả thu khác không được âm')
});

const defaultReturnFormValues = {
  code: '',
  notes: '',
  customerId: null,
  employeeId: null,
  supplierId: null,
  storeDebt: 0,
  employeeDebt: 0,
  discountAmount: 0,
  returnOtherFeeAmount: 0,
  items: []
};

export default function ReturnDialog({ open, onClose, invoice = null, onSuccess }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [goodsSearchTerm, setGoodsSearchTerm] = useState('');

  // Data states
  const [returnItems, setReturnItems] = useState([]);
  const [goodsSearchResults, setGoodsSearchResults] = useState([]);
  const [goodsSearchLoading, setGoodsSearchLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [partners, setPartners] = useState([]);
  const [orders, setOrders] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [partnersLoading, setPartnersLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Debt information
  const [debtInfo, setDebtInfo] = useState({
    storeCurrentDebt: 0,
    storeDebtLimit: 10000000,
    employeeCurrentDebt: 0,
    employeeDebtLimit: 5000000
  });

  const isFromInvoice = Boolean(invoice);
  const dialogTitle = isFromInvoice ? `Trả hàng / ${invoice?.code || ''}` : 'Trả hàng nhanh';

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(returnFormSchema),
    defaultValues: defaultReturnFormValues,
    mode: 'onBlur'
  });

  // Watch form values
  const watchedValues = watch();

  // Load data on mount
  useEffect(() => {
    if (open && !isDataLoaded) {
      const loadData = async () => {
        try {
          // Load employees (users with role employee)
          setEmployeesLoading(true);
          try {
            const employeesResponse = await getUsersList();
            setEmployees(Array.isArray(employeesResponse) ? employeesResponse : employeesResponse?.content || []);
          } catch (error) {
            console.error('Error loading employees:', error);
            setEmployees([]);
          }

          // Load partners/stores (customers)
          setPartnersLoading(true);
          try {
            const partnersResponse = await getCustomersList('');
            setPartners(Array.isArray(partnersResponse) ? partnersResponse : partnersResponse?.content || []);
          } catch (error) {
            console.error('Error loading partners:', error);
            setPartners([]);
          }

          // Load recent orders for autocomplete
          setOrdersLoading(true);
          try {
            const ordersResponse = await getOrderList({ page: 1, pageSize: 50, status: 'COMPLETED' });
            setOrders(ordersResponse?.orders || []);
          } catch (error) {
            console.error('Error loading orders:', error);
            setOrders([]);
          }

          setIsDataLoaded(true);
        } catch (error) {
          console.error('Error loading data:', error);
        } finally {
          setEmployeesLoading(false);
          setPartnersLoading(false);
          setOrdersLoading(false);
        }
      };
      loadData();
    }
  }, [open, isDataLoaded]);

  // Reset form and load invoice data when dialog opens
  useEffect(() => {
    if (open) {
      if (isFromInvoice && invoice) {
        // Pre-fill from invoice
        setValue('customerId', invoice.customer?.id);
        setValue('code', invoice.code); // Set invoice code
        
        // Auto-fill employee or partner based on invoice
        if (invoice.employee) {
          setValue('employeeId', invoice.employee.id);
        }
        if (invoice.partner || invoice.supplier) {
          const partner = invoice.partner || invoice.supplier;
          setValue('supplierId', partner.id);
        }
        
        // Convert invoice items to return items
        const items = (invoice.items || []).map(item => ({
          ...item,
          returnQuantity: 0,
          returnTotalPrice: 0,
          isReturnable: true
        }));
        setReturnItems(items);

        // Set debt info from invoice customer
        if (invoice.customer) {
          setDebtInfo({
            storeCurrentDebt: invoice.customer.storeDebt || 0,
            storeDebtLimit: invoice.customer.storeDebtLimit || 10000000,
            employeeCurrentDebt: invoice.customer.employeeDebt || 0,
            employeeDebtLimit: invoice.customer.employeeDebtLimit || 5000000
          });
        }
      } else {
        // Reset for quick return
        reset();
        setReturnItems([]);
        setGoodsSearchTerm('');
        setGoodsSearchResults([]);
        setSelectedOrder(null);
      }
      setActiveTab(0);
    }
  }, [open, invoice, isFromInvoice, reset, setValue]);

  // Handle order selection
  const handleOrderSelect = (order) => {
    if (order) {
      setSelectedOrder(order);
      
      // Auto-fill order code
      setValue('code', order.code);
      
      // Auto-fill employee and partner from order
      if (order.employee) {
        setValue('employeeId', order.employee.id);
      }
      if (order.customer) {
        setValue('supplierId', order.customer.id);
      }
      
      // Convert order items to return items
      const items = (order.items || []).map(item => ({
        ...item,
        returnQuantity: 0,
        returnTotalPrice: 0,
        isReturnable: true
      }));
      setReturnItems(items);
      
      // Set debt info from order customer
      if (order.customer) {
        setDebtInfo({
          storeCurrentDebt: order.customer.storeDebt || 0,
          storeDebtLimit: order.customer.storeDebtLimit || 10000000,
          employeeCurrentDebt: order.customer.employeeDebt || 0,
          employeeDebtLimit: order.customer.employeeDebtLimit || 5000000
        });
      }
    } else {
      // Clear order code when no order selected
      if (!isFromInvoice) {
        setValue('code', '');
      }
    }
  };

  // Search goods with debounce
  const searchTimerRef = useRef(null);

  useEffect(() => {
    if (goodsSearchTerm.trim().length >= 2) {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }

      searchTimerRef.current = setTimeout(async () => {
        setGoodsSearchLoading(true);
        try {
          const response = await getGoodsList({
            page: 1,
            pageSize: 50, // Get more results without pagination
            search: goodsSearchTerm,
            sortBy: 'name',
            sortDirection: 'asc'
          });
          setGoodsSearchResults(response.goods || []);
        } catch (error) {
          console.error('Error searching goods:', error);
        } finally {
          setGoodsSearchLoading(false);
        }
      }, 300);
    } else {
      setGoodsSearchResults([]);
    }

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, [goodsSearchTerm]);

  // Handle add item to return
  const handleAddItem = (goods) => {
    const existingItemIndex = returnItems.findIndex(item => item.goodsId === goods.id);

    if (existingItemIndex >= 0) {
      const newItems = [...returnItems];
      newItems[existingItemIndex].returnQuantity += 1;
      newItems[existingItemIndex].returnTotalPrice =
        newItems[existingItemIndex].returnQuantity * (newItems[existingItemIndex].salePrice || 0);
      setReturnItems(newItems);
    } else {
      const newItem = {
        goodsId: goods.id,
        goodsCode: goods.code,
        goodsName: goods.name,
        returnQuantity: 1,
        unitPrice: goods.salePrice || goods.costPrice || 0,
        salePrice: goods.salePrice || goods.costPrice || 0,
        returnTotalPrice: goods.salePrice || goods.costPrice || 0,
        unitName: goods.unitName || 'Thùng',
        stock: goods.stock || 0,
        isReturnable: true
      };
      setReturnItems([...returnItems, newItem]);
    }

    // Clear search after adding item
    setGoodsSearchTerm('');
    setGoodsSearchResults([]);
  };

  // Handle remove item from return
  const handleRemoveItem = (index) => {
    // Always remove item completely from the list
    const newItems = returnItems.filter((_, i) => i !== index);
    setReturnItems(newItems);
  };

  // Handle update item return quantity
  const handleUpdateReturnQuantity = (index, quantity) => {
    const newItems = [...returnItems];
    const item = newItems[index];

    if (quantity < 0) return;

    // For invoice or order items, check against original quantity
    if ((isFromInvoice || selectedOrder) && item.quantity && quantity > item.quantity) {
      openSnackbar({
        open: true,
        message: 'Số lượng trả không được vượt quá số lượng đã mua',
        variant: 'alert',
        alert: { color: 'error' }
      });
      return;
    }

    item.returnQuantity = quantity;
    item.returnTotalPrice = quantity * (item.salePrice || 0);
    setReturnItems(newItems);
  };

  // Calculate totals
  const calculateTotals = () => {
    const totalQuantity = returnItems.reduce((sum, item) => sum + (item.returnQuantity || 0), 0);
    const totalOriginalPrice = returnItems.reduce((sum, item) => sum + ((item.quantity || 0) * (item.salePrice || 0)), 0);
    const totalReturnAmount = returnItems.reduce((sum, item) => sum + (item.returnTotalPrice || 0), 0);

    const discountAmount = parseFloat(watchedValues.discountAmount) || 0;
    const returnOtherFeeAmount = parseFloat(watchedValues.returnOtherFeeAmount) || 0;

    const needRefundAmount = Math.max(0, totalReturnAmount - discountAmount - returnOtherFeeAmount);

    return {
      totalQuantity,
      totalOriginalPrice,
      totalReturnAmount,
      discountAmount,
      returnOtherFeeAmount,
      needRefundAmount
    };
  };

  const totals = calculateTotals();

  // Handle close
  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  // Handle submit
  const onSubmit = async (data) => {
    const itemsWithReturn = returnItems.filter(item => item.returnQuantity > 0);

    if (itemsWithReturn.length === 0) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn ít nhất một sản phẩm để trả',
        variant: 'alert',
        alert: { color: 'error' }
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Format return data
      const returnData = {
        ...data,
        invoiceId: invoice?.id || null,
        invoiceCode: invoice?.code || null,
        items: itemsWithReturn.map(item => ({
          goodsId: item.goodsId,
          goodsCode: item.goodsCode,
          goodsName: item.goodsName,
          returnQuantity: item.returnQuantity,
          salePrice: item.salePrice || 0,
          returnTotalPrice: item.returnTotalPrice || 0
        })),
        totals
      };

      // Call API to create return
      const response = await createReturn(returnData);

      openSnackbar({
        open: true,
        message: isFromInvoice ? 'Trả hàng thành công!' : 'Trả hàng nhanh thành công!',
        variant: 'alert',
        alert: { color: 'success' }
      });

      if (onSuccess) {
        onSuccess(response.data);
      }

      handleClose();
    } catch (error) {
      console.error('Error submitting return:', error);
      openSnackbar({
        open: true,
        message: error.response?.data?.message || error.message || 'Có lỗi xảy ra khi trả hàng',
        variant: 'alert',
        alert: { color: 'error' }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog
        fullScreen
        open={open}
        onClose={handleClose}
        TransitionComponent={Transition}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* App Bar */}
          <AppBar sx={{ position: 'relative', boxShadow: 1 }}>
            <Toolbar>
              <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
                <CloseCircle />
              </IconButton>
              <Typography sx={{ ml: 2, flex: 1 }} variant="h4" component="div">
                {dialogTitle}
              </Typography>
              <Stack direction="row" spacing={2}>
                {/* Show quick status info */}
                {totals.totalReturnAmount > 0 && (
                  <Chip 
                    label={`Tổng trả: ${totals.totalReturnAmount.toLocaleString()}đ`}
                    variant="outlined"
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.1)', 
                      color: 'white',
                      borderColor: 'rgba(255,255,255,0.3)'
                    }}
                  />
                )}
              </Stack>
            </Toolbar>
          </AppBar>

          {/* Content */}
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {/* Left Side - Product Search/List */}
              <Grid item size={{ xs: 12, md: 7 }}>
                <Stack spacing={2}>
                  {/* Order Info & Assignee Selection */}
                  <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
                    <Grid container spacing={2}>
                      {/* First Row: Order Selection and Order Code */}
                      <Grid item size={{ xs: 12, sm: 6 }}>
                        <Autocomplete
                          options={orders}
                          getOptionLabel={(option) => 
                            typeof option === 'object' 
                              ? `${option.code} - ${option.customer?.name || 'Không có khách hàng'}`
                              : ''
                          }
                          isOptionEqualToValue={(option, value) => option?.id === value?.id}
                          loading={ordersLoading}
                          onChange={(event, newValue) => handleOrderSelect(newValue)}
                          value={selectedOrder}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Chọn đơn hàng"
                              placeholder="Tìm kiếm đơn hàng..."
                              InputLabelProps={{ shrink : true }}
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {ordersLoading ? <CircularProgress color="inherit" size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                            />
                          )}
                          renderOption={(props, option) => (
                            <Box component="li" {...props}>
                              <Stack>
                                <Typography variant="body2" fontWeight={600}>
                                  {option.code}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {option.customer?.name || 'Không có khách hàng'} - {new Date(option.createdAt).toLocaleDateString('vi-VN')}
                                </Typography>
                              </Stack>
                            </Box>
                          )}
                        />
                      </Grid>

                      <Grid item size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="code"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label="Mã đơn hàng"
                              placeholder="Mã sẽ được tự động điền khi chọn đơn hàng"
                              InputLabelProps={{ shrink: true }}
                              InputProps={{
                                readOnly: true
                              }}
                              sx={{
                                '& .MuiInputBase-root': {
                                  height: '44px'
                                },
                                '& .MuiInputBase-input': {
                                  fontWeight: (selectedOrder || isFromInvoice) ? 600 : 400,
                                }
                              }}
                            />
                          )}
                        />
                      </Grid>

                      {/* Second Row: Employee and Partner Selection */}
                      <Grid item size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="employeeId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              {...field}
                              options={employees}
                              getOptionLabel={(option) => 
                                typeof option === 'object' 
                                  ? `${option.name} (${option.code})`
                                  : ''
                              }
                              isOptionEqualToValue={(option, value) => option.id === value}
                              loading={employeesLoading}
                              onChange={(event, newValue) => field.onChange(newValue?.id || null)}
                              value={employees.find(emp => emp.id === field.value) || null}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Chọn nhân viên"
                                  placeholder="Tìm kiếm nhân viên..."
                                  error={!!errors.employeeId}
                                  helperText={errors.employeeId?.message}
                                  InputLabelProps={{ shrink : true }}
                                  InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                      <>
                                        {employeesLoading ? <CircularProgress color="inherit" size={20} /> : null}
                                        {params.InputProps.endAdornment}
                                      </>
                                    ),
                                  }}
                                />
                              )}
                              renderOption={(props, option) => (
                                <Box component="li" {...props}>
                                  <Stack>
                                    <Typography variant="body2" fontWeight={600}>
                                      {option.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {option.code}{option.position?.name ? ` - ${option.position.name}` : ''}
                                    </Typography>
                                  </Stack>
                                </Box>
                              )}
                            />
                          )}
                        />
                      </Grid>

                      <Grid item size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="supplierId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              {...field}
                              options={partners}
                              getOptionLabel={(option) => 
                                typeof option === 'object' 
                                  ? `${option.name} ${option.code ? `(${option.code})` : ''}`
                                  : ''
                              }
                              isOptionEqualToValue={(option, value) => option.id === value}
                              loading={partnersLoading}
                              onChange={(event, newValue) => field.onChange(newValue?.id || null)}
                              value={partners.find(partner => partner.id === field.value) || null}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Chọn cửa hàng / đối tác"
                                  placeholder="Tìm kiếm cửa hàng / đối tác..."
                                  error={!!errors.supplierId}
                                  helperText={errors.supplierId?.message}
                                  InputLabelProps={{ shrink : true }}
                                  InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                      <>
                                        {partnersLoading ? <CircularProgress color="inherit" size={20} /> : null}
                                        {params.InputProps.endAdornment}
                                      </>
                                    ),
                                  }}
                                />
                              )}
                              renderOption={(props, option) => (
                                <Box component="li" {...props}>
                                  <Stack>
                                    <Typography variant="body2" fontWeight={600}>
                                      {option.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {option.code ? `${option.code} - ` : ''}{option.phone || 'Chưa có SĐT'} - {option.address || 'Chưa có địa chỉ'}
                                    </Typography>
                                  </Stack>
                                </Box>
                              )}
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  </Paper>

                  <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider', height: '100%' }}>
                    <Stack spacing={2}>
                    {/* Search Bar */}
                    <Box>
                      <TextField
                        fullWidth
                        placeholder="Tìm hàng đổi/trả (F7)"
                        value={goodsSearchTerm}
                        onChange={(e) => setGoodsSearchTerm(e.target.value)}
                        // Always enable search input
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SearchNormal1 />
                            </InputAdornment>
                          ),
                          endAdornment: goodsSearchLoading && (
                            <InputAdornment position="end">
                              <CircularProgress size={20} />
                            </InputAdornment>
                          )
                        }}
                      />
                      
                      {/* Search Results */}
                      {goodsSearchResults.length > 0 && (
                        <Paper 
                          elevation={3} 
                          sx={{ 
                            mt: 1, 
                            maxHeight: 400, 
                            overflow: 'auto',
                            border: 1, 
                            borderColor: 'divider' 
                          }}
                        >
                          {goodsSearchResults.map((goods) => (
                            <Box
                              key={goods.id}
                              sx={{
                                p: 2,
                                borderBottom: 1,
                                borderColor: 'divider',
                                cursor: 'pointer',
                                '&:hover': {
                                  bgcolor: 'action.hover'
                                },
                                '&:last-child': {
                                  borderBottom: 0
                                }
                              }}
                              onClick={() => handleAddItem(goods)}
                            >
                              <Grid container spacing={2} alignItems="center">
                                <Grid item size={1}>
                                  <Box
                                    sx={{
                                      width: 48,
                                      height: 48,
                                      bgcolor: 'grey.100',
                                      borderRadius: 1,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                  >
                                    <Typography variant="caption" color="text.secondary">IMG</Typography>
                                  </Box>
                                </Grid>
                                <Grid item size={5}>
                                  <Typography variant="body2" fontWeight={600}>
                                    {goods.name}
                                  </Typography>
                                  <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                                    {goods.code}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Tồn: {goods.stock || 0} | Đặt NCC: {goods.orderNCC || 0} | KH đặt: {goods.customerOrder || 0}
                                  </Typography>
                                </Grid>
                                <Grid item size={2}>
                                  <Stack spacing={0.5}>
                                    {goods.unitType && (
                                      <Chip 
                                        label={goods.unitType} 
                                        size="small" 
                                        color={goods.unitType === 'Gói KM' ? 'error' : goods.unitType === 'Gói' ? 'success' : 'default'}
                                        sx={{ fontSize: '0.75rem', height: 20 }}
                                      />
                                    )}
                                  </Stack>
                                </Grid>
                                <Grid item size={2}>
                                  <Typography variant="body2" align="right" fontWeight={600}>
                                    <NumericFormat
                                      value={goods.salePrice || goods.costPrice || 0}
                                      displayType="text"
                                      thousandSeparator=","
                                      decimalScale={0}
                                    />
                                  </Typography>
                                </Grid>
                                <Grid item size={2}>
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAddItem(goods);
                                    }}
                                  >
                                    <Add />
                                  </IconButton>
                                </Grid>
                              </Grid>
                            </Box>
                          ))}
                          
                          {/* Add new goods option */}
                          <Box
                            sx={{
                              p: 2,
                              textAlign: 'center',
                              cursor: 'pointer',
                              color: 'primary.main',
                              '&:hover': {
                                bgcolor: 'primary.lighter'
                              }
                            }}
                          >
                            <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                              <Add size={20} />
                              <Typography variant="body2">Thêm mới hàng hóa</Typography>
                            </Stack>
                          </Box>
                        </Paper>
                      )}

                      {goodsSearchTerm.trim().length >= 2 && goodsSearchResults.length === 0 && !goodsSearchLoading && (
                        <Paper elevation={2} sx={{ mt: 1, p: 2, textAlign: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Không tìm thấy sản phẩm nào
                          </Typography>
                        </Paper>
                      )}
                    </Box>

                    {(invoice || selectedOrder) && (
                      <Typography variant="body2" color="text.secondary">
                        {invoice ? (
                          <>Hóa đơn: <strong>{invoice.code}</strong></>
                        ) : (
                          <>Đơn hàng: <strong>{selectedOrder.code}</strong> - Khách hàng: <strong>{selectedOrder.customer?.name}</strong></>
                        )}
                      </Typography>
                    )}

                    {/* Return Items List */}
                    <Stack spacing={1} sx={{ mt: 2 }}>
                      {returnItems.map((item, index) => (
                        <Paper
                          key={`${item.goodsId}-${index}`}
                          elevation={0}
                          sx={{
                            p: 2,
                            border: 1,
                            borderColor: item.returnQuantity > 0 ? 'primary.main' : 'divider',
                            bgcolor: item.returnQuantity > 0 ? 'primary.lighter' : 'background.paper'
                          }}
                        >
                          <Grid container spacing={2} alignItems="center">
                            <Grid item size={1}>
                              <Typography variant="body2" fontWeight={600}>
                                {index + 1}
                              </Typography>
                            </Grid>
                            <Grid item size={5}>
                              <Typography variant="subtitle2">{item.goodsName}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.goodsCode}
                                {invoice && item.isPromotion && (
                                  <Chip
                                    label="KM"
                                    size="small"
                                    color="error"
                                    sx={{ ml: 1, height: 18 }}
                                  />
                                )}
                                {invoice && item.promotionType === 'Gói' && (
                                  <Chip
                                    label="Gói"
                                    size="small"
                                    color="success"
                                    sx={{ ml: 1, height: 18 }}
                                  />
                                )}
                              </Typography>
                            </Grid>
                            <Grid item size={3}>
                              <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateReturnQuantity(index, (item.returnQuantity || 0) - 1)}
                                  disabled={!item.isReturnable}
                                >
                                  <Minus size={16} />
                                </IconButton>
                                <NumericFormat
                                  value={item.returnQuantity || 0}
                                  onValueChange={(values) => handleUpdateReturnQuantity(index, values.floatValue || 0)}
                                  customInput={TextField}
                                  size="small"
                                  disabled={!item.isReturnable}
                                  thousandSeparator={false}
                                  decimalScale={0}
                                  allowNegative={false}
                                  sx={{ 
                                    width: 70,
                                    '& .MuiInputBase-input': {
                                      textAlign: 'center',
                                      fontSize: '0.875rem',
                                      fontWeight: 600,
                                      py: 0.5
                                    }
                                  }}
                                />
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateReturnQuantity(index, (item.returnQuantity || 0) + 1)}
                                  disabled={!item.isReturnable}
                                  sx={{ p: 0.5 }}
                                >
                                  <Add size={16} />
                                </IconButton>
                              </Stack>
                              {(invoice || selectedOrder) && item.quantity && (
                                <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', display: 'block' }}>
                                  / {item.quantity}
                                </Typography>
                              )}
                            </Grid>
                            <Grid item size={1}>
                              <Typography variant="body2" align="right">
                                <NumericFormat
                                  value={item.salePrice}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                />
                              </Typography>
                            </Grid>
                            <Grid item size={1}>
                              <Typography variant="body2" align="right" fontWeight={600}>
                                <NumericFormat
                                  value={item.returnTotalPrice || 0}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                />
                              </Typography>
                            </Grid>
                            <Grid item size={1}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleRemoveItem(index);
                                }}
                                sx={{ 
                                  float: 'right',
                                  '&:hover': {
                                    backgroundColor: 'error.lighter'
                                  }
                                }}
                                title="Xóa sản phẩm"
                              >
                                <Trash variant="Bold" size={18} />
                              </IconButton>
                            </Grid>
                          </Grid>
                        </Paper>
                      ))}

                      {returnItems.length === 0 && (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                          <Typography color="text.secondary">
                            {invoice ? 'Không có sản phẩm trong hóa đơn' : selectedOrder ? 'Không có sản phẩm trong đơn hàng' : 'Tìm kiếm sản phẩm để thêm vào phiếu trả hàng'}
                          </Typography>
                        </Box>
                      )}
                    </Stack>
                  </Stack>
                </Paper>
                </Stack>
              </Grid>

              {/* Right Side - Debt Info & Financial Summary (30%) */}
              <Grid item size={{ xs: 12, md: 5 }}>
                <Stack spacing={2} sx={{ height: '100vh', maxHeight: 'calc(100vh - 200px)' }}>
                  {/* Debt Information Cards - Compact */}
                  <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'divider' }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Money size={18} style={{ marginRight: 4 }} />
                          Công nợ khách hàng
                      </Stack>
                    </Typography>

                    <Grid container spacing={1}>
                      {/* Show Store Debt when partner is selected or when both are selected (priority to store) */}
                      {watchedValues.supplierId && (
                        <Grid item size={watchedValues.employeeId && watchedValues.supplierId ? 12 : 6}>
                          <Card sx={{ 
                            background: `linear-gradient(135deg, ${theme.palette.primary.lighter} 0%, ${theme.palette.primary.light}20 100%)`,
                            p: 1
                          }}>
                            <CardContent sx={{ p: '8px !important'}}>
                              <Typography color="text.secondary" variant="caption">
                                Công nợ cửa hàng
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main', fontSize: '1rem' }}>
                                <NumericFormat
                                  value={debtInfo.storeCurrentDebt}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                />
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Giới hạn: {(debtInfo.storeDebtLimit).toLocaleString()}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Grid>
                      )}

                      {/* Show Employee Debt only when employee is selected and no partner */}
                      {watchedValues.employeeId && !watchedValues.supplierId && (
                        <Grid item size={6}>
                          <Card sx={{ 
                            background: `linear-gradient(135deg, ${theme.palette.warning.lighter} 0%, ${theme.palette.warning.light}20 100%)`,
                            p: 1
                          }}>
                            <CardContent sx={{ p: '8px !important' }}>
                              <Typography color="text.secondary" variant="caption">
                                Công nợ nhân viên
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: 600, color: 'warning.main', fontSize: '1rem' }}>
                                <NumericFormat
                                  value={debtInfo.employeeCurrentDebt}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                />
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Giới hạn: {(debtInfo.employeeDebtLimit).toLocaleString()}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Grid>
                      )}

                      {/* Show message when no selection */}
                      {!watchedValues.employeeId && !watchedValues.supplierId && (
                        <Grid item size={12}>
                          <Box sx={{ textAlign: 'center', py: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                              Chọn nhân viên hoặc cửa hàng để xem công nợ
                            </Typography>
                          </Box>
                        </Grid>
                      )}
                    </Grid>
                  </Paper>

                  {/* Return Financial Summary - Compact */}
                  <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'divider', flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        Thông tin trả hàng
                      </Stack>
                    </Typography>

                    <Stack spacing={1}>
                      {/* Tổng giá gốc hàng mua */}
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">Tổng giá gốc hàng mua</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          <NumericFormat
                            value={totals.totalOriginalPrice}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                          />
                        </Typography>
                      </Stack>

                      {/* Tổng tiền hàng trả */}
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">Tổng tiền hàng trả</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'error.main' }}>
                          <NumericFormat
                            value={totals.totalReturnAmount}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                          />
                        </Typography>
                      </Stack>

                      <Divider />

                      {/* Giảm giá */}
                      <Controller
                        name="discountAmount"
                        control={control}
                        render={({ field }) => (
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="body2" color="text.secondary">Giảm giá</Typography>
                            <NumericFormat
                              {...field}
                              customInput={TextField}
                              size="small"
                              thousandSeparator=","
                              decimalScale={0}
                              sx={{ width: 120 }}
                              inputProps={{ style: { textAlign: 'right', fontSize: '0.875rem' } }}
                            />
                          </Stack>
                        )}
                      />

                      {/* Hoàn trả thu khác */}
                      <Controller
                        name="returnOtherFeeAmount"
                        control={control}
                        render={({ field }) => (
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="body2" color="text.secondary">Hoàn trả thu khác</Typography>
                            <NumericFormat
                              {...field}
                              customInput={TextField}
                              size="small"
                              thousandSeparator=","
                              decimalScale={0}
                              sx={{ width: 120 }}
                              inputProps={{ style: { textAlign: 'right', fontSize: '0.875rem' } }}
                            />
                          </Stack>
                        )}
                      />

                      <Divider />

                      {/* Cần trả khách - Only show when amount > 0 */}
                      {totals.needRefundAmount > 0 && (
                        <Card sx={{ 
                          background: `linear-gradient(135deg, ${theme.palette.error.lighter} 0%, ${theme.palette.error.light}20 100%)`,
                          mb: 2
                        }}>
                          <CardContent sx={{ p: '12px !important' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Stack direction="row" spacing={1} alignItems="center">
                                <MoneyChange size={18} />
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                  Cần trả khách
                                </Typography>
                              </Stack>
                              <Typography variant="h5" sx={{ fontWeight: 700, color: 'error.main' }}>
                                <NumericFormat
                                  value={totals.needRefundAmount}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                />
                              </Typography>
                            </Stack>
                          </CardContent>
                        </Card>
                      )}
                    </Stack>
                  </Paper>

                  {/* Notes Section - Optimized for laptop screen */}
                  <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'divider' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                      Ghi chú trả hàng
                    </Typography>
                    <Controller
                      name="notes"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          multiline
                          rows={2}
                          placeholder="Nhập ghi chú..."
                          size="small"
                          sx={{ 
                            bgcolor: theme.palette.background.paper,
                            '& .MuiInputBase-input': {
                              fontSize: '0.875rem'
                            }
                          }}
                        />
                      )}
                    />
                  </Paper>

                  {/* Action Button */}
                  <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'divider' }}>
                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      startIcon={<Save2 />}
                      type="submit"
                      disabled={isSubmitting || returnItems.length === 0}
                      sx={{
                        bgcolor: 'primary.main',
                        '&:hover': {
                          bgcolor: 'primary.dark'
                        },
                        py: 1.5,
                        fontSize: '1rem',
                        fontWeight: 600
                      }}
                    >
                      {isSubmitting ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : (
                        `TRẢ HÀNG ${totals.totalReturnAmount > 0 ? `- ${totals.needRefundAmount.toLocaleString()}đ` : ''}`
                      )}
                    </Button>
                  </Paper>
                </Stack>
              </Grid>
            </Grid>
          </Box>
        </form>
      </Dialog>
    </LocalizationProvider>
  );
}

ReturnDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  invoice: PropTypes.object
};
