import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';

// hooks
import useAuth from 'hooks/useAuth';

// material-ui
import AppBar from '@mui/material/AppBar';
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
import Tooltip from '@mui/material/Tooltip';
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
  getUsersList,
  updateOrder,
  validateOrderData
} from 'api/order';
import { openSnackbar } from 'api/snackbar';
import { NoteIcon } from 'assets/icons';
import { ORDER_STATUS, SALES_CHANNEL } from 'types/order';
import { getErrorMessage, parseApiError } from 'utils/errorHandler';
import DebtInfoSection from './section/DebtInfoSection';
import DeliveryTab from './tabs/DeliveryTab';
import QuickSaleTab from './tabs/QuickSaleTab';
import UnitSelectionDialog from './UnitSelectionDialog';

// assets
import {
  Add,
  ArrowDown2,
  CloseCircle,
  Home2,
  Minus,
  Money,
  MoneyChange,
  Refresh,
  Save2,
  SearchNormal1,
  Trash,
  TruckFast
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
  customerId: yup.number().nullable(),
  receiverId: yup.number().nullable(),
  creatorId: yup.number().nullable(),
  driverId: yup.number().nullable(),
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
  driverId: null,
  priceTable: 'Bảng giá chung',
  discountAmount: 0,
  paidAmount: 0,
  customerPaidAmount: 0,
  codAmount: 0,
  promotionAmount: 0,
  promotionNotes: '',
  items: []
};

export default function OrderDialog({ open, onClose, editData = null, isProcessMode = false }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const { user } = useAuth();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  const [goodsPagination, setGoodsPagination] = useState({
    total: 0,
    page: 0,
    pageSize: 20,
    totalPages: 0
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [unitDialogOpen, setUnitDialogOpen] = useState(false);
  const [selectedGoodsForUnit, setSelectedGoodsForUnit] = useState(null);
  const [expandedItemNotes, setExpandedItemNotes] = useState({});
  
  // Debt information
  const [debtInfo, setDebtInfo] = useState({
    currentDebt: 2000000,        // Công nợ hiện tại
    debtLimit: 10000000,   // Công nợ cho phép (10 triệu)
    debtType: 'store'      // 'store' hoặc 'employee'
  });

  const isEdit = Boolean(editData);
  const dialogTitle = isProcessMode ? 'Xử lý đơn hàng' : (isEdit ? 'Sửa đơn hàng' : 'Tạo đơn hàng mới');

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

  // Auto-update salesChannel when activeTab changes
  useEffect(() => {
    if (activeTab === 0) {
      setValue('salesChannel', SALES_CHANNEL.QUICK_SALE);
    } else if (activeTab === 1) {
      setValue('salesChannel', SALES_CHANNEL.DELIVERY_SALE);
    }
  }, [activeTab, setValue]);

  // Load data on mount
  useEffect(() => {
    if (open && !isDataLoaded) {
      const loadData = async () => {
        try {
          // Load all required data in parallel (excluding price tables for new orders)
          const [customersData, usersData, categoriesData, goodsResponse] = await Promise.all([
            getCustomersList(),
            getUsersList(),
            getCategoriesList(),
            getGoodsList({ 
              page: 1, 
              pageSize: 20,
              sortBy: 'createdAt',
              sortDirection: 'desc'
            })
          ]);
          
          setCustomers(customersData);
          setUsers(usersData);
          setCategories(categoriesData);
          setGoodsSearchResults(goodsResponse.goods || []);
          setGoodsPagination(goodsResponse.pagination || {
            total: 0,
            page: 0,
            pageSize: 20,
            totalPages: 0
          });
          setCurrentPage(1);
          setIsDataLoaded(true);
          
          // Set default price table for new orders
          setPriceTables([{ id: 1, name: 'Bảng giá chung', isDefault: true }]);
        } catch (error) {
          console.error('Error loading data:', error);
          
          // Show error message to user
          openSnackbar({
            open: true,
            message: 'Lỗi khi tải dữ liệu. Vui lòng thử lại.',
            variant: 'alert',
            alert: { color: 'error' }
          });
          
          // Set empty arrays instead of mock data
          setCustomers([]);
          setUsers([]);
          setCategories([]);
          setGoodsSearchResults([]);
          setGoodsPagination({
            total: 0,
            page: 0,
            pageSize: 20,
            totalPages: 0
          });
          setCurrentPage(1);
          setIsDataLoaded(true); // Mark as loaded even on error to prevent retry loop
          
          // Set default price table even on error
          setPriceTables([{ id: 1, name: 'Bảng giá chung', isDefault: true }]);
        }
      };
      loadData();
    }
  }, [open, isDataLoaded]);

  // Reset form when dialog opens/closes or edit data changes
  useEffect(() => {
    if (open && isDataLoaded) {
      if (isEdit && editData) {
        // Set IDs from nested objects first
        if (editData.receiver?.id) {
          setValue('receiverId', editData.receiver.id);
        }
        if (editData.customer?.id) {
          setValue('customerId', editData.customer.id);
        }
        if (editData.creator?.id) {
          setValue('creatorId', editData.creator.id);
        }
        if (editData.driver?.id) {
          setValue('driverId', editData.driver.id);
        }
        
        // Populate other form fields
        Object.keys(editData).forEach(key => {
          if (key in defaultOrderFormValues && !['receiver', 'customer', 'creator', 'driver'].includes(key)) {
            setValue(key, editData[key]);
          }
        });
        setOrderItems(editData.items || []);
      } else {
        // Reset to default values for new order
        reset(defaultOrderFormValues);
        setOrderItems([]);
        
        // Set creatorId from current user
        if (user && user.id) {
          setValue('creatorId', user.id, { shouldValidate: true });
        }
      }
    }
  }, [open, isEdit, editData, reset, setValue, user, isDataLoaded, users]);

  const handleClose = () => {
    reset(defaultOrderFormValues);
    setOrderItems([]);
    setGoodsSearchResults([]);
    setGoodsSearchTerm('');
    setSelectedCategory('all');
    setGoodsPagination({
      total: 0,
      page: 0,
      pageSize: 20,
      totalPages: 0
    });
    setCurrentPage(1);
    setIsDataLoaded(false);
    setActiveTab(0);
    setIsSubmitting(false);
    onClose();
  };

  // Debounce timer ref
  const searchTimerRef = useRef(null);

  // Handle pagination
  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > goodsPagination.totalPages) return;
    
    setCurrentPage(newPage);
    setGoodsSearchLoading(true);
    
    try {
      const goodsResponse = await getGoodsList({ 
        page: newPage, 
        pageSize: 20,
        search: goodsSearchTerm || undefined,
        categoryId: selectedCategory !== 'all' ? selectedCategory : undefined,
        sortBy: 'createdAt',
        sortDirection: 'desc'
      });
      setGoodsSearchResults(goodsResponse.goods || []);
      setGoodsPagination(goodsResponse.pagination || {
        total: 0,
        page: newPage - 1,
        pageSize: 20,
        totalPages: 0
      });
    } catch (error) {
      console.error('Error loading page:', error);
      setGoodsSearchResults([]);
    } finally {
      setGoodsSearchLoading(false);
    }
  };

  // Handle goods search with debounce
  const handleGoodsSearch = async (searchTerm, categoryId = selectedCategory) => {
    // Clear previous timer
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    // Set loading immediately for UX feedback
    setGoodsSearchLoading(true);
    setCurrentPage(1); // Reset to first page when searching

    // If search term is empty or less than 2 characters, load default goods
    if (!searchTerm || searchTerm.length < 2) {
      try {
        const goodsResponse = await getGoodsList({ 
          page: 1, 
          pageSize: 20,
          categoryId: categoryId !== 'all' ? categoryId : undefined,
          sortBy: 'createdAt',
          sortDirection: 'desc'
        });
        setGoodsSearchResults(goodsResponse.goods || []);
        setGoodsPagination(goodsResponse.pagination || {
          total: 0,
          page: 0,
          pageSize: 20,
          totalPages: 0
        });
      } catch (error) {
        console.error('Error loading goods:', error);
        setGoodsSearchResults([]);
        setGoodsPagination({
          total: 0,
          page: 0,
          pageSize: 20,
          totalPages: 0
        });
      } finally {
        setGoodsSearchLoading(false);
      }
      return;
    }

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
        setGoodsPagination(goodsResponse.pagination || {
          total: 0,
          page: 0,
          pageSize: 20,
          totalPages: 0
        });
        setCurrentPage(1); // Reset to first page after search
      } catch (error) {
        console.error('Error searching goods:', error);
        setGoodsSearchResults([]);
        setGoodsPagination({
          total: 0,
          page: 0,
          pageSize: 20,
          totalPages: 0
        });
        setCurrentPage(1);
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
    // Kiểm tra xem hàng hóa có additionalUnits không
    const hasAdditionalUnits = goods.additionalUnits && goods.additionalUnits.length > 0;
    
    if (hasAdditionalUnits) {
      // Hiển thị dialog để chọn đơn vị
      setSelectedGoodsForUnit(goods);
      setUnitDialogOpen(true);
    } else {
      // Không có additionalUnits, thêm trực tiếp với đơn vị cơ bản
      addItemToOrder(goods, {
        unitId: goods.unitId || 0,
        unitName: goods.unitName || 'Thùng',
        salePrice: goods.salePrice || goods.costPrice || 0,
        conversionRate: 1
      }, 1);
    }
  };

  // Handle confirm unit selection from dialog
  const handleConfirmUnitSelection = (selectedUnits) => {
    if (!selectedGoodsForUnit || !selectedUnits || selectedUnits.length === 0) return;
    
    // Tạo danh sách items mới từ các đơn vị đã chọn
    const newItems = [];
    
    selectedUnits.forEach(unit => {
      const existingItemIndex = orderItems.findIndex(
        item => item.goodsId === selectedGoodsForUnit.id && item.unitId === unit.unitId
      );
      
      if (existingItemIndex >= 0) {
        // Nếu item đã tồn tại, cập nhật số lượng
        const updatedItem = {
          ...orderItems[existingItemIndex],
          quantity: orderItems[existingItemIndex].quantity + unit.quantity
        };
        updatedItem.totalPrice = updatedItem.quantity * updatedItem.salePrice;
        newItems.push({ index: existingItemIndex, item: updatedItem });
      } else {
        // Tạo item mới
        const newItem = {
          goodsId: selectedGoodsForUnit.id,
          goodsCode: selectedGoodsForUnit.code,
          goodsName: selectedGoodsForUnit.name,
          quantity: unit.quantity,
          unitId: unit.unitId,
          unitPrice: unit.salePrice,
          discount: 0,
          salePrice: unit.salePrice,
          totalPrice: unit.salePrice * unit.quantity,
          unitName: unit.unitName,
          conversionRate: unit.conversionRate || 1,
          isPromotion: false,
          stock: selectedGoodsForUnit.stock || 0,
          notes: '',
          availableUnits: [
            {
              unitId: selectedGoodsForUnit.unitId || 0,
              unitName: selectedGoodsForUnit.basicUnitName || selectedGoodsForUnit.unitName || 'Thùng',
              salePrice: selectedGoodsForUnit.salePrice || selectedGoodsForUnit.costPrice || 0,
              conversionRate: 1,
              isBasicUnit: true
            },
            ...(selectedGoodsForUnit.additionalUnits || []).map(u => ({ ...u, isBasicUnit: false }))
          ]
        };
        newItems.push({ index: -1, item: newItem });
      }
    });
    
    // Cập nhật orderItems một lần duy nhất
    setOrderItems(prevItems => {
      const updatedItems = [...prevItems];
      
      newItems.forEach(({ index, item }) => {
        if (index >= 0) {
          // Cập nhật item đã tồn tại
          updatedItems[index] = item;
        } else {
          // Thêm item mới
          updatedItems.push(item);
        }
      });
      
      return updatedItems;
    });
    
    // Đóng dialog
    setUnitDialogOpen(false);
    setSelectedGoodsForUnit(null);
  };

  // Helper function to add item to order with specific unit
  const addItemToOrder = (goods, unit, quantity = 1) => {
    const existingItemIndex = orderItems.findIndex(
      item => item.goodsId === goods.id && item.unitId === unit.unitId
    );
    
    if (existingItemIndex >= 0) {
      // Update quantity if item with same unit already exists
      const newItems = [...orderItems];
      newItems[existingItemIndex].quantity += quantity;
      newItems[existingItemIndex].totalPrice = newItems[existingItemIndex].quantity * newItems[existingItemIndex].salePrice;
      setOrderItems(newItems);
    } else {
      // Add new item
      const newItem = {
        goodsId: goods.id,
        goodsCode: goods.code,
        goodsName: goods.name,
        quantity: quantity,
        unitId: unit.unitId,
        unitPrice: unit.salePrice,
        discount: 0,
        salePrice: unit.salePrice,
        totalPrice: unit.salePrice * quantity,
        unitName: unit.unitName,
        conversionRate: unit.conversionRate || 1,
        isPromotion: false,
        stock: goods.stock || 0,
        notes: '',
        // Lưu thông tin additionalUnits để sử dụng khi thay đổi đơn vị
        availableUnits: [
          {
            unitId: goods.unitId || 0,
            unitName: goods.basicUnitName || goods.unitName || 'Thùng',
            salePrice: goods.salePrice || goods.costPrice || 0,
            conversionRate: 1,
            isBasicUnit: true
          },
          ...(goods.additionalUnits || []).map(u => ({ ...u, isBasicUnit: false }))
        ]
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

  // Handle update item unit
  const handleUpdateItemUnit = (index, newUnitId) => {
    const item = orderItems[index];
    if (!item.availableUnits) return;

    // Tìm thông tin đơn vị mới
    const newUnit = item.availableUnits.find(u => u.unitId === newUnitId);
    if (!newUnit) return;

    // Cập nhật item với đơn vị và giá mới
    const newItems = [...orderItems];
    newItems[index] = {
      ...newItems[index],
      unitId: newUnit.unitId,
      unitName: newUnit.unitName,
      salePrice: newUnit.salePrice,
      unitPrice: newUnit.salePrice,
      conversionRate: newUnit.conversionRate || 1,
      totalPrice: newItems[index].quantity * newUnit.salePrice
    };
    setOrderItems(newItems);
  };

  // Handle update item notes
  const handleUpdateItemNotes = (index, notes) => {
    const newItems = [...orderItems];
    newItems[index].notes = notes;
    setOrderItems(newItems);
  };

  // Handle toggle item notes visibility
  const handleToggleItemNotes = (index) => {
    setExpandedItemNotes(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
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
  
  // Calculate debt information - recalculate when activeTab changes
  const debtInfoCalculated = (() => {
    const finalTotal = totals.finalTotal;
    const newTotalDebt = debtInfo.currentDebt + finalTotal;
    const isDebtExceeded = newTotalDebt > debtInfo.debtLimit;
    
    // Tab 0: Bán thường -> Công nợ nhân viên
    // Tab 1: Bán giao hàng -> Công nợ cửa hàng
    const debtType = activeTab === 0 ? 'employee' : 'store';
    
    return {
      currentDebt: debtInfo.currentDebt,
      debtLimit: debtInfo.debtLimit,
      newTotalDebt,
      isDebtExceeded,
      debtType
    };
  })();




  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      
      // Validate order data
      const orderData = {
        ...data,
        items: orderItems
      };
      
      const validation = validateOrderData(orderData);
      
      if (!validation.isValid) {
        console.error('Validation failed:', validation.errors);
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
      if (isProcessMode) {
        // Process mode: Update order status to "Đang giao hàng"
        const processData = {
          ...formattedData,
          status: ORDER_STATUS.DELIVERING
        };
        result = await updateOrder(editData.id, processData);
      } else if (isEdit) {
        result = await updateOrder(editData.id, formattedData);
      } else {
        result = await createOrder(formattedData);
      }

      // Show success message
      openSnackbar({
        open: true,
        message: isProcessMode ? 'Đơn hàng đã chuyển sang trạng thái giao hàng' : `${isEdit ? 'Cập nhật' : 'Tạo'} đơn hàng thành công`,
        variant: 'alert',
        alert: { color: 'success' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });

      // Close dialog and refresh parent data
      handleClose();
      if (onClose) onClose(true);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      
      console.error('Error in onSubmit:', error);
      console.error('Parsed error:', parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi ${isEdit ? 'cập nhật' : 'tạo'} đơn hàng: ${getErrorMessage(parsedError)}`,
        variant: 'alert',
        alert: { color: 'error' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
    } finally {
      setIsSubmitting(false);
    }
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
                startIcon={isProcessMode ? <TruckFast /> : <Save2 />}
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting || orderItems.length === 0 || debtInfoCalculated.isDebtExceeded || !((activeTab === 0 && watchedValues.receiverId) || (activeTab === 1 && watchedValues.customerId))}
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
                {isProcessMode ? 'Giao hàng' : 'Đặt hàng'}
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
            {/* Search Bar with Filter */}
            <Box sx={{ p: isMobile ? 1.5 : 2, borderBottom: 1, borderColor: 'divider' }}>
              <Stack spacing={1} alignItems="center" direction="row">
                {/* Search Input */}
                <TextField
                  fullWidth
                  size={isMobile ? "medium" : "small"}
                  placeholder="Tìm hàng hóa (F3)"
                  value={goodsSearchTerm}
                  onChange={(e) => {
                    setGoodsSearchTerm(e.target.value);
                    handleGoodsSearch(e.target.value, selectedCategory);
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

                {/* Category Filter */}
                  <FormControl size={isMobile ? "medium" : "small"} sx={{ minWidth: isMobile ? 160 : 140, flex: 1 }}>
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
                    onClick={() => {
                      setSelectedCategory('all');
                      setGoodsSearchTerm('');
                      handleGoodsSearch('', 'all');
                    }}
                    size={isMobile ? "medium" : "small"}
                    sx={{ 
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1,
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'primary.50'
                      }
                    }}
                  >
                    <Refresh size={isMobile ? 20 : 18} />
                  </IconButton>
              </Stack>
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
                {currentPage}/{goodsPagination.totalPages} ({goodsPagination.total} sản phẩm)
              </Typography>
              <Stack direction="row" spacing={1}>
                <IconButton 
                  size="small"
                  disabled={currentPage <= 1 || goodsSearchLoading}
                  onClick={() => handlePageChange(currentPage - 1)}
                  title="Trang trước"
                >
                  <ArrowDown2 style={{ transform: 'rotate(90deg)' }} size={16} />
                </IconButton>
                <IconButton 
                  size="small"
                  disabled={currentPage >= goodsPagination.totalPages || goodsSearchLoading}
                  onClick={() => handlePageChange(currentPage + 1)}
                  title="Trang sau"
                >
                  <ArrowDown2 style={{ transform: 'rotate(-90deg)' }} size={16} />
                </IconButton>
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
                            size={"small"}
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
                        size={"small"}
                        value={new Date().toLocaleString('vi-VN')}
                        disabled
                      />
                    </Box>
                  </Stack>

                  {/* Tab Content */}
                  {activeTab === 0 ? (
                    <QuickSaleTab
                      control={control}
                      users={users}
                      errors={errors}
                      watchedValues={watchedValues}
                      handleAmountChange={handleAmountChange}
                      handleAmountFocus={handleAmountFocus}
                    />
                  ) : (
                    <DeliveryTab
                      control={control}
                      customers={customers}
                      users={users}
                      errors={errors}
                      watchedValues={watchedValues}
                      handleAmountChange={handleAmountChange}
                      handleAmountFocus={handleAmountFocus}
                      setValue={setValue}
                      isProcessMode={isProcessMode}
                    />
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
                                <Tooltip title={expandedItemNotes[index] ? 'Ẩn ghi chú' : 'Thêm ghi chú'} arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleToggleItemNotes(index)}
                                    sx={{ 
                                      p: 0.25,
                                      '&:hover': { bgcolor: 'primary.lighter' }
                                    }}
                                  >
                                    <NoteIcon style={{ width: 14, height: 14, color: expandedItemNotes[index] ? '#1976d2' : 'inherit' }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Xóa sản phẩm" arrow>
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleRemoveItem(index)}
                                    sx={{ 
                                      p: 0.25,
                                      '&:hover': { bgcolor: 'error.lighter' }
                                    }}
                                  >
                                    <Trash size={12} />
                                  </IconButton>
                                </Tooltip>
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
                                    padding: '2px 6px'
                                  } 
                                }}
                                sx={{ 
                                  width: 60,
                                  '& .MuiOutlinedInput-root': {
                                    height: 24,
                                    '& input': {
                                      padding: '2px 6px'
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
                                value={item.unitId || 0}
                                onChange={(e) => handleUpdateItemUnit(index, e.target.value)}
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
                                {item.availableUnits && item.availableUnits.length > 0 ? (
                                  item.availableUnits.map((unit) => (
                                    <MenuItem 
                                      key={unit.unitId} 
                                      value={unit.unitId} 
                                      sx={{ fontSize: '0.7rem' }}
                                    >
                                      {unit.unitName}
                                    </MenuItem>
                                  ))
                                ) : (
                                  <MenuItem value={0} sx={{ fontSize: '0.7rem' }}>
                                    {item.unitName || 'Thùng'}
                                  </MenuItem>
                                )}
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

                          {/* Notes Section for Item - Collapsible */}
                          {expandedItemNotes[index] && (
                            <Box sx={{ mt: 0.75, pt: 0.75, borderTop: '1px solid', borderColor: 'divider' }}>
                              <TextField
                                fullWidth
                                size="small"
                                placeholder="Ghi chú cho sản phẩm này..."
                                value={item.notes || ''}
                                onChange={(e) => handleUpdateItemNotes(index, e.target.value)}
                                multiline
                                rows={2}
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    fontSize: '0.75rem'
                                  },
                                  '& .MuiOutlinedInput-input': {
                                    padding: '6px 8px'
                                  }
                                }}
                              />
                            </Box>
                          )}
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
                  {/* Debt Information - Chỉ hiển thị khi đã chọn người nhận */}
                  {((activeTab === 0 && watchedValues.receiverId) || (activeTab === 1 && watchedValues.customerId)) && (
                    <DebtInfoSection 
                      debtInfo={debtInfoCalculated} 
                      isMobile={isMobile} 
                    />
                  )}
                  
                  <Divider />
                  
                  {/* Common Summary */}
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body1" sx={{ fontWeight: 600 }} textTransform={'uppercase'}>Tổng tiền hàng</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      <NumericFormat
                        value={totals.totalAmount}
                        displayType="text"
                        thousandSeparator=","
                      />
                    </Typography>
                  </Stack>



                  {/* Số tiền cần trả với alert */}
                  <Divider />
                  {/* Chỉ hiển thị alert khi có giao dịch thực tế (không phải trạng thái ban đầu) và không ẩn khi thanh toán đủ */}
                  {(totals.totalAmount > 0 || totals.customerPaidAmount > 0) && !(totals.changeAmount === 0 && totals.customerPaidAmount > 0) ? (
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
                  ) : null}

                  {/* Action Button */}
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    startIcon={isProcessMode ? <TruckFast /> : undefined}
                    sx={{ 
                      mt: isMobile ? 1 : 2,
                      py: isMobile ? 1.25 : 1,
                      fontSize: isMobile ? '1rem' : '1rem',
                      fontWeight: 700
                    }}
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSubmitting || orderItems.length === 0 || debtInfoCalculated.isDebtExceeded || !((activeTab === 0 && watchedValues.receiverId) || (activeTab === 1 && watchedValues.customerId))}
                  >
                    {isProcessMode ? 'GIAO HÀNG' : 'ĐẶT HÀNG'}
                  </Button>
                </Stack>
              </Box>
            </form>
          </Box>
        </Box>

      </Dialog>

      {/* Unit Selection Dialog */}
      <UnitSelectionDialog
        open={unitDialogOpen}
        onClose={() => {
          setUnitDialogOpen(false);
          setSelectedGoodsForUnit(null);
        }}
        goods={selectedGoodsForUnit}
        onConfirm={handleConfirmUnitSelection}
      />

    </LocalizationProvider>
  );
}

OrderDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  editData: PropTypes.object
};