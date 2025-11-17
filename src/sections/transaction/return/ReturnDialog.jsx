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
import { getEmployeesList } from 'api/employee';
import { getCategoriesList, getGoodsList } from 'api/goods';
import { createReturn } from 'api/return';
import { openSnackbar } from 'api/snackbar';
import { getSuppliersList } from 'api/supplier';

// assets
import {
  Add,
  CloseCircle,
  Minus,
  Money,
  MoneyChange,
  Save2,
  SearchNormal1,
  Trash,
  TruckFast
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
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Data states
  const [returnItems, setReturnItems] = useState([]);
  const [goodsSearchResults, setGoodsSearchResults] = useState([]);
  const [goodsSearchLoading, setGoodsSearchLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [suppliersLoading, setSuppliersLoading] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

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
          // Load categories for quick return tab
          const categoriesResponse = await getCategoriesList({ page: 1, pageSize: 50 });
          setCategories(categoriesResponse.categories || []);

          // Load employees
          setEmployeesLoading(true);
          const employeesResponse = await getEmployeesList({ page: 1, pageSize: 100, status: 'active' });
          setEmployees(employeesResponse.data || []);

          // Load suppliers (partners/stores)
          setSuppliersLoading(true);
          const suppliersResponse = await getSuppliersList({ page: 1, pageSize: 100, status: 'active' });
          setSuppliers(suppliersResponse.data || []);

          setIsDataLoaded(true);
        } catch (error) {
          console.error('Error loading data:', error);
        } finally {
          setEmployeesLoading(false);
          setSuppliersLoading(false);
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
        
        // Auto-fill employee or supplier based on invoice
        if (invoice.employeeId) {
          setValue('employeeId', invoice.employeeId);
        }
        if (invoice.supplierId) {
          setValue('supplierId', invoice.supplierId);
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
      }
      setActiveTab(0);
    }
  }, [open, invoice, isFromInvoice, reset, setValue]);

  // Search goods with debounce
  const searchTimerRef = useRef(null);

  useEffect(() => {
    if (goodsSearchTerm.trim().length >= 2 && !isFromInvoice) {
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
            categoryId: selectedCategory !== 'all' ? selectedCategory : undefined,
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
  }, [goodsSearchTerm, selectedCategory, isFromInvoice]);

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
    if (isFromInvoice) {
      const newItems = [...returnItems];
      newItems[index].returnQuantity = 0;
      newItems[index].returnTotalPrice = 0;
      setReturnItems(newItems);
    } else {
      const newItems = returnItems.filter((_, i) => i !== index);
      setReturnItems(newItems);
    }
  };

  // Handle update item return quantity
  const handleUpdateReturnQuantity = (index, quantity) => {
    const newItems = [...returnItems];
    const item = newItems[index];

    if (quantity < 0) return;

    // For invoice items, check against original quantity
    if (isFromInvoice && item.quantity && quantity > item.quantity) {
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
                      {/* Order Code Display */}
                      {isFromInvoice && (
                        <Grid item size={{ xs: 12, sm: 6 }}>
                          <Controller
                            name="code"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                fullWidth
                                label="Mã đơn hàng"
                                disabled
                                sx={{ '& .MuiInputBase-input.Mui-disabled': { color: theme.palette.primary.main, fontWeight: 600 } }}
                              />
                            )}
                          />
                        </Grid>
                      )}

                      {/* Employee Selection */}
                      <Grid item size={{ xs: 12, sm: isFromInvoice ? 6 : 12 }}>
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
                                      {option.code} - {option.position?.name || 'Không có vị trí'}
                                    </Typography>
                                  </Stack>
                                </Box>
                              )}
                            />
                          )}
                        />
                      </Grid>

                      {/* Supplier Selection */}
                      <Grid item size={{ xs: 12, sm: isFromInvoice ? 6 : 12 }}>
                        <Controller
                          name="supplierId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              {...field}
                              options={suppliers}
                              getOptionLabel={(option) => 
                                typeof option === 'object' 
                                  ? `${option.name} (${option.code})`
                                  : ''
                              }
                              isOptionEqualToValue={(option, value) => option.id === value}
                              loading={suppliersLoading}
                              onChange={(event, newValue) => field.onChange(newValue?.id || null)}
                              value={suppliers.find(sup => sup.id === field.value) || null}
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
                                        {suppliersLoading ? <CircularProgress color="inherit" size={20} /> : null}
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
                                      {option.code} - {option.type || 'Không phân loại'} - {option.address || 'Chưa có địa chỉ'}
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
                        disabled={Boolean(invoice)} // Disable search when returning from invoice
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
                      {!isFromInvoice && goodsSearchResults.length > 0 && (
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

                      {!isFromInvoice && goodsSearchTerm.trim().length >= 2 && goodsSearchResults.length === 0 && !goodsSearchLoading && (
                        <Paper elevation={2} sx={{ mt: 1, p: 2, textAlign: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Không tìm thấy sản phẩm nào
                          </Typography>
                        </Paper>
                      )}
                    </Box>

                    {invoice && (
                      <Typography variant="body2" color="text.secondary">
                        Hóa đơn: <strong>{invoice.code}</strong> - Nợ: <strong style={{ color: theme.palette.error.main }}>13,970,000</strong>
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
                            <Grid item size={1}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRemoveItem(index)}
                              >
                                <Trash variant="Bold" />
                              </IconButton>
                            </Grid>
                            <Grid item size={4}>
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
                            <Grid item size={2}>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateReturnQuantity(index, (item.returnQuantity || 0) - 1)}
                                  disabled={!item.isReturnable}
                                >
                                  <Minus />
                                </IconButton>
                                <TextField
                                  size="small"
                                  type="number"
                                  value={item.returnQuantity || 0}
                                  onChange={(e) => handleUpdateReturnQuantity(index, parseInt(e.target.value) || 0)}
                                  disabled={!item.isReturnable}
                                  sx={{ width: 60 }}
                                  inputProps={{ min: 0, style: { textAlign: 'center' } }}
                                />
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateReturnQuantity(index, (item.returnQuantity || 0) + 1)}
                                  disabled={!item.isReturnable}
                                >
                                  <Add />
                                </IconButton>
                              </Stack>
                              {invoice && (
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                  / {item.quantity}
                                </Typography>
                              )}
                            </Grid>
                            <Grid item size={2}>
                              <Typography variant="body2" align="right">
                                <NumericFormat
                                  value={item.salePrice}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                />
                              </Typography>
                            </Grid>
                            <Grid item size={2}>
                              <Typography variant="body2" align="right" fontWeight={600}>
                                <NumericFormat
                                  value={item.returnTotalPrice || 0}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                />
                              </Typography>
                            </Grid>
                          </Grid>
                        </Paper>
                      ))}

                      {returnItems.length === 0 && (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                          <Typography color="text.secondary">
                            {invoice ? 'Không có sản phẩm trong hóa đơn' : 'Tìm kiếm sản phẩm để thêm vào phiếu trả hàng'}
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
                        <Money size={18} />
                        Công nợ khách hàng
                      </Stack>
                    </Typography>

                    <Grid container spacing={1}>
                      {/* Store Debt Card - Compact */}
                      <Grid item size={6}>
                        <Card sx={{ 
                          background: `linear-gradient(135deg, ${theme.palette.primary.lighter} 0%, ${theme.palette.primary.light}20 100%)`,
                          p: 1
                        }}>
                          <CardContent sx={{ p: '8px !important' }}>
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

                      {/* Employee Debt Card - Compact */}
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
                    </Grid>
                  </Paper>

                  {/* Return Financial Summary - Compact */}
                  <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'divider', flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <TruckFast size={18} />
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

                      {/* Cần trả khách */}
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
                        bgcolor: 'error.main',
                        '&:hover': {
                          bgcolor: 'error.dark'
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
