import PropTypes from 'prop-types';
import { useCallback, useEffect, useRef, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import viLocale from 'date-fns/locale/vi';
import { useSnackbar } from 'notistack';
import { NumericFormat } from 'react-number-format';
// project-imports
import { searchGoodsForInventoryCheck } from 'api/goods';
import { createPromotion, updatePromotion } from 'api/promotion';

// assets
import { Add, CloseCircle, Save2, Trash } from 'iconsax-reactjs';

// Helper function to get available units for a goods item
const getAvailableUnits = (goods) => {
  if (!goods) return [];
  
  const units = [];
  
  // Add basic unit (API returns basicUnitName)
  const basicUnitName = goods.basicUnitName || goods.unitName;
  if (basicUnitName) {
    units.push({
      id: 'basic',
      name: basicUnitName,
      conversionRate: 1,
      isBasicUnit: true
    });
  }
  
  // Add additional units from API response (API returns additionalUnits)
  if (goods.additionalUnits && goods.additionalUnits.length > 0) {
    goods.additionalUnits.forEach((unit, idx) => {
      units.push({
        id: String(unit.id || unit.unitId || `additional-${idx}`), // Ensure id is always string
        name: unit.unitName,
        conversionRate: unit.conversionRate || 1,
        salePrice: unit.salePrice,
        isBasicUnit: false
      });
    });
  }
  
  // Fallback: Add converted units (for backward compatibility)
  if (goods.convertedUnits && goods.convertedUnits.length > 0) {
    goods.convertedUnits.forEach((unit) => {
      // Avoid duplicates if already added from additionalUnits
      const existingUnit = units.find(u => u.name === unit.unitName);
      if (!existingUnit) {
        units.push({
          id: String(unit.id || unit.unitId),
          name: unit.unitName,
          conversionRate: unit.conversionRate || 1,
          salePrice: unit.salePrice,
          isBasicUnit: false
        });
      }
    });
  }
  
  return units;
};

// ==============================|| PROMOTION DIALOG ||============================== //

export default function PromotionDialog({ open, onClose, editData }) {
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  
  // Goods search states
  const [goodsList, setGoodsList] = useState([]);
  const [goodsSearchLoading, setGoodsSearchLoading] = useState(false);
  const [goodsInputValue, setGoodsInputValue] = useState('');
  const searchDebounceRef = useRef(null);
  
  // Helper to get last day of current month at 23:59:59
  const getLastDayOfMonth = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  };

  // Form data
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'Hàng hóa',
    promotionType: 'Mua hàng tặng hàng',
    startDate: new Date(),
    endDate: getLastDayOfMonth(),
    status: 'Kích hoạt',
    notes: '',
    selectedGoods: null,
    selectedGoodsQuantity: 1,
    selectedGoodsUnitName: 'basic',
    purchaseItems: [],
    giftItems: [],
    discountItems: [],
    discountValue: 0,
    discountType: 'VND',
    applyToAllQuantity: false
  });

  const [errors, setErrors] = useState({});

  // Clear goods list when dialog closes
  useEffect(() => {
    if (!open) {
      setGoodsList([]);
      setGoodsInputValue('');
    }
  }, [open]);

  // Helper to find unitId from goods based on unitName
  const findUnitIdFromGoods = (goods, unitName) => {
    if (!goods || !unitName) return 'basic';
    
    // Check if it's the basic unit (API returns basicUnitName)
    const basicUnit = goods.basicUnitName || goods.unitName || goods.unit;
    if (basicUnit === unitName) {
      return 'basic';
    }
    
    // Check in additionalUnits (API returns additionalUnits, not convertedUnits)
    if (goods.additionalUnits && goods.additionalUnits.length > 0) {
      const foundUnit = goods.additionalUnits.find(u => u.unitName === unitName);
      if (foundUnit) {
        return String(foundUnit.id || foundUnit.unitId || `additional-${goods.additionalUnits.indexOf(foundUnit)}`);
      }
    }
    
    // Fallback: Check in convertedUnits for backward compatibility
    if (goods.convertedUnits && goods.convertedUnits.length > 0) {
      const foundUnit = goods.convertedUnits.find(u => u.unitName === unitName);
      if (foundUnit) {
        return String(foundUnit.id || foundUnit.unitId);
      }
    }
    
    return 'basic';
  };

  // Helper to map status from API to form value
  const mapStatusToFormValue = (status, isActive) => {
    // If isActive is provided, use it as primary indicator
    if (isActive === false) return 'Chưa áp dụng';
    
    if (!status) return 'Kích hoạt';
    
    // Handle different status formats from API
    const statusMap = {
      'ACTIVE': 'Kích hoạt',
      'INACTIVE': 'Chưa áp dụng',
      'EXPIRED': 'Hết hạn',
      'Hoạt động': 'Kích hoạt', // API returns "Hoạt động"
      'Kích hoạt': 'Kích hoạt',
      'Chưa áp dụng': 'Chưa áp dụng',
      'Hết hạn': 'Hết hạn'
    };
    
    return statusMap[status] || 'Kích hoạt';
  };

  // Load edit data
  useEffect(() => {
    if (editData && open) {
      // Sort items by rowIndex from API (if available), otherwise by id or original order
      const sortByRowIndex = (items) => {
        return [...items].sort((a, b) => {
          // If both have rowIndex, sort by it
          if (a.rowIndex !== null && a.rowIndex !== undefined && 
              b.rowIndex !== null && b.rowIndex !== undefined) {
            return a.rowIndex - b.rowIndex;
          }
          // If only one has rowIndex, prioritize it
          if (a.rowIndex !== null && a.rowIndex !== undefined) return -1;
          if (b.rowIndex !== null && b.rowIndex !== undefined) return 1;
          // Fallback to id or original order
          return (a.id || 0) - (b.id || 0);
        });
      };

      // Sort purchaseItems and giftItems by rowIndex
      const sortedPurchaseItems = sortByRowIndex(editData.purchaseItems || []);
      const sortedGiftItems = sortByRowIndex(editData.giftItems || []);

      // Transform purchaseItems with correct rowIndex and unitId
      const transformedPurchaseItems = sortedPurchaseItems.map((item, index) => {
        const goods = item.goods || null;
        // API returns unitName at item level, fallback to goods.basicUnitName
        const unitName = item.unitName || item.unit || goods?.basicUnitName || goods?.unitName || goods?.unit;
        const unitId = findUnitIdFromGoods(goods, unitName);
        
        return {
          id: item.id || Date.now() + index,
          rowIndex: index, // Use sorted index as rowIndex
          quantity: item.quantity || 1,
          goods: goods,
          unitId: unitId,
          unitName: unitName,
          discountValue: item.discountValue || 0,
          discountType: item.discountType || 'VND'
        };
      });

      // Transform giftItems with correct rowIndex and unitId
      // Each giftItem should match with purchaseItem by sorted index
      const transformedGiftItems = sortedGiftItems.map((item, index) => {
        const goods = item.goods || null;
        // API returns unitName at item level, fallback to goods.basicUnitName
        const unitName = item.unitName || item.unit || goods?.basicUnitName || goods?.unitName || goods?.unit;
        const unitId = findUnitIdFromGoods(goods, unitName);
        
        return {
          id: item.id || Date.now() + 1000 + index,
          rowIndex: index, // Use sorted index as rowIndex to match with purchaseItems
          quantity: item.quantity || 1,
          goods: goods,
          unitId: unitId,
          unitName: unitName
        };
      });

      // Transform discountItems with correct unitId
      const transformedDiscountItems = (editData.discountItems || []).map((item, index) => {
        const goods = item.goods || null;
        const unitName = item.unitName || item.unit || goods?.basicUnitName || goods?.unitName || goods?.unit;
        const unitId = findUnitIdFromGoods(goods, unitName);
        
        return {
          id: item.id || Date.now() + 2000 + index,
          quantity: item.quantity || 1,
          goods: goods,
          unitId: unitId,
          unitName: unitName
        };
      });

      // Handle selectedGoods
      let selectedGoods = editData.selectedGoods || null;
      let selectedGoodsUnitName = editData.selectedGoodsUnitName || 'basic';
      
      // If selectedGoods is an object with goodsId, we need to find the full goods object
      if (selectedGoods && typeof selectedGoods === 'object') {
        selectedGoodsUnitName = selectedGoods.unitName || selectedGoods.unit || 'basic';
      }

      setFormData({
        code: editData.code || '',
        name: editData.name || '',
        type: editData.type || 'Hàng hóa',
        promotionType: editData.promotionType || 'Mua hàng tặng hàng',
        startDate: editData.startDate ? new Date(editData.startDate) : new Date(),
        endDate: editData.endDate ? new Date(editData.endDate) : new Date(),
        status: mapStatusToFormValue(editData.status, editData.isActive),
        notes: editData.notes || '',
        selectedGoods: selectedGoods,
        selectedGoodsQuantity: editData.selectedGoodsQuantity || selectedGoods?.quantity || 1,
        selectedGoodsUnitName: selectedGoodsUnitName,
        purchaseItems: transformedPurchaseItems,
        giftItems: transformedGiftItems,
        discountItems: transformedDiscountItems,
        discountValue: editData.discountValue || 0,
        discountType: editData.discountType || 'VND',
        applyToAllQuantity: editData.applyToAllQuantity || false
      });
    } else if (!editData && open) {
      // Reset form for new promotion
      setFormData({
        code: '',
        name: '',
        type: 'Hàng hóa',
        promotionType: 'Mua hàng tặng hàng',
        startDate: new Date(),
        endDate: getLastDayOfMonth(),
        status: 'Kích hoạt',
        notes: '',
        selectedGoods: null,
        selectedGoodsQuantity: 1,
        selectedGoodsUnitName: 'basic',
        purchaseItems: [],
        giftItems: [],
        discountItems: [],
        discountValue: 0,
        discountType: 'VND',
        applyToAllQuantity: false
      });
    }
  }, [editData, open]);

  // Search goods with debounce
  const searchGoods = useCallback(async (searchValue) => {
    if (!searchValue || searchValue.trim().length < 2) {
      setGoodsList([]);
      return;
    }

    try {
      setGoodsSearchLoading(true);
      const response = await searchGoodsForInventoryCheck(searchValue.trim(), 50);
      setGoodsList(response || []);
    } catch (error) {
      console.error('Error searching goods:', error);
      setGoodsList([]);
    } finally {
      setGoodsSearchLoading(false);
    }
  }, []);

  // Handle goods input change with debounce
  const handleGoodsInputChange = useCallback((event, newInputValue) => {
    setGoodsInputValue(newInputValue);
    
    // Clear previous debounce
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    // Debounce search
    searchDebounceRef.current = setTimeout(() => {
      searchGoods(newInputValue);
    }, 300);
  }, [searchGoods]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Purchase items management
  const addPurchaseItem = () => {
    const newRowIndex = formData.purchaseItems.length;
    setFormData(prev => ({
      ...prev,
      purchaseItems: [
        ...prev.purchaseItems,
        { 
          id: Date.now(), 
          rowIndex: newRowIndex,
          quantity: 1, 
          goods: null, 
          unitId: 'basic', 
          discountValue: 0, 
          discountType: 'VND' 
        }
      ],
      giftItems: [
        ...prev.giftItems,
        {
          id: Date.now() + 1,
          rowIndex: newRowIndex,
          quantity: 1,
          goods: null,
          unitId: 'basic'
        }
      ]
    }));
  };

  const removePurchaseItem = (index) => {
    const rowIndexToRemove = formData.purchaseItems[index]?.rowIndex;
    setFormData(prev => ({
      ...prev,
      purchaseItems: prev.purchaseItems.filter((_, i) => i !== index),
      giftItems: prev.giftItems.filter(item => item.rowIndex !== rowIndexToRemove)
    }));
  };

  const updatePurchaseItem = (index, field, value) => {
    // Check for duplicate goods + unit combination when updating goods or unitId
    if (field === 'goods' || field === 'unitId') {
      const currentItem = formData.purchaseItems[index];
      const newGoods = field === 'goods' ? value : currentItem.goods;
      const newUnitId = field === 'unitId' ? value : currentItem.unitId;
      
      if (newGoods && newUnitId) {
        const isDuplicate = formData.purchaseItems.some((item, i) => 
          i !== index && 
          item.goods?.id === newGoods.id && 
          item.unitId === newUnitId
        );
        
        if (isDuplicate) {
          // Auto-change unit to available unit instead of showing error
          const availableUnits = getAvailableUnits(newGoods);
          const usedUnits = formData.purchaseItems
            .filter((item, i) => i !== index && item.goods?.id === newGoods.id)
            .map(item => item.unitId);
          
          const availableUnit = availableUnits.find(unit => !usedUnits.includes(String(unit.id)));
          
          if (availableUnit) {
            // Auto-set the available unit for current row
            const newUnitId = String(availableUnit.id);
            
            // Force update by creating completely new array and objects
            setFormData(prev => {
              const newPurchaseItems = [...prev.purchaseItems];
              newPurchaseItems[index] = {
                ...newPurchaseItems[index],
                goods: field === 'goods' ? value : newPurchaseItems[index].goods,
                unitId: newUnitId,
                // Add timestamp to force re-render
                _lastUpdated: Date.now()
              };
              
              return {
                ...prev,
                purchaseItems: newPurchaseItems
              };
            });
            
            enqueueSnackbar(`Đã tự động chọn đơn vị "${availableUnit.name}" cho hàng hóa này`, { variant: 'success' });
            return;
          } else {
            enqueueSnackbar('Tất cả đơn vị tính của hàng hóa này đã được sử dụng!', { variant: 'warning' });
            return;
          }
        }
      }
    }
    
    setFormData(prev => ({
      ...prev,
      purchaseItems: prev.purchaseItems.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  // Gift items management
  const addGiftItem = (rowIndex = 0) => {
    setFormData(prev => ({
      ...prev,
      giftItems: [
        ...prev.giftItems,
        { id: Date.now(), rowIndex, quantity: 1, goods: null, unitId: 'basic' }
      ]
    }));
  };

  const removeGiftItem = (index) => {
    setFormData(prev => ({
      ...prev,
      giftItems: prev.giftItems.filter((_, i) => i !== index)
    }));
  };

  const updateGiftItem = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      giftItems: prev.giftItems.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  // Discount items management
  const addDiscountItem = () => {
    setFormData(prev => ({
      ...prev,
      discountItems: [
        ...prev.discountItems,
        { id: Date.now(), quantity: 1, goods: null, unitId: 'basic' }
      ]
    }));
  };

  const removeDiscountItem = (index) => {
    setFormData(prev => ({
      ...prev,
      discountItems: prev.discountItems.filter((_, i) => i !== index)
    }));
  };

  const updateDiscountItem = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      discountItems: prev.discountItems.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  // Validation
  const validate = () => {
    const newErrors = {};

    // if (!formData.code.trim()) {
    //   newErrors.code = 'Vui lòng nhập mã chương trình';
    // }

    if (!formData.name.trim()) {
      newErrors.name = 'Vui lòng nhập tên chương trình';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Vui lòng chọn ngày bắt đầu';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'Vui lòng chọn ngày kết thúc';
    }

    if (formData.startDate && formData.endDate && formData.startDate >= formData.endDate) {
      newErrors.endDate = 'Ngày kết thúc phải sau ngày bắt đầu';
    }

    if (formData.promotionType === 'Mua hàng tặng hàng') {
      if (formData.purchaseItems.length === 0) {
        newErrors.purchaseItems = 'Vui lòng thêm ít nhất 1 "Hàng mua"';
      }
      
      if (formData.giftItems.length === 0) {
        newErrors.giftItems = 'Vui lòng thêm ít nhất 1 "Hàng tặng"';
      }
    } else if (formData.promotionType === 'Mua hàng giảm giá hàng') {
      if (formData.purchaseItems.length === 0) {
        newErrors.purchaseItems = 'Vui lòng thêm ít nhất 1 "Hàng mua"';
      }
      
      if (formData.discountItems.length === 0) {
        newErrors.discountItems = 'Vui lòng thêm ít nhất 1 "Hàng tặng"';
      }

      // Check if any purchase item has discount value
      const hasDiscount = formData.purchaseItems.some(item => item.discountValue > 0);
      if (!hasDiscount) {
        newErrors.purchaseItems = 'Vui lòng nhập giá trị khuyến mãi cho ít nhất 1 hàng hóa';
      }
    }

    // Validate selectedGoods - must exist in promotion tables
    if (formData.selectedGoods) {
      const selectedGoodsId = formData.selectedGoods.id;
      let foundInPromotionTables = false;

      // Check in purchaseItems
      const foundInPurchase = formData.purchaseItems.some(item => item.goods?.id === selectedGoodsId);
      
      // Check in giftItems
      const foundInGift = formData.giftItems.some(item => item.goods?.id === selectedGoodsId);
      
      // Check in discountItems
      const foundInDiscount = formData.discountItems.some(item => item.goods?.id === selectedGoodsId);

      foundInPromotionTables = foundInPurchase || foundInGift || foundInDiscount;

      if (!foundInPromotionTables) {
        newErrors.selectedGoods = 'Hàng hóa bắt buộc phải có "Hình thức khuyến mãi"';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      enqueueSnackbar('Vui lòng kiểm tra lại thông tin', { variant: 'warning' });
      return;
    }

    try {
      setLoading(true);
      
      // Helper to format date to local ISO string (preserves local timezone)
      // This prevents timezone offset issues when sending to API
      const formatDateForApi = (date) => {
        if (!date) return null;
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
      };

      // Helper to get unitName for API based on selected unitId
      const getUnitNameForApi = (item) => {
        if (!item.goods) return null;
        
        const unitId = item.unitId || 'basic';
        
        // Use getAvailableUnits to find the unit by id
        const availableUnits = getAvailableUnits(item.goods);
        const selectedUnit = availableUnits.find(u => String(u.id) === String(unitId));
        
        if (selectedUnit) {
          return selectedUnit.name;
        }
        
        // Fallback: If unitId is 'basic', return basicUnitName
        if (unitId === 'basic') {
          return item.goods.basicUnitName || item.goods.unitName || null;
        }
        
        // Last fallback: return stored unitName or basicUnitName
        return item.unitName || item.goods.basicUnitName || item.goods.unitName || null;
      };

      // Transform payload - only send goodsId instead of full goods object
      // Format dates to local ISO string to preserve timezone
      const payload = {
        ...formData,
        startDate: formatDateForApi(formData.startDate),
        endDate: formatDateForApi(formData.endDate),
        purchaseItems: formData.purchaseItems.map(item => ({
          id: item.id,
          rowIndex: item.rowIndex,
          quantity: item.quantity,
          goodsId: item.goods?.id,
          unitName: getUnitNameForApi(item)
        })),
        giftItems: formData.giftItems.map(item => ({
          id: item.id,
          rowIndex: item.rowIndex,
          quantity: item.quantity,
          goodsId: item.goods?.id,
          unitName: getUnitNameForApi(item)
        }))
      };

      // Transform selectedGoods to only include necessary fields
      if (payload.selectedGoods) {
        payload.selectedGoods = {
          goodsId: formData.selectedGoods.id,
          unitName: formData.selectedGoodsUnitName,
          quantity: formData.selectedGoodsQuantity
        };
      }

      // Remove unnecessary fields
      delete payload.discountItems;
      delete payload.discountType;
      delete payload.discountValue;
      delete payload.selectedGoodsQuantity;
      delete payload.selectedGoodsUnitName;
      
      if (editData) {
        await updatePromotion(editData.id, payload);
        enqueueSnackbar('Cập nhật chương trình khuyến mãi thành công', { variant: 'success' });
      } else {
        await createPromotion(payload);
        enqueueSnackbar('Tạo chương trình khuyến mãi thành công', { variant: 'success' });
      }
      
      onClose(true);
    } catch (error) {
      console.error('Error saving promotion:', error);
      enqueueSnackbar('Lỗi khi lưu chương trình khuyến mãi', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setErrors({});
    onClose(false);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-start">
          <IconButton onClick={handleClose} size="small" sx={{mr: 1}}>
            <CloseCircle size={26} />
          </IconButton>
          <Typography variant="h5">
            {editData ? 'Cập nhật chương trình khuyến mãi' : 'Thêm chương trình khuyến mãi'}
          </Typography>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* SECTION 1: Thông tin khuyến mại */}
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Thông tin khuyến mại
            </Typography>
            <Grid container spacing={2}>
              {/* Promotion Code */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Mã chương trình"
                  placeholder="Nếu không nhập mã sẽ tự tạo"
                  value={formData.code}
                  onChange={(e) => handleChange('code', e.target.value)}
                  error={Boolean(errors.code)}
                  helperText={errors.code}
                  InputLabelProps={{ shrink : true}}
                />
              </Grid>

              {/* Promotion Name */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={
                    <>
                      Tên chương trình <span style={{ color: 'red' }}>*</span>
                    </>
                  }
                  placeholder="Tên chương trình khuyến mại"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  error={Boolean(errors.name)}
                  helperText={errors.name}
                  InputLabelProps={{ shrink : true}}
                />
              </Grid>

              {/* Status */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl component="fieldset">
                  <Typography variant="subtitle2" gutterBottom>
                    Trạng thái
                  </Typography>
                  <RadioGroup
                    row
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                  >
                    <FormControlLabel
                      value="Kích hoạt"
                      control={<Radio />}
                      label="Kích hoạt"
                    />
                    <FormControlLabel
                      value="Chưa áp dụng"
                      control={<Radio />}
                      label="Chưa áp dụng"
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>

              {/* Notes */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Ghi chú"
                  placeholder="Nhập ghi chú..."
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                />
              </Grid>
            </Grid>
          </Box>

          <Divider />

          {/* SECTION 2: Thời gian áp dụng và Phạm vi áp dụng */}
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Thời gian áp dụng & Phạm vi áp dụng
            </Typography>
            <Grid container spacing={2}>
              {/* Start Date */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={viLocale}>
                  <DateTimePicker
                    label={
                      <>
                        Từ ngày <span style={{ color: 'red' }}>*</span>
                      </>
                    }
                    value={formData.startDate}
                    onChange={(newValue) => handleChange('startDate', newValue)}
                    format="dd/MM/yyyy HH:mm"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(errors.startDate),
                        helperText: errors.startDate
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid>

              {/* End Date */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={viLocale}>
                  <DateTimePicker
                    label={
                      <>
                        Đến ngày <span style={{ color: 'red' }}>*</span>
                      </>
                    }
                    value={formData.endDate}
                    onChange={(newValue) => handleChange('endDate', newValue)}
                    format="dd/MM/yyyy HH:mm"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(errors.endDate),
                        helperText: errors.endDate
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid>

              {/* Selected Goods for Required Promotion */}
              <Grid size={{ xs: 6 }}>
                <Autocomplete
                  size="large"
                  options={goodsList}
                  getOptionLabel={(option) => option ? `${option.name}` : ''}
                  value={formData.selectedGoods}
                  onChange={(e, newValue) => {
                    handleChange('selectedGoods', newValue);
                    // Reset quantity and unit when goods changes
                    handleChange('selectedGoodsQuantity', 1);
                    handleChange('selectedGoodsUnitName', newValue?.unitName || 'basic');
                  }}
                  onInputChange={handleGoodsInputChange}
                  loading={goodsSearchLoading}
                  filterOptions={(x) => x}
                  noOptionsText={goodsInputValue.length < 1 ? 'Nhập mã/tên hàng hóa để tìm kiếm' : 'Không tìm thấy hàng hóa'}
                  renderOption={(props, option) => (
                    <Box component="li" {...props} key={option.id}>
                      <Stack spacing={0}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {option.code}
                          </Typography>
                          {(option.unitName) && (
                            <Typography variant="caption" sx={{ fontWeight: 500 }}>
                              ({option.unitName})
                            </Typography>
                          )}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          {option.name}
                        </Typography>
                      </Stack>
                    </Box>
                  )}
                  renderInput={(params) => (
                    <TextField 
                      {...params} 
                      label="Khuyến mãi bắt buộc cho hàng hóa" 
                      placeholder="Nhập mã/tên hàng hóa để tìm kiếm..." 
                      InputLabelProps={{ shrink: true }}
                      error={Boolean(errors.selectedGoods)}
                      helperText={errors.selectedGoods}
                      sx={{
                        '& .MuiInputBase-root': {
                          minHeight: 51
                        }
                      }}
                    />
                  )}
                />
              </Grid>

              {/* Unit and Quantity for Selected Goods */}
              {formData.selectedGoods && (
                <>
                  <Grid size={{ xs: 3, sm: 3 }}>
                    <Select
                      fullWidth
                      value={formData.selectedGoodsUnitName || 'basic'}
                      onChange={(e) => handleChange('selectedGoodsUnitName', e.target.value)}
                      displayEmpty
                    >
                      {getAvailableUnits(formData.selectedGoods).map((unit) => (
                        <MenuItem key={unit.name} value={unit.name}>
                          {unit.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </Grid>
                  
                  <Grid size={{ xs: 3, sm: 3 }}>
                    <Stack direction="row" spacing={1} alignItems="flex-start">
                      <TextField
                        type="number"
                        label="Số lượng"
                        value={formData.selectedGoodsQuantity}
                        onChange={(e) => {
                          const inputValue = e.target.value;
                          const value = parseInt(inputValue) || 0;
                          const maxStock = formData.selectedGoods?.stock || 0;
                          
                          // Update form data first
                          handleChange('selectedGoodsQuantity', value);
                          
                          // Then validate and set errors
                          if (value <= 0) {
                            setErrors(prev => ({
                              ...prev,
                              selectedGoodsQuantity: 'Số lượng phải lớn hơn 0'
                            }));
                          } else if (value > maxStock) {
                            setErrors(prev => ({
                              ...prev,
                              selectedGoodsQuantity: `Số lượng không được vượt quá ${maxStock}`
                            }));
                          } else {
                            setErrors(prev => {
                              const newErrors = { ...prev };
                              delete newErrors.selectedGoodsQuantity;
                              return newErrors;
                            });
                          }
                        }}
                        error={Boolean(errors.selectedGoodsQuantity)}
                        helperText={errors.selectedGoodsQuantity}
                        inputProps={{ min: 1, max: formData.selectedGoods?.stock || 999999 }}
                        InputLabelProps={{ shrink: true }}
                        sx={{ flexGrow: 1 }}
                      />
                      <Chip 
                        label={`Tồn: ${formData.selectedGoods?.stock || 0}`}
                        variant="filled"
                        size="medium"
                        sx={{ 
                          backgroundColor: 'primary.main',
                          color: '#fff',
                        }}
                      />
                    </Stack>
                  </Grid>
                </>
              )}
            </Grid>
          </Box>

          <Divider />

          {/* SECTION 3: Hình thức khuyến mại - với header controls */}
          <Box>
            <Stack spacing={3}>
              {/* Header Controls */}
              <Stack spacing={2}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Hình thức khuyến mại
                </Typography>

                {/* Controls Row */}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-start">
                  {/* Khuyến mại theo */}
                  <Box sx={{ flex: 1, minWidth: '250px' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                      Khuyến mãi theo
                    </Typography>
                    <Autocomplete
                      options={['Hàng hóa']}
                      value={formData.type}
                      onChange={(e, newValue) => handleChange('type', newValue || 'Hàng hóa')}
                      renderInput={(params) => (
                        <TextField {...params} placeholder="Chọn loại khuyến mại" size="medium" />
                      )}
                      disableClearable
                    />
                  </Box>

                  {/* Hình thức */}
                  <Box sx={{ flex: 1, minWidth: '250px' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                      Hình thức
                    </Typography>
                    <Autocomplete
                      options={['Mua hàng tặng hàng']}
                      value={formData.promotionType}
                      onChange={(e, newValue) => handleChange('promotionType', newValue || 'Mua hàng tặng hàng')}
                      renderInput={(params) => (
                        <TextField {...params} placeholder="Chọn hình thức khuyến mại" size="medium" />
                      )}
                      disableClearable
                    />
                  </Box>
                </Stack>
              </Stack>

              {/* TABLE LAYOUT FOR "MUA HÀNG TẶNG HÀNG" */}
              {formData.promotionType === 'Mua hàng tặng hàng' && (
                <Stack spacing={2}>
                  <Box sx={{ overflowX: 'auto', border: '1px solid #e0e0e0', borderRadius: 1 }}>
                    <Table sx={{ minWidth: 650 }}>
                      <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                        <TableRow>
                          <TableCell align="center" sx={{ fontWeight: 600, width: '5%' }}>
                            STT
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '45%' }}>
                            Hàng mua
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '45%' }}>
                            Hàng tặng
                          </TableCell>
                          <TableCell align="center" sx={{ fontWeight: 600, width: '5%' }}>
                            Thao tác
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {formData.purchaseItems.length > 0 ? (
                          formData.purchaseItems.map((item, index) => (
                            <TableRow key={item.id} hover>
                              <TableCell align="center">{index + 1}</TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <TextField
                                    size="small"
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => updatePurchaseItem(index, 'quantity', parseInt(e.target.value) || 1)}
                                    sx={{ width: 70 }}
                                    inputProps={{ min: 1 }}
                                  />
                                  <Autocomplete
                                    size="small"
                                    options={goodsList}
                                    getOptionLabel={(option) => option ? `${option.name}` : ''}
                                    value={item.goods}
                                    onChange={(e, newValue) => {
                                      updatePurchaseItem(index, 'goods', newValue);
                                      // Note: unitId will be auto-set in updatePurchaseItem if duplicate detected
                                    }}
                                    onInputChange={handleGoodsInputChange}
                                    loading={goodsSearchLoading}
                                    filterOptions={(x) => x}
                                    noOptionsText={goodsInputValue.length < 1 ? 'Nhập mã/tên hàng hóa để tìm kiếm' : 'Không tìm thấy hàng hóa'}
                                    renderOption={(props, option) => (
                                      <Box component="li" {...props} key={option.id}>
                                        <Stack spacing={0}>
                                          <Stack direction="row" spacing={1} alignItems="center">
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                              {option.code}
                                            </Typography>
                                            {(option.unitName) && (
                                              <Typography variant="caption" sx={{ fontWeight: 500 }}>
                                                ({option.unitName})
                                              </Typography>
                                            )}
                                          </Stack>
                                          <Typography variant="caption" color="text.secondary">
                                            {option.name}
                                          </Typography>
                                        </Stack>
                                      </Box>
                                    )}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Tìm hàng mua" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
                                  {/* Unit Select for Purchase Item */}
                                  {item.goods && getAvailableUnits(item.goods).length > 0 && (
                                    <Select
                                      key={`purchase-${item.id}-${item.unitId}-${item._lastUpdated || 0}`}
                                      size="small"
                                      value={item.unitId || 'basic'}
                                      onChange={(e) => updatePurchaseItem(index, 'unitId', e.target.value)}
                                      sx={{ minWidth: 80 }}
                                    >
                                      {getAvailableUnits(item.goods).map((unit) => (
                                        <MenuItem key={unit.id} value={String(unit.id)}>
                                          {unit.name}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  )}
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <TextField
                                    size="small"
                                    type="number"
                                    value={formData.giftItems[index]?.quantity || 1}
                                    onChange={(e) => {
                                      const newGiftItems = [...formData.giftItems];
                                      if (!newGiftItems[index]) newGiftItems[index] = { id: Date.now(), quantity: 1, goods: null, unitId: 'basic' };
                                      newGiftItems[index].quantity = parseInt(e.target.value) || 1;
                                      setFormData(prev => ({ ...prev, giftItems: newGiftItems }));
                                    }}
                                    sx={{ width: 70 }}
                                    inputProps={{ min: 1 }}
                                  />
                                  <Autocomplete
                                    size="small"
                                    options={goodsList}
                                    getOptionLabel={(option) => option ? `${option.name}` : ''}
                                    value={formData.giftItems[index]?.goods || null}
                                    onChange={(e, newValue) => {
                                      const newGiftItems = [...formData.giftItems];
                                      if (!newGiftItems[index]) newGiftItems[index] = { id: Date.now(), quantity: 1, goods: null, unitId: 'basic' };
                                      newGiftItems[index].goods = newValue;
                                      newGiftItems[index].unitId = 'basic'; // Reset unitId when goods changes
                                      setFormData(prev => ({ ...prev, giftItems: newGiftItems }));
                                    }}
                                    onInputChange={handleGoodsInputChange}
                                    loading={goodsSearchLoading}
                                    filterOptions={(x) => x}
                                    noOptionsText={goodsInputValue.length < 1 ? 'Nhập mã/tên hàng hóa để tìm kiếm' : 'Không tìm thấy hàng hóa'}
                                    renderOption={(props, option) => (
                                      <Box component="li" {...props} key={option.id}>
                                        <Stack spacing={0}>
                                          <Stack direction="row" spacing={1} alignItems="center">
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                              {option.code}
                                            </Typography>
                                            {(option.basicUnitName || option.unitName) && (
                                              <Typography variant="caption" sx={{ fontWeight: 500 }}>
                                                ({option.basicUnitName || option.unitName})
                                              </Typography>
                                            )}
                                          </Stack>
                                          <Typography variant="caption" color="text.secondary">
                                            {option.name}
                                          </Typography>
                                        </Stack>
                                      </Box>
                                    )}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Tìm hàng tặng" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
                                  {/* Unit Select for Gift Item */}
                                  {formData.giftItems[index]?.goods && getAvailableUnits(formData.giftItems[index].goods).length > 0 && (
                                    <Select
                                      size="small"
                                      value={formData.giftItems[index]?.unitId || 'basic'}
                                      onChange={(e) => {
                                        const newGiftItems = [...formData.giftItems];
                                        if (!newGiftItems[index]) newGiftItems[index] = { id: Date.now(), quantity: 1, goods: null, unitId: 'basic' };
                                        newGiftItems[index].unitId = e.target.value;
                                        setFormData(prev => ({ ...prev, giftItems: newGiftItems }));
                                      }}
                                      sx={{ minWidth: 80 }}
                                    >
                                      {getAvailableUnits(formData.giftItems[index].goods).map((unit) => (
                                        <MenuItem key={unit.id} value={String(unit.id)}>
                                          {unit.name}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  )}
                                </Stack>
                              </TableCell>
                              <TableCell align="center">
                                <Tooltip title="Xóa">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => {
                                      removePurchaseItem(index);
                                      removeGiftItem(index);
                                    }}
                                  >
                                    <Trash size={18} />
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={4} align="center" sx={{ py: 3, color: '#999' }}>
                              Chưa có dữ liệu
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Box>

                  {errors.purchaseItems && (
                    <FormHelperText error>{errors.purchaseItems}</FormHelperText>
                  )}
                  {errors.giftItems && (
                    <FormHelperText error>{errors.giftItems}</FormHelperText>
                  )}

                  <Button
                    variant="outlined"
                    startIcon={<Add />}
                    onClick={addPurchaseItem}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    Thêm điều kiện
                  </Button>
                </Stack>
              )}

              {/* TABLE LAYOUT FOR "MUA HÀNG GIẢM GIÁ HÀNG" */}
              {formData.promotionType === 'Mua hàng giảm giá hàng' && (
                <Stack spacing={2}>
                  {/* Header with Add Button */}
                  <Stack direction="row" justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={addPurchaseItem}
                      size="small"
                    >
                      Thêm điều kiện
                    </Button>
                  </Stack>
                  
                  <Box sx={{ overflowX: 'auto', border: '1px solid #e0e0e0', borderRadius: 1 }}>
                    <Table sx={{ minWidth: 700 }}>
                      <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                        <TableRow>
                          <TableCell align="center" sx={{ fontWeight: 600, width: '5%' }}>
                            #
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '35%' }}>
                            Hàng/Nhóm hàng mua
                          </TableCell>
                          <TableCell align="center" sx={{ fontWeight: 600, width: '20%' }}>
                            Giá trị khuyến mại
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '35%' }}>
                            Hàng/Nhóm hàng được giảm giá
                          </TableCell>
                          <TableCell align="center" sx={{ fontWeight: 600, width: '5%' }}>
                            Thao tác
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {formData.purchaseItems.length > 0 ? (
                          formData.purchaseItems.map((item, index) => (
                            <TableRow key={item.id} hover>
                              <TableCell align="center">{index + 1}</TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <TextField
                                    size="small"
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => updatePurchaseItem(index, 'quantity', parseInt(e.target.value) || 1)}
                                    sx={{ width: 70 }}
                                    inputProps={{ min: 1 }}
                                  />
                                  <Autocomplete
                                    size="small"
                                    options={goodsList}
                                    getOptionLabel={(option) => option ? `${option.name}` : ''}
                                    value={item.goods}
                                    onChange={(e, newValue) => {
                                      updatePurchaseItem(index, 'goods', newValue);
                                      // Note: unitId will be auto-set in updatePurchaseItem if duplicate detected
                                    }}
                                    onInputChange={handleGoodsInputChange}
                                    loading={goodsSearchLoading}
                                    filterOptions={(x) => x}
                                    noOptionsText={goodsInputValue.length < 2 ? 'Nhập ít nhất 2 ký tự để tìm kiếm' : 'Không tìm thấy hàng hóa'}
                                    renderOption={(props, option) => (
                                      <Box component="li" {...props} key={option.id}>
                                        <Stack spacing={0}>
                                          <Stack direction="row" spacing={1} alignItems="center">
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                              {option.code}
                                            </Typography>
                                            {(option.basicUnitName || option.unitName) && (
                                              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 500 }}>
                                                ({option.basicUnitName || option.unitName})
                                              </Typography>
                                            )}
                                          </Stack>
                                          <Typography variant="caption" color="text.secondary">
                                            {option.name}
                                          </Typography>
                                        </Stack>
                                      </Box>
                                    )}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Tìm hàng mua" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
                                  {/* Unit Select for Purchase Item in Discount section */}
                                  {item.goods && getAvailableUnits(item.goods).length > 0 && (
                                    <Select
                                      key={`discount-purchase-${item.id}-${item.unitId}`}
                                      size="small"
                                      value={item.unitId || 'basic'}
                                      onChange={(e) => updatePurchaseItem(index, 'unitId', e.target.value)}
                                      sx={{ minWidth: 80 }}
                                    >
                                      {getAvailableUnits(item.goods).map((unit) => (
                                        <MenuItem key={unit.id} value={String(unit.id)}>
                                          {unit.name}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  )}
                                </Stack>
                              </TableCell>
                              <TableCell align="center">
                                <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
                                  <ToggleButtonGroup
                                    value={item.discountType}
                                    exclusive
                                    onChange={(e, newValue) => {
                                      if (newValue !== null) {
                                        updatePurchaseItem(index, 'discountType', newValue);
                                      }
                                    }}
                                    size="small"
                                  >
                                    <ToggleButton value="VND" sx={{ px: 1.5 }}>VND</ToggleButton>
                                    <ToggleButton value="%" sx={{ px: 1.5 }}>%</ToggleButton>
                                  </ToggleButtonGroup>

                                  <NumericFormat
                                    value={item.discountValue}
                                    onValueChange={(values) => {
                                      updatePurchaseItem(index, 'discountValue', parseFloat(values.value) || 0);
                                    }}
                                    thousandSeparator=","
                                    decimalSeparator="."
                                    customInput={TextField}
                                    size="small"
                                    placeholder="Nhập giá"
                                    inputProps={{ min: 0, max: item.discountType === '%' ? 100 : undefined }}
                                    sx={{ width: 100 }}
                                  />
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <TextField
                                    size="small"
                                    type="number"
                                    value={formData.discountItems[index]?.quantity || 1}
                                    onChange={(e) => {
                                      const newDiscountItems = [...formData.discountItems];
                                      if (!newDiscountItems[index]) newDiscountItems[index] = { id: Date.now(), quantity: 1, goods: null, unitId: 'basic' };
                                      newDiscountItems[index].quantity = parseInt(e.target.value) || 1;
                                      setFormData(prev => ({ ...prev, discountItems: newDiscountItems }));
                                    }}
                                    sx={{ width: 70 }}
                                    inputProps={{ min: 1 }}
                                  />
                                  <Autocomplete
                                    size="small"
                                    options={goodsList}
                                    getOptionLabel={(option) => option ? `${option.name}` : ''}
                                    value={formData.discountItems[index]?.goods || null}
                                    onChange={(e, newValue) => {
                                      const newDiscountItems = [...formData.discountItems];
                                      if (!newDiscountItems[index]) newDiscountItems[index] = { id: Date.now(), quantity: 1, goods: null, unitId: 'basic' };
                                      newDiscountItems[index].goods = newValue;
                                      newDiscountItems[index].unitId = 'basic'; // Reset unitId when goods changes
                                      setFormData(prev => ({ ...prev, discountItems: newDiscountItems }));
                                    }}
                                    onInputChange={handleGoodsInputChange}
                                    loading={goodsSearchLoading}
                                    filterOptions={(x) => x}
                                    noOptionsText={goodsInputValue.length < 2 ? 'Nhập ít nhất 2 ký tự để tìm kiếm' : 'Không tìm thấy hàng hóa'}
                                    renderOption={(props, option) => (
                                      <Box component="li" {...props} key={option.id}>
                                        <Stack spacing={0}>
                                          <Stack direction="row" spacing={1} alignItems="center">
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                              {option.code}
                                            </Typography>
                                            {(option.basicUnitName || option.unitName) && (
                                              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 500 }}>
                                                ({option.basicUnitName || option.unitName})
                                              </Typography>
                                            )}
                                          </Stack>
                                          <Typography variant="caption" color="text.secondary">
                                            {option.name}
                                          </Typography>
                                        </Stack>
                                      </Box>
                                    )}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Tìm hàng được giảm giá" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
                                  {/* Unit Select for Discount Item */}
                                  {formData.discountItems[index]?.goods && getAvailableUnits(formData.discountItems[index].goods).length > 0 && (
                                    <Select
                                      size="small"
                                      value={formData.discountItems[index]?.unitId || 'basic'}
                                      onChange={(e) => {
                                        const newDiscountItems = [...formData.discountItems];
                                        if (!newDiscountItems[index]) newDiscountItems[index] = { id: Date.now(), quantity: 1, goods: null, unitId: 'basic' };
                                        newDiscountItems[index].unitId = e.target.value;
                                        setFormData(prev => ({ ...prev, discountItems: newDiscountItems }));
                                      }}
                                      sx={{ minWidth: 80 }}
                                    >
                                      {getAvailableUnits(formData.discountItems[index].goods).map((unit) => (
                                        <MenuItem key={unit.id} value={String(unit.id)}>
                                          {unit.name}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  )}
                                </Stack>
                              </TableCell>
                              <TableCell align="center">
                                <Tooltip title="Xóa">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => {
                                      removePurchaseItem(index);
                                      removeDiscountItem(index);
                                    }}
                                  >
                                    <Trash size={18} />
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} align="center" sx={{ py: 3, color: '#999' }}>
                              Chưa có dữ liệu
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Box>

                  {errors.purchaseItems && (
                    <FormHelperText error>{errors.purchaseItems}</FormHelperText>
                  )}
                  {errors.discountItems && (
                    <FormHelperText error>{errors.discountItems}</FormHelperText>
                  )}
                </Stack>
              )}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="secondary" variant="outlined">
          Bỏ qua
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          startIcon={<Save2 />}
          disabled={loading}
        >
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  );
}

PromotionDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  editData: PropTypes.object
};
