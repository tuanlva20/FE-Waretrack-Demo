import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';

// material-ui
import AppBar from '@mui/material/AppBar';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Slide from '@mui/material/Slide';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { forwardRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';
import * as yup from 'yup';

// project-imports
import { getCategoriesList, getGoodsList } from 'api/goods';
import {
  createOrder,
  formatOrderForAPI,
  getCustomersList,
  getPriceTablesList,
  getUsersList,
  updateOrder,
  validateOrderData
} from 'api/order';
import { openSnackbar } from 'api/snackbar';
import { ORDER_STATUS, SALES_CHANNEL } from 'types/order';
import { parseApiError } from 'utils/errorHandler';
import CustomerFormDialog from './CustomerFormDialog';

// assets
import {
  Add,
  ArrowDown2,
  CloseCircle,
  Home2,
  Location,
  Minus,
  Money,
  MoneyChange,
  Refresh,
  Save2,
  SearchNormal1,
  Trash,
  TruckFast,
  User
} from 'iconsax-reactjs';

// ==============================|| TRANSITION ||============================== //

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

// ==============================|| ORDER DIALOG ||============================== //

// Validation schema
const orderFormSchema = yup.object().shape({
  code: yup.string(),
  status: yup.string().required('Trạng thái là bắt buộc'),
  expectedDeliveryDate: yup.date(),
  notes: yup.string(),
  salesChannel: yup.string().required('Kênh bán là bắt buộc'),
  customerId: yup.number().required('Khách hàng là bắt buộc'),
  receiverId: yup.number().required('Người nhận đặt là bắt buộc'),
  creatorId: yup.number().required('Người tạo là bắt buộc'),
  priceTable: yup.string().required('Bảng giá là bắt buộc'),
  discountAmount: yup.number().min(0, 'Giảm giá không được âm'),
  paidAmount: yup.number().min(0, 'Số tiền đã trả không được âm'),
  customerPaidAmount: yup.number().min(0, 'Số tiền khách trả không được âm'),
  codAmount: yup.number().min(0, 'Số tiền thu hộ không được âm'),
  promotionAmount: yup.number().min(0, 'Số tiền khuyến mãi không được âm'),
  promotionNotes: yup.string()
});

const defaultOrderFormValues = {
  code: '',
  status: ORDER_STATUS.TEMPORARY,
  expectedDeliveryDate: new Date(),
  notes: '',
  salesChannel: SALES_CHANNEL.QUICK_SALE,
  customerId: null,
  receiverId: null,
  creatorId: null,
  priceTable: 'Bảng giá chung',
  discountAmount: 0,
  paidAmount: 0,
  customerPaidAmount: 0,
  codAmount: 0,
  promotionAmount: 0,
  promotionNotes: '',
  items: []
};

export default function OrderDialog({ open, onClose, editData = null }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCustomerDialog, setShowCustomerDialog] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [goodsSearchTerm, setGoodsSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Data states
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const [priceTables, setPriceTables] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [goodsSearchResults, setGoodsSearchResults] = useState([]);
  const [goodsSearchLoading, setGoodsSearchLoading] = useState(false);

  const isEdit = Boolean(editData);
  const dialogTitle = isEdit ? 'Sửa đơn hàng' : 'Tạo đơn hàng mới';

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(orderFormSchema),
    defaultValues: defaultOrderFormValues,
    mode: 'onBlur'
  });

  // Watch form values
  const watchedValues = watch();

  // Load data on mount
  useEffect(() => {
    if (open) {
      const loadData = async () => {
        try {
          const [customersData, usersData, priceTablesData, categoriesData] = await Promise.all([
            getCustomersList(),
            getUsersList(),
            getPriceTablesList(),
            getCategoriesList()
          ]);
          setCustomers(customersData);
          setUsers(usersData);
          setPriceTables(priceTablesData);
          setCategories(categoriesData);
          
          // Load initial goods for display (20 items)
          const goodsResponse = await getGoodsList({ 
            page: 1, 
            pageSize: 20,
            sortBy: 'createdAt',
            sortDirection: 'desc'
          });
          setGoodsSearchResults(goodsResponse.goods || []);
        } catch (error) {
          console.error('Error loading data:', error);
          // Use mock data for development
          setCustomers([
            { id: 1, code: 'TH-HHUDD', name: 'HÀ HUY - ĐẮK ĐOA', phone: '0123456789', address: 'Đắk Đoa, Gia Lai' },
            { id: 2, code: 'KIM-LOAN', name: 'KIM LOAN - ĐẮK ĐOA', phone: '0987654321', address: 'Đắk Đoa, Gia Lai' }
          ]);
          setUsers([
            { id: 1, name: 'ĐÔNG - XE HUYỆN (81A - 012.58)', code: 'DONG001' },
            { id: 2, name: 'PHƯƠNG - ONE ONE (0972.963.844)', code: 'PHUONG001' }
          ]);
          setPriceTables([
            { id: 1, name: 'Bảng giá chung', isDefault: true }
          ]);
          setCategories([
            { id: 1, name: 'Bánh kẹo' },
            { id: 2, name: 'Nước giải khát' },
            { id: 3, name: 'Thực phẩm khô' }
          ]);
          
          // Mock goods data
          setGoodsSearchResults([
            { id: 1, code: 'AH-TD90', name: 'Thạch dừa anh hồng 90g (16g6c/Th)', salePrice: 25500, stock: 100 },
            { id: 2, code: 'TT-240', name: 'Đậu phộng 240g (24Hũ/Th)', salePrice: 1056000, stock: 50 },
            { id: 3, code: 'O-PM118', name: 'Bánh gạo phô mai ngô 118g (20g/Th)', salePrice: 442000, stock: 75 },
            { id: 4, code: 'O-IC120', name: 'Bánh gạo Ichi mini 120g vì cay (20g/Th)', salePrice: 380000, stock: 30 },
            { id: 5, code: 'BM-120', name: 'Bánh mochi 120g (24g/Th)', salePrice: 864000, stock: 40 },
            { id: 6, code: 'KT-120', name: 'Keo trái cây 120g (24g/Th)', salePrice: 384000, stock: 60 },
            { id: 7, code: 'BP-200', name: 'Bánh phồng 200g (24Hộp/Th)', salePrice: 1188000, stock: 25 },
            { id: 8, code: 'BD-180', name: 'Bánh dừa nướng 180g (12g/Th)', salePrice: 576000, stock: 35 },
            { id: 9, code: 'PC-54', name: 'Bánh Ốc quế Pocoro 54g (20h/Th)', salePrice: 860000, stock: 45 },
            { id: 10, code: 'ZK-264', name: 'Bánh Zeus kẹp kem 264g (12g/Th)', salePrice: 768000, stock: 55 },
            { id: 11, code: 'TD-150', name: 'Thạch dừa anh hồng 150g (12g/Th)', salePrice: 35400, stock: 20 },
            { id: 12, code: 'DN-100', name: 'Donut 10 vị scoola (10h/Th)', salePrice: 423000, stock: 80 }
          ]);
        }
      };
      loadData();
    }
  }, [open]);

  // Reset form when dialog opens/closes or edit data changes
  useEffect(() => {
    if (open) {
      if (isEdit && editData) {
        // Populate form with edit data
        Object.keys(editData).forEach(key => {
          if (key in defaultOrderFormValues) {
            setValue(key, editData[key], { shouldValidate: true, shouldDirty: true });
          }
        });
        setOrderItems(editData.items || []);
      } else {
        // Reset to default values for new order
        reset(defaultOrderFormValues);
        setOrderItems([]);
      }
    }
  }, [open, isEdit, editData, reset, setValue]);

  const handleClose = () => {
    reset(defaultOrderFormValues);
    setOrderItems([]);
    setGoodsSearchResults([]);
    setGoodsSearchTerm('');
    setActiveTab(0);
    setIsSubmitting(false);
    setShowCustomerDialog(false);
    onClose();
  };

  // Debounce timer ref
  const searchTimerRef = useRef(null);

  // Handle goods search with debounce
  const handleGoodsSearch = async (searchTerm, categoryId = selectedCategory) => {
    // Clear previous timer
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    if (!searchTerm || searchTerm.length === 0) {
      // Load default goods when search is empty
      setGoodsSearchLoading(true);
      try {
        const goodsResponse = await getGoodsList({ 
          page: 1, 
          pageSize: 20,
          categoryId: categoryId !== 'all' ? categoryId : undefined,
          sortBy: 'createdAt',
          sortDirection: 'desc'
        });
        setGoodsSearchResults(goodsResponse.goods || []);
      } catch (error) {
        console.error('Error loading goods:', error);
      } finally {
        setGoodsSearchLoading(false);
      }
      return;
    }

    if (searchTerm.length < 2) {
      return;
    }

    // Set loading immediately for UX feedback
    setGoodsSearchLoading(true);

    // Debounce the search - wait 500ms after user stops typing
    searchTimerRef.current = setTimeout(async () => {
      try {
        const goodsResponse = await getGoodsList({ 
          page: 1, 
          pageSize: 20,
          search: searchTerm,
          categoryId: categoryId !== 'all' ? categoryId : undefined,
          sortBy: 'createdAt',
          sortDirection: 'desc'
        });
        setGoodsSearchResults(goodsResponse.goods || []);
      } catch (error) {
        console.error('Error searching goods:', error);
        // Filter mock data if available
        const filtered = goodsSearchResults.filter(g => 
          g.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          g.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setGoodsSearchResults(filtered);
      } finally {
        setGoodsSearchLoading(false);
      }
    }, 500);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  // Handle add item to order
  const handleAddItem = (goods) => {
    const existingItemIndex = orderItems.findIndex(item => item.goodsId === goods.id);
    
    if (existingItemIndex >= 0) {
      // Update quantity if item already exists
      const newItems = [...orderItems];
      newItems[existingItemIndex].quantity += 1;
      newItems[existingItemIndex].totalPrice = newItems[existingItemIndex].quantity * newItems[existingItemIndex].salePrice;
      setOrderItems(newItems);
    } else {
      // Add new item
      const newItem = {
        goodsId: goods.id,
        goodsCode: goods.code,
        goodsName: goods.name,
        quantity: 1,
        unitPrice: goods.salePrice || goods.costPrice || 0,
        discount: 0,
        salePrice: goods.salePrice || goods.costPrice || 0,
        totalPrice: goods.salePrice || goods.costPrice || 0,
        unitName: goods.unitName || 'Thùng',
        isPromotion: false,
        stock: goods.stock || 0
      };
      setOrderItems([...orderItems, newItem]);
    }
    
  };

  // Handle remove item from order
  const handleRemoveItem = (index) => {
    const newItems = orderItems.filter((_, i) => i !== index);
    setOrderItems(newItems);
  };

  // Handle update item quantity
  const handleUpdateItemQuantity = (index, quantity) => {
    if (quantity <= 0) {
      handleRemoveItem(index);
      return;
    }

    const newItems = [...orderItems];
    newItems[index].quantity = quantity;
    newItems[index].totalPrice = quantity * newItems[index].salePrice;
    setOrderItems(newItems);
  };

  // Helper function to parse VND currency with comma separator
  const parseVNDAmount = (value) => {
    if (!value) return 0;
    
    // Convert to string and remove commas
    const cleanValue = String(value).replace(/,/g, '');
    
    // Parse as float
    const parsed = parseFloat(cleanValue);
    
    // Return 0 if invalid
    return isNaN(parsed) ? 0 : parsed;
  };

  // Calculate totals
  const calculateTotals = () => {
    const totalQuantity = orderItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Parse VND amounts correctly (remove commas before parsing)
    const promotionAmount = parseVNDAmount(watchedValues.promotionAmount);
    const discountAmount = parseVNDAmount(watchedValues.discountAmount);
    const customerPaidAmount = parseVNDAmount(watchedValues.customerPaidAmount);
    const codAmount = parseVNDAmount(watchedValues.codAmount);
    
    const finalTotal = Math.max(0, totalAmount - discountAmount - promotionAmount);
    const changeAmount = customerPaidAmount - finalTotal;
    
    
    return {
      totalQuantity,
      totalAmount,
      promotionAmount,
      finalTotal,
      customerPaidAmount,
      codAmount,
      changeAmount,
      isDebt: customerPaidAmount < finalTotal && finalTotal > 0 // Công nợ khi khách trả ít hơn số tiền cần trả
    };
  };

  const totals = calculateTotals();




  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      // Validate order data
      const orderData = {
        ...data,
        items: orderItems
      };
      
      const validation = validateOrderData(orderData);
      if (!validation.isValid) {
        openSnackbar({
          open: true,
          message: validation.errors.join(', '),
          variant: 'alert',
          alert: { color: 'error' }
        });
        return;
      }

      // Format data for API
      const formattedData = formatOrderForAPI(orderData);
      
      let result;
      if (isEdit) {
        result = await updateOrder(editData.id, formattedData);
      } else {
        result = await createOrder(formattedData);
      }

      // Show success message
      openSnackbar({
        open: true,
        message: `${isEdit ? 'Cập nhật' : 'Tạo'} đơn hàng thành công`,
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Close dialog and refresh parent data
      handleClose();
      if (onClose) onClose(true);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi ${isEdit ? 'cập nhật' : 'tạo'} đơn hàng: ${parsedError.message}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error saving order:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomerSuccess = (newCustomer) => {
    setCustomers(prev => [...prev, newCustomer]);
    setShowCustomerDialog(false);
  };

  // Common onChange handler for auto-append 3 zeros
  const handleAmountChange = (e, field) => {
    const rawValue = e.target.value.replace(/,/g, '');
    const numericValue = parseFloat(rawValue) || 0;
    
    if (numericValue > 0 && numericValue < 1000 && Number.isInteger(numericValue)) {
      const finalValue = numericValue * 1000;
      field.onChange(finalValue);
    } else {
      field.onChange(numericValue);
    }
  };

  // Common onFocus handler for clearing zero
  const handleAmountFocus = (e, field) => {
    if (field.value === 0) {
      e.target.select();
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog
        fullScreen
        open={open}
        onClose={handleClose}
        slots={{ transition: Transition }}
        aria-labelledby="order-dialog-title"
      >
        {/* AppBar Header */}
        <AppBar sx={{ position: 'relative' }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
              <CloseCircle />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1, textTransform: 'capitalize' }} variant="h5">
              {dialogTitle}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                color="inherit"
                startIcon={<Save2 />}
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting || orderItems.length === 0}
              >
                {isMobile ? 'Lưu' : 'Lưu'}
              </Button>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Main Content - Responsive Layout */}
        <Box sx={{ 
          display: 'flex', 
          height: 'calc(100vh - 64px)', 
          overflow: isMobile ? 'auto' : 'hidden',
          WebkitOverflowScrolling: isMobile ? 'touch' : 'auto',
          flexDirection: isMobile ? 'column' : 'row'
        }}>
          
          {/* LEFT COLUMN - Goods List */}
          <Box sx={{ 
            flex: isMobile ? 'none' : '1 1 60%', 
            borderRight: isMobile ? 0 : 1, 
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minHeight: isMobile ? 'auto' : '100%'
          }}>
            {/* Search Bar */}
            <Box sx={{ p: isMobile ? 1.5 : 2, borderBottom: 1, borderColor: 'divider' }}>
              <TextField
                fullWidth
                size={isMobile ? "medium" : "small"}
                placeholder="Tìm hàng hóa (F3)"
                value={goodsSearchTerm}
                onChange={(e) => {
                  setGoodsSearchTerm(e.target.value);
                  handleGoodsSearch(e.target.value);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchNormal1 size={isMobile ? 24 : 20} />
                    </InputAdornment>
                  ),
                  endAdornment: goodsSearchLoading ? (
                    <InputAdornment position="end">
                      <CircularProgress size={20} />
                    </InputAdornment>
                  ) : null
                }}
                sx={isMobile ? {
                  '& .MuiOutlinedInput-root': {
                    fontSize: '1rem'
                  }
                } : {}}
              />
            </Box>

            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={activeTab}
                onChange={(e, newValue) => setActiveTab(newValue)}
                variant="fullWidth"
                sx={isMobile ? {
                  '& .MuiTab-root': {
                    fontSize: '1rem',
                    minHeight: 56,
                    fontWeight: 600
                  }
                } : {}}
              >
                <Tab 
                  icon={<Home2 size={20} />} 
                  iconPosition="start"
                  label="Bán thường" 
                />
                <Tab 
                  icon={<TruckFast size={20} />} 
                  iconPosition="start"
                  label="Bán giao hàng" 
                />
              </Tabs>
            </Box>

            {/* Filter Bar */}
            <Box sx={{ p: isMobile ? 1.5 : 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <FormControl size={isMobile ? "medium" : "small"} sx={{ minWidth: isMobile ? 140 : 120 }}>
                  <Select
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      handleGoodsSearch(goodsSearchTerm, e.target.value);
                    }}
                    displayEmpty
                  >
                    <MenuItem value="all">Tất cả loại hàng</MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <IconButton
                  size={isMobile ? "medium" : "small"}
                  onClick={() => {
                    setSelectedCategory('all');
                    setGoodsSearchTerm('');
                    handleGoodsSearch('', 'all');
                  }}
                  sx={{ 
                    bgcolor: 'background.paper',
                    '&:hover': { bgcolor: 'primary.lighter' }
                  }}
                  title="Làm mới"
                >
                  <Refresh size={isMobile ? 20 : 18} />
                </IconButton>
              </Stack>
            </Box>

            {/* Goods Grid */}
            <Box sx={{ 
              flex: 1, 
              overflow: 'auto',
              overflowY: 'scroll',
              WebkitOverflowScrolling: 'touch', // Smooth scroll on iOS
              p: isMobile ? 1 : 2,
              bgcolor: 'grey.50',
              position: 'relative'
            }}>
              {goodsSearchLoading ? (
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  height: '100%',
                  minHeight: 200
                }}>
                  <CircularProgress />
                </Box>
              ) : goodsSearchResults.length > 0 ? (
                <Grid container spacing={isMobile ? 1 : 1.5}>
                  {goodsSearchResults.map((goods) => (
                    <Grid 
                      key={goods.id} 
                      size={{ 
                        xs: 6,   // 2 columns on mobile
                        sm: 6,   // 2 columns on small tablets
                        md: isTablet ? 6 : 4,  // 2 cols on tablet, 3 on desktop
                        lg: 3 
                      }}
                    >
                      <Card 
                        sx={{ 
                          height: '100%',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          '&:hover': { 
                            boxShadow: 4,
                            transform: isMobile ? 'none' : 'translateY(-2px)'
                          },
                          '&:active': isMobile ? {
                            bgcolor: 'action.selected'
                          } : {}
                        }}
                      >
                        <CardActionArea onClick={() => handleAddItem(goods)}>
                          <CardContent sx={{ p: isMobile ? 1.25 : 1.5 }}>
                            <Typography 
                              variant="subtitle2"
                              sx={{ 
                                fontWeight: 600, 
                                mb: 0.5,
                                fontSize: isMobile ? '0.813rem' : '0.875rem'
                              }}
                            >
                              {goods.code}
                            </Typography>
                            <Typography 
                              variant="body2"
                              sx={{ 
                                mb: 1,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                minHeight: isMobile ? 36 : 40,
                                fontSize: isMobile ? '0.75rem' : '0.875rem',
                                lineHeight: isMobile ? 1.3 : 1.43
                              }}
                            >
                              {goods.name}
                            </Typography>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={0.5}>
                              <Typography 
                                variant={isMobile ? "subtitle1" : "h6"} 
                                color="primary" 
                                sx={{ 
                                  fontWeight: 700,
                                  fontSize: isMobile ? '0.875rem' : '1rem'
                                }}
                              >
                                <NumericFormat
                                  value={goods.salePrice || 0}
                                  displayType="text"
                                  thousandSeparator=","
                                />
                              </Typography>
                              <Chip 
                                label={`Tồn: ${goods.stock || 0}`}
                                size="small"
                                color={goods.stock > 0 ? 'success' : 'error'}
                                variant="outlined"
                                sx={isMobile ? {
                                  height: 20,
                                  fontSize: '0.688rem',
                                  '& .MuiChip-label': {
                                    px: 0.75
                                  }
                                } : {}}
                              />
                            </Stack>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  height: '100%',
                  color: 'text.secondary'
                }}>
                  <Typography variant="body2">
                    {goodsSearchTerm ? 'Không tìm thấy sản phẩm' : 'Nhập từ khóa để tìm kiếm sản phẩm'}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Pagination */}
            <Box sx={{ 
              p: 1.5, 
              borderTop: 1, 
              borderColor: 'divider',
              bgcolor: 'background.paper',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <Typography variant="caption" color="text.secondary">
                1/32
              </Typography>
              <Stack direction="row" spacing={1}>
                <IconButton size="small"><ArrowDown2 style={{ transform: 'rotate(90deg)' }} size={16} /></IconButton>
                <IconButton size="small"><ArrowDown2 style={{ transform: 'rotate(-90deg)' }} size={16} /></IconButton>
              </Stack>
            </Box>
          </Box>

          {/* RIGHT COLUMN - Order Details */}
          <Box sx={{ 
            flex: isMobile ? 'none' : '1 1 40%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
            WebkitOverflowScrolling: 'touch',
            maxHeight: isMobile ? 'none' : '100%',
            minHeight: isMobile ? 'auto' : '100%'
          }}>
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
              
              {/* Order Info Header */}
              <Box sx={{ 
                p: isMobile ? 1.5 : 2, 
                borderBottom: 1, 
                borderColor: 'divider',
                flexShrink: 0
              }}>
                <Stack spacing={isMobile ? 1.5 : 2}>
                  {/* Order Code & Date */}
                  <Stack direction="row" spacing={isMobile ? 1 : 2}>
                    <Box sx={{ flex: 1 }}>
                      <Typography 
                        variant={isMobile ? "body2" : "caption"} 
                        color="text.secondary" 
                        sx={{ mb: 0.5, display: 'block' }}
                      >
                        Mã đặt hàng
                      </Typography>
                      <Controller
                        name="code"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            size={isMobile ? "medium" : "small"}
                            placeholder="Tự động tạo"
                            disabled
                          />
                        )}
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography 
                        variant={isMobile ? "body2" : "caption"} 
                        color="text.secondary" 
                        sx={{ mb: 0.5, display: 'block' }}
                      >
                        Thời gian
                      </Typography>
                      <TextField
                        fullWidth
                        size={isMobile ? "medium" : "small"}
                        value={new Date().toLocaleString('vi-VN')}
                        disabled
                      />
                    </Box>
                  </Stack>

                  {/* Tab 0: Bán thường - Nhân viên tự nhận hàng */}
                  {activeTab === 0 && (
                    <>
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                          <User size={16} />
                          <Typography variant="caption" color="text.secondary">
                            Nhân viên nhận hàng <span style={{ color: 'red' }}>*</span>
                          </Typography>
                        </Stack>
                        <Controller
                          name="receiverId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size={isMobile ? "medium" : "small"}
                              options={users}
                              getOptionLabel={(option) => option.name || ''}
                              value={users.find(u => u.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  size={isMobile ? "medium" : "small"}
                                  placeholder="Chọn nhân viên"
                                  error={!!errors.receiverId}
                                />
                              )}
                            />
                          )}
                        />
                      </Box>
                    </>
                  )}

                  {/* Tab 1: Bán giao hàng - Có khách hàng và địa chỉ */}
                  {activeTab === 1 && (
                    <>
                      {/* Customer Selection */}
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                          <User size={16} />
                          <Typography variant="caption" color="text.secondary">
                            Tên người nhận <span style={{ color: 'red' }}>*</span>
                          </Typography>
                        </Stack>
                        <Controller
                          name="customerId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={customers}
                              getOptionLabel={(option) => option.name || ''}
                              value={customers.find(c => c.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  size="small"
                                  placeholder="Chọn khách hàng"
                                  error={!!errors.customerId}
                                />
                              )}
                            />
                          )}
                        />
                      </Box>

                      {/* Phone */}
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Số điện thoại"
                        value={customers.find(c => c.id === watchedValues.customerId)?.phone || ''}
                        disabled
                      />

                      {/* Delivery Address Selection */}
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                          <Location size={16} />
                          <Typography variant="caption" color="text.secondary">
                            Địa chỉ giao hàng
                          </Typography>
                        </Stack>
                        <Autocomplete
                          size="small"
                          options={[
                            'Lạc Long Quân, Phường Thắng Lợi, Thành phố Pleiku, Gia Lai'
                          ]}
                          value="Lạc Long Quân, Phường Thắng Lợi, Thành phố Pleiku, Gia Lai"
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              placeholder="Chọn địa chỉ"
                            />
                          )}
                        />
                      </Box>

                      {/* Address Detail */}
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Địa chỉ chi tiết (Số nhà, ngõ, đường)"
                      />

                      {/* Location Fields */}
                      <Stack direction="row" spacing={1}>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Tỉnh/TP - Quận/Huyện"
                        />
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Phường/Xã"
                        />
                      </Stack>

                      {/* Note for delivery */}
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Ghi chú cho ta"
                        multiline
                        rows={2}
                      />
                    </>
                  )}
                </Stack>
              </Box>

              {/* Order Items List */}
              <Box sx={{ 
                flex: 1, 
                display: 'flex',
                flexDirection: 'column'
              }}>
                {/* Items Section - Optimized for more products */}
                <Box sx={{ 
                  p: isMobile ? 1 : 1.5, 
                  bgcolor: 'grey.50', 
                  minHeight: 200,
                  maxHeight: '60vh', // Giới hạn chiều cao để tránh chiếm quá nhiều không gian
                  overflow: 'auto'
                }}>
                  {orderItems.length === 0 ? (
                    <Box sx={{ 
                      textAlign: 'center', 
                      py: isMobile ? 4 : 3, 
                      color: 'text.secondary'
                    }}>
                      <Typography 
                        variant={isMobile ? "body2" : "subtitle2"} 
                        sx={{ mb: 0.5, fontWeight: 600 }}
                      >
                        Danh sách sản phẩm
                      </Typography>
                      <Typography variant={isMobile ? "body2" : "caption"}>
                        Chưa có sản phẩm nào
                      </Typography>
                    </Box>
                  ) : (
                    <Stack spacing={0.5}>
                      <Typography 
                        variant={isMobile ? "body2" : "subtitle2"} 
                        sx={{ mb: 0.5, fontWeight: 600, fontSize: isMobile ? '0.875rem' : '0.875rem' }}
                      >
                        Danh sách sản phẩm ({orderItems.length})
                      </Typography>
                      {orderItems.map((item, index) => (
                        <Paper 
                          key={index} 
                          sx={{ 
                            p: isMobile ? 1 : 1,
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                            '&:hover': {
                              borderColor: 'primary.main',
                              boxShadow: 1
                            }
                          }}
                        >
                          {/* Compact Layout - All info in one row */}
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ minHeight: 48 }}>
                            {/* Product Info - Left side */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.25 }}>
                                <Typography 
                                  variant="caption" 
                                  sx={{ 
                                    fontWeight: 700, 
                                    fontSize: '0.75rem',
                                    color: 'text.primary',
                                    flexShrink: 0
                                  }}
                                >
                                  {item.goodsCode}
                                </Typography>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleRemoveItem(index)}
                                  sx={{ 
                                    p: 0.25,
                                    ml: 0.5,
                                    '&:hover': { bgcolor: 'error.lighter' }
                                  }}
                                >
                                  <Trash size={12} />
                                </IconButton>
                              </Stack>
                              <Typography 
                                variant="caption"
                                color="text.secondary" 
                                sx={{ 
                                  display: 'block',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  lineHeight: 1.2
                                }}
                              >
                                {item.goodsName}
                              </Typography>
                            </Box>

                            {/* Quantity Controls - Center */}
                            <Stack direction="row" spacing={0.25} alignItems="center" sx={{ flexShrink: 0 }}>
                              <IconButton
                                size="small"
                                onClick={() => handleUpdateItemQuantity(index, item.quantity - 1)}
                                sx={{ 
                                  p: 0.25,
                                  minWidth: 24,
                                  height: 24,
                                  bgcolor: 'action.hover',
                                  '&:hover': { bgcolor: 'action.selected' }
                                }}
                              >
                                <Minus size={12} />
                              </IconButton>
                              <TextField
                                type="number"
                                size="small"
                                value={item.quantity}
                                onChange={(e) => handleUpdateItemQuantity(index, parseInt(e.target.value) || 0)}
                                inputProps={{ 
                                  min: 1, 
                                  style: { 
                                    textAlign: 'center',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    padding: '2px 4px'
                                  } 
                                }}
                                sx={{ 
                                  width: 40,
                                  '& .MuiOutlinedInput-root': {
                                    height: 24,
                                    '& input': {
                                      padding: '2px 4px'
                                    }
                                  }
                                }}
                              />
                              <IconButton
                                size="small"
                                onClick={() => handleUpdateItemQuantity(index, item.quantity + 1)}
                                sx={{ 
                                  p: 0.25,
                                  minWidth: 24,
                                  height: 24,
                                  bgcolor: 'action.hover',
                                  '&:hover': { bgcolor: 'action.selected' }
                                }}
                              >
                                <Add size={12} />
                              </IconButton>
                            </Stack>

                            {/* Unit Select - Compact */}
                            <FormControl 
                              size="small" 
                              sx={{ 
                                minWidth: 60,
                                maxWidth: 80,
                                flexShrink: 0
                              }}
                            >
                              <Select
                                value={item.unitName || 'Thùng'}
                                sx={{ 
                                  height: 24,
                                  fontSize: '0.7rem',
                                  '& .MuiOutlinedInput-input': { 
                                    py: 0.25,
                                    px: 0.5
                                  },
                                  '& .MuiSelect-select': {
                                    fontSize: '0.7rem'
                                  }
                                }}
                              >
                                <MenuItem value="Lúc" sx={{ fontSize: '0.7rem' }}>Lúc</MenuItem>
                                <MenuItem value="Thùng" sx={{ fontSize: '0.7rem' }}>Thùng</MenuItem>
                                <MenuItem value="Hộp" sx={{ fontSize: '0.7rem' }}>Hộp</MenuItem>
                                <MenuItem value="Gói" sx={{ fontSize: '0.7rem' }}>Gói</MenuItem>
                              </Select>
                            </FormControl>

                            {/* Price Info - Right side */}
                            <Box sx={{ 
                              textAlign: 'right', 
                              minWidth: 80,
                              flexShrink: 0
                            }}>
                              <Typography 
                                variant="body1" 
                                color="text.secondary" 
                                sx={{ 
                                  display: 'block',
                                  fontSize: '0.75rem',
                                  lineHeight: 1.1
                                }}
                              >
                                {item.quantity} × {item.salePrice?.toLocaleString('vi-VN')} 
                              </Typography>
                              <Typography 
                                variant="caption" 
                                sx={{ 
                                  fontWeight: 700, 
                                  color: 'primary.main',
                                  fontSize: '0.8rem',
                                  lineHeight: 1.1
                                }}
                              >=<> </>
                                <NumericFormat
                                  value={item.totalPrice}
                                  displayType="text"
                                  thousandSeparator=","
                                />
                              </Typography>
                            </Box>
                          </Stack>
                        </Paper>
                      ))}
                    </Stack>
                  )}
                </Box>

                {/* Notes Section - Cải thiện layout */}
                <Box sx={{ 
                  p: isMobile ? 1.5 : 2, 
                  borderTop: 1, 
                  borderColor: 'divider', 
                  bgcolor: 'background.paper',
                  flexShrink: 0,
                  minHeight: isMobile ? 120 : 100,
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <Typography 
                    variant={isMobile ? "body1" : "subtitle2"} 
                    sx={{ mb: 1, fontWeight: 600 }}
                  >
                    Ghi chú đơn hàng
                  </Typography>
                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size={isMobile ? "medium" : "small"}
                        multiline
                        rows={isMobile ? 3 : 3} // Tăng số dòng để dễ nhập
                        placeholder="Nhập ghi chú cho đơn hàng..."
                        sx={{
                          flex: 1,
                          '& .MuiOutlinedInput-root': {
                            fontSize: isMobile ? '1rem' : '0.875rem'
                          }
                        }}
                      />
                    )}
                  />
                </Box>
              </Box>

              {/* Summary Footer */}
              <Box sx={{ 
                p: isMobile ? 1.5 : 2, 
                borderTop: 1, 
                borderColor: 'divider',
                bgcolor: 'background.paper',
                flexShrink: 0
              }}>
                <Stack spacing={isMobile ? 0.75 : 1}>
                  {/* Common Summary */}
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2">Tổng tiền hàng</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      <NumericFormat
                        value={totals.totalAmount}
                        displayType="text"
                        thousandSeparator=","
                      />
                    </Typography>
                  </Stack>

                  {/* Input fields for Tab 0: Bán thường */}
                  {activeTab === 0 && (
                    <>
                      {/* Khuyến mãi input */}
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Typography variant="body2" sx={{ minWidth: 80, fontWeight: 600 }}>
                          Khuyến mãi:
                        </Typography>
                        <Controller
                          name="promotionAmount"
                          control={control}
                          render={({ field }) => (
                            <NumericFormat
                              {...field}
                              customInput={TextField}
                              size="small"
                              placeholder="0"
                              thousandSeparator=","
                              onChange={(e) => handleAmountChange(e, field)}
                              onFocus={(e) => handleAmountFocus(e, field)}
                              value={field.value}
                              sx={{ flex: 1 }}
                            />
                          )}
                        />
                      </Stack>

                      {/* Khách thanh toán input */}
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Typography variant="body2" sx={{ minWidth: 80, fontWeight: 600 }}>
                          Khách trả:
                        </Typography>
                        <Controller
                          name="customerPaidAmount"
                          control={control}
                          render={({ field }) => (
                            <NumericFormat
                              {...field}
                              customInput={TextField}
                              size="small"
                              placeholder="0"
                              thousandSeparator=","
                              onChange={(e) => handleAmountChange(e, field)}
                              onFocus={(e) => handleAmountFocus(e, field)}
                              value={field.value}
                              sx={{ flex: 1 }}
                            />
                          )}
                        />
                      </Stack>
                    </>
                  )}

                  {/* Input fields for Tab 1: Bán giao hàng */}
                  {activeTab === 1 && (
                    <>
                      {/* Khuyến mãi input */}
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Typography variant="body2" sx={{ minWidth: 80, fontWeight: 600 }}>
                          Khuyến mãi:
                        </Typography>
                        <Controller
                          name="promotionAmount"
                          control={control}
                          render={({ field }) => (
                            <NumericFormat
                              {...field}
                              customInput={TextField}
                              size="small"
                              placeholder="0"
                              thousandSeparator=","
                              onChange={(e) => handleAmountChange(e, field)}
                              onFocus={(e) => handleAmountFocus(e, field)}
                              value={field.value}
                              sx={{ flex: 1 }}
                            />
                          )}
                        />
                      </Stack>

                      {/* Khách thanh toán input */}
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Typography variant="body2" sx={{ minWidth: 80, fontWeight: 600 }}>
                          Khách trả:
                        </Typography>
                        <Controller
                          name="customerPaidAmount"
                          control={control}
                          render={({ field }) => (
                            <NumericFormat
                              {...field}
                              customInput={TextField}
                              size="small"
                              placeholder="0"
                              thousandSeparator=","
                              onChange={(e) => handleAmountChange(e, field)}
                              onFocus={(e) => handleAmountFocus(e, field)}
                              value={field.value}
                              sx={{ flex: 1 }}
                            />
                          )}
                        />
                      </Stack>
                    </>
                  )}


                  {/* Số tiền cần trả với alert */}
                  <Divider />
                  <Box sx={{ 
                    p: 1.5, 
                    bgcolor: totals.isDebt ? 'error.lighter' : totals.changeAmount > 0 ? 'success.lighter' : totals.changeAmount === 0 ? 'success.lighter' : 'grey.100',
                    borderRadius: 1,
                    border: 1,
                    borderColor: totals.isDebt ? 'error.main' : totals.changeAmount > 0 ? 'success.main' : totals.changeAmount === 0 ? 'success.main' : 'grey.300'
                  }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        {totals.isDebt ? (
                          <>
                            <Money size={16} />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              Công nợ
                            </Typography>
                          </>
                        ) : totals.changeAmount > 0 ? (
                          <>
                            <MoneyChange size={16} />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              Tiền thừa
                            </Typography>
                          </>
                        ) : totals.changeAmount === 0 ? (
                          <>
                            <Money size={16} />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              Đã thanh toán đủ
                            </Typography>
                          </>
                        ) : (
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Khách cần trả
                          </Typography>
                        )}
                      </Stack>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          fontWeight: 700,
                          color: totals.isDebt ? 'error.main' : totals.changeAmount > 0 ? 'success.main' : totals.changeAmount === 0 ? 'success.main' : 'primary.main'
                        }}
                      >
                        <NumericFormat
                          value={(() => {
                            let displayValue;
                            
                            if (totals.isDebt) {
                              // Công nợ: hiển thị số tiền còn nợ
                              displayValue = Math.abs(totals.changeAmount);
                            } else if (totals.changeAmount > 0) {
                              // Tiền thừa: hiển thị số tiền thừa
                              displayValue = totals.changeAmount;
                            } else if (totals.changeAmount === 0) {
                              // Thanh toán đủ: hiển thị 0
                              displayValue = 0;
                            } else {
                              // Trường hợp khác: hiển thị số tiền cần trả
                              displayValue = totals.finalTotal;
                            }
                            
                            
                            return displayValue;
                          })()}
                          displayType="text"
                          thousandSeparator=","
                          decimalScale={0}
                        />
                      </Typography>
                    </Stack>
                  </Box>

                  {/* Action Button */}
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    sx={{ 
                      mt: isMobile ? 1 : 2,
                      py: isMobile ? 1.25 : 1,
                      fontSize: isMobile ? '1rem' : '1rem',
                      fontWeight: 700
                    }}
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSubmitting || orderItems.length === 0}
                  >
                    ĐẶT HÀNG
                  </Button>
                </Stack>
              </Box>
            </form>
          </Box>
        </Box>

      </Dialog>

      {/* Customer Form Dialog */}
      <CustomerFormDialog
        open={showCustomerDialog}
        onClose={() => setShowCustomerDialog(false)}
        onSuccess={handleCustomerSuccess}
      />
    </LocalizationProvider>
  );
}

OrderDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  editData: PropTypes.object
};