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
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { NumericFormat } from 'react-number-format';

// project-imports
import { balanceInventoryCheck, createInventoryCheck, formatInventoryCheckForAPI, getInventoryCheckDetail, searchGoodsForInventoryCheck, updateInventoryCheck, validateInventoryCheckData } from 'api/inventoryCheck';
import { openSnackbar } from 'api/snackbar';
import InventoryCheckStatusChip from 'components/InventoryCheckStatusChip';
import { INVENTORY_CHECK_STATUS } from 'types/inventoryCheck';

// assets
import { Add, CloseCircle, Edit2, Minus, Save2, SearchNormal1, TickCircle, Trash } from 'iconsax-reactjs';

// ==============================|| TRANSITION ||============================== //

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

// ==============================|| INVENTORY CHECK DIALOG ||============================== //

export default function InventoryCheckDialog({ open, onClose, inventoryCheck = null, onSuccess }) {
  const theme = useTheme();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [goodsSearchTerm, setGoodsSearchTerm] = useState('');
  const [goodsSearchResults, setGoodsSearchResults] = useState([]);
  const [goodsSearchLoading, setGoodsSearchLoading] = useState(false);
  
  // Form data
  const [checkItems, setCheckItems] = useState([]);
  const [notes, setNotes] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState(INVENTORY_CHECK_STATUS.TEMPORARY);
  const [activityLog, setActivityLog] = useState([]); // Track added, edited, deleted items
  const [previousInventoryCheckId, setPreviousInventoryCheckId] = useState(null); // Track previous inventory check ID

  const isEdit = Boolean(inventoryCheck);
  const isBalanced = status === INVENTORY_CHECK_STATUS.BALANCED;
  const dialogTitle = isEdit ? `${isBalanced ? 'Xem' : 'Chỉnh sửa'} phiếu kiểm kho / ${code || inventoryCheck?.code || ''}` : 'Kiểm kho';

  // Load inventory check data when dialog opens
  useEffect(() => {
    const loadInventoryCheckDetail = async () => {
      if (open && isEdit && inventoryCheck?.id) {
        // Clear activity log if switching to different inventory check
        const currentId = inventoryCheck.id;
        if (previousInventoryCheckId !== null && previousInventoryCheckId !== currentId) {
          setActivityLog([]);
        }
        setPreviousInventoryCheckId(currentId);
        
        setIsLoading(true);
        try {
          const response = await getInventoryCheckDetail(inventoryCheck.id);
          if (response) {
            setCode(response.code || '');
            setNotes(response.notes || '');
            setStatus(response.status || INVENTORY_CHECK_STATUS.TEMPORARY);
            // Map items with proper structure
            const mappedItems = (response.items || []).map(item => {
              // Build available units from item data
              const baseCostPrice = item.unitPrice || 0;
              const availableUnits = [
                {
                  unitId: item.unitId || 0,
                  unitName: item.unitName || 'Thùng',
                  costPrice: baseCostPrice,
                  conversionRate: 1,
                  isBasicUnit: true
                },
                ...(item.convertedUnits || []).map(u => ({
                  unitId: u.unitId,
                  unitName: u.unitName,
                  costPrice: Math.round(baseCostPrice / (u.conversionRate || 1)),
                  conversionRate: u.conversionRate || 1,
                  isBasicUnit: false
                }))
              ];

              const conversionRate = item.conversionRate || 1;
              const actualStock = item.actualStock || 0;
              
              return {
                goodsId: item.goodsId,
                goodsCode: item.goodsCode,
                goodsName: item.goodsName,
                unitId: item.unitId || 0,
                unitName: item.unitName || 'Thùng',
                systemStock: item.systemStock || 0,
                actualStock: actualStock,
                inputQuantity: Math.round(actualStock * conversionRate * 1000) / 1000, // Quy đổi về đơn vị đang chọn
                differenceStock: item.differenceStock || (actualStock - item.systemStock) || 0,
                unitPrice: item.unitPrice || 0,
                conversionRate: conversionRate,
                differenceValue: item.differenceValue || 0,
                note: item.note || '',
                availableUnits
              };
            });
            setCheckItems(mappedItems);
          }
        } catch (error) {
          console.error('Error loading inventory check detail:', error);
          openSnackbar({
            open: true,
            message: 'Không thể tải thông tin phiếu kiểm kho',
            variant: 'alert',
            alert: { color: 'error' }
          });
        } finally {
          setIsLoading(false);
        }
      } else if (open && !isEdit) {
        // Clear activity log when creating new check (different from any previous check)
        if (previousInventoryCheckId !== null) {
          setActivityLog([]);
        }
        setPreviousInventoryCheckId(null);
        
        // Reset for new check
        setCode('');
        setNotes('');
        setStatus(INVENTORY_CHECK_STATUS.TEMPORARY);
        setCheckItems([]);
        setGoodsSearchTerm('');
        setGoodsSearchResults([]);
      }
    };

    loadInventoryCheckDetail();
  }, [open, inventoryCheck?.id, isEdit]);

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
          const response = await searchGoodsForInventoryCheck(goodsSearchTerm, 50);
          setGoodsSearchResults(response || []);
        } catch (error) {
          console.error('Error searching goods:', error);
          setGoodsSearchResults([]);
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

  // Handle add item to check
  const handleAddItem = (goods) => {
    // Build available units list: basic unit + convertedUnits
    const baseCostPrice = goods.costPrice || 0;
    const availableUnits = [
      {
        unitId: goods.unitId || 0,
        unitName: goods.unitName || 'Thùng',
        costPrice: baseCostPrice,
        conversionRate: 1,
        isBasicUnit: true
      },
      ...(goods.convertedUnits || []).map(u => ({
        unitId: u.unitId,
        unitName: u.unitName,
        costPrice: Math.round(baseCostPrice / (u.conversionRate || 1)),
        conversionRate: u.conversionRate,
        isBasicUnit: false
      }))
    ];

    // Kiểm tra các đơn vị đã được thêm vào danh sách
    const existingItems = checkItems.filter(item => item.goodsId === goods.id);
    const usedUnitIds = existingItems.map(item => item.unitId);
    
    // Tìm đơn vị chưa được sử dụng
    const availableUnusedUnits = availableUnits.filter(unit => !usedUnitIds.includes(unit.unitId));

    if (availableUnusedUnits.length === 0) {
      // Tất cả đơn vị đã được thêm vào danh sách
      openSnackbar({
        open: true,
        message: 'Sản phẩm đã có trong danh sách với tất cả các đơn vị',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    // Sử dụng đơn vị đầu tiên chưa được sử dụng (ưu tiên đơn vị cơ bản)
    const selectedUnit = availableUnusedUnits.find(unit => unit.isBasicUnit) || availableUnusedUnits[0];

    // Tính toán stock theo đơn vị được chọn
    const stockInSelectedUnit = Math.round((goods.stock || 0) * selectedUnit.conversionRate * 1000) / 1000;

    const newItem = {
      goodsId: goods.id,
      goodsCode: goods.code,
      goodsName: goods.name,
      unitId: selectedUnit.unitId,
      unitName: selectedUnit.unitName,
      systemStock: goods.stock || 0, // Luôn lưu theo đơn vị cơ bản
      actualStock: goods.stock || 0,  // Số lượng thực tế (đơn vị cơ bản)
      inputQuantity: stockInSelectedUnit, // Số lượng user nhập (theo đơn vị đang chọn)
      differenceStock: 0,
      unitPrice: selectedUnit.costPrice,
      conversionRate: selectedUnit.conversionRate,
      differenceValue: 0,
      note: '',
      availableUnits
    };
    setCheckItems([...checkItems, newItem]);

    // Log activity
    setActivityLog([
      ...activityLog,
      {
        type: 'added',
        goodsName: goods.name,
        goodsCode: goods.code,
        timestamp: new Date(),
        icon: 'add'
      }
    ]);

    // Clear search after adding item
    setGoodsSearchTerm('');
    setGoodsSearchResults([]);
  };

  // Handle remove item
  const handleRemoveItem = (index) => {
    const removedItem = checkItems[index];
    const newItems = checkItems.filter((_, i) => i !== index);
    setCheckItems(newItems);

    // Log activity
    setActivityLog([
      ...activityLog,
      {
        type: 'deleted',
        goodsName: removedItem.goodsName,
        goodsCode: removedItem.goodsCode,
        timestamp: new Date(),
        icon: 'delete'
      }
    ]);
  };

  // Handle update actual stock
  // User nhập số lượng theo đơn vị đang chọn, cần quy đổi về đơn vị cơ bản
  const handleUpdateActualStock = (index, inputQuantity) => {
    const newItems = [...checkItems];
    const item = newItems[index];

    // Cho phép số âm vì stock có thể âm

    const oldInputQuantity = item.inputQuantity ?? item.actualStock;
    const conversionRate = item.conversionRate || 1;

    // Quy đổi số lượng nhập về đơn vị cơ bản
    // actualStock = inputQuantity / conversionRate
    const actualStock = Math.round((inputQuantity / conversionRate) * 1000) / 1000;

    // Chênh lệch SL = actualStock - systemStock (đều theo đơn vị cơ bản)
    const differenceStock = Math.round((actualStock - item.systemStock) * 1000) / 1000;
    const differenceValue = Math.round(differenceStock * item.unitPrice);

    item.inputQuantity = inputQuantity; // Số lượng user nhập (theo đơn vị đang chọn)
    item.actualStock = actualStock; // Số lượng thực tế (quy đổi về đơn vị cơ bản)
    item.differenceStock = differenceStock;
    item.differenceValue = differenceValue;
    
    setCheckItems(newItems);

    // Log activity if value changed
    if (oldInputQuantity !== inputQuantity) {
      setActivityLog([
        ...activityLog,
        {
          type: 'edited',
          goodsName: item.goodsName,
          goodsCode: item.goodsCode,
          change: `${oldInputQuantity} → ${inputQuantity}`,
          timestamp: new Date(),
          icon: 'edit'
        }
      ]);
    }
  };

  // Handle update item unit
  const handleUpdateItemUnit = (index, newUnit) => {
    if (!newUnit) return;

    const newItems = [...checkItems];
    const item = newItems[index];
    const oldUnitName = item.unitName;
    const newConversionRate = newUnit.conversionRate || 1;

    // Giữ nguyên inputQuantity (số lượng user đã nhập)
    const currentInputQuantity = item.inputQuantity ?? Math.round(item.actualStock * (item.conversionRate || 1) * 1000) / 1000;

    // Update item with new unit info
    item.unitId = newUnit.unitId;
    item.unitName = newUnit.unitName;
    item.unitPrice = newUnit.costPrice || 0;
    item.conversionRate = newConversionRate;

    // Giữ nguyên inputQuantity, tính lại actualStock theo đơn vị mới
    // actualStock = inputQuantity / conversionRate
    const newActualStock = Math.round((currentInputQuantity / newConversionRate) * 1000) / 1000;
    
    // Tính lại chênh lệch SL = actualStock - systemStock (đều theo đơn vị cơ bản)
    const differenceStock = Math.round((newActualStock - item.systemStock) * 1000) / 1000;
    const differenceValue = Math.round(differenceStock * item.unitPrice);

    item.inputQuantity = currentInputQuantity; // Giữ nguyên số lượng user đã nhập
    item.actualStock = newActualStock; // Cập nhật actualStock theo đơn vị mới
    item.differenceStock = differenceStock;
    item.differenceValue = differenceValue;

    setCheckItems(newItems);

    // Log activity if unit changed
    if (oldUnitName !== newUnit.unitName) {
      setActivityLog([
        ...activityLog,
        {
          type: 'edited',
          goodsName: item.goodsName,
          goodsCode: item.goodsCode,
          change: `ĐVT: ${oldUnitName} → ${newUnit.unitName}`,
          timestamp: new Date(),
          icon: 'edit'
        }
      ]);
    }
  };

  // Calculate totals
  const calculateTotals = () => {
    // Group items by goodsId to avoid double counting system stock for same product
    const groupedByGoods = checkItems.reduce((acc, item) => {
      if (!acc[item.goodsId]) {
        acc[item.goodsId] = {
          systemStock: item.systemStock || 0, // Chỉ lấy systemStock một lần cho mỗi sản phẩm
          actualStock: 0,
          differenceValue: 0
        };
      }
      // Cộng dồn actualStock và differenceValue của tất cả đơn vị
      acc[item.goodsId].actualStock += item.actualStock || 0;
      acc[item.goodsId].differenceValue += item.differenceValue || 0;
      return acc;
    }, {});

    // Calculate totals from grouped data
    const totalSystemStock = Object.values(groupedByGoods).reduce((sum, group) => sum + group.systemStock, 0);
    const totalActualStock = Object.values(groupedByGoods).reduce((sum, group) => sum + group.actualStock, 0);
    const totalDifferenceValue = Object.values(groupedByGoods).reduce((sum, group) => sum + group.differenceValue, 0);
    
    // Round to 3 decimal places
    const totalDifferenceStock = Math.round((totalActualStock - totalSystemStock) * 1000) / 1000;

    return {
      totalSystemStock: Math.round(totalSystemStock * 1000) / 1000,
      totalActualStock: Math.round(totalActualStock * 1000) / 1000,
      totalDifferenceStock,
      totalDifferenceValue: Math.round(totalDifferenceValue)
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
  const handleSubmit = async (e, shouldBalance = false) => {
    if (e) e.preventDefault();

    if (checkItems.length === 0) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn ít nhất một sản phẩm để kiểm kho',
        variant: 'alert',
        alert: { color: 'error' }
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const checkData = {
        code: code || undefined, // Let API auto-generate if empty
        notes: notes || '',
        items: checkItems.map(item => ({
          goodsId: item.goodsId,
          goodsCode: item.goodsCode,
          goodsName: item.goodsName,
          unitId: item.unitId,
          unitName: item.unitName,
          systemStock: item.systemStock,
          actualStock: item.actualStock,
          inputQuantity: item.inputQuantity,
          conversionRate: item.conversionRate,
          unitPrice: item.unitPrice,
          note: item.note || ''
        }))
      };

      // Validate data
      const validation = validateInventoryCheckData(checkData);
      if (!validation.isValid) {
        openSnackbar({
          open: true,
          message: validation.errors.join(', '),
          variant: 'alert',
          alert: { color: 'error' }
        });
        setIsSubmitting(false);
        return;
      }

      // Format and submit
      const formattedData = formatInventoryCheckForAPI(checkData);
      
      let response;
      if (isEdit) {
        response = await updateInventoryCheck(inventoryCheck.id, formattedData);
      } else {
        response = await createInventoryCheck(formattedData);
      }

      // If should balance, call balance API
      if (shouldBalance) {
        response = await balanceInventoryCheck(response.id);
        openSnackbar({
          open: true,
          message: isEdit ? 'Cập nhật và cân bằng kho thành công!' : 'Tạo phiếu và cân bằng kho thành công!',
          variant: 'alert',
          alert: { color: 'success' }
        });
      } else {
        openSnackbar({
          open: true,
          message: isEdit ? 'Cập nhật phiếu kiểm kho thành công!' : 'Lưu phiếu tạm thành công!',
          variant: 'alert',
          alert: { color: 'success' }
        });
      }

      if (onSuccess) {
        onSuccess(response);
      }

      handleClose();
    } catch (error) {
      console.error('Error submitting inventory check:', error);
      openSnackbar({
        open: true,
        message: error.message || error.response?.data?.message || 'Có lỗi xảy ra khi lưu phiếu kiểm kho',
        variant: 'alert',
        alert: { color: 'error' }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle save temporary
  const handleSaveTemporary = (e) => {
    e.preventDefault();
    handleSubmit(null, false);
  };

  // Handle save and balance
  const handleSaveAndBalance = (e) => {
    e.preventDefault();
    handleSubmit(null, true);
  };

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={handleClose}
      TransitionComponent={Transition}
    >
      <form onSubmit={handleSubmit}>
        {/* App Bar */}
        <AppBar sx={{ position: 'relative', boxShadow: 1 }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
              <CloseCircle />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h5" component="div">
              {dialogTitle}
            </Typography>
            <Stack direction="row" spacing={2}>
              {totals.totalDifferenceValue !== 0 && (
                <Chip 
                  label={`Chênh lệch: ${totals.totalDifferenceValue.toLocaleString()}đ`}
                  variant="outlined"
                  color={totals.totalDifferenceValue > 0 ? 'success' : 'error'}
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
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
              <CircularProgress />
            </Box>
          ) : (
          <Grid container spacing={3}>
            {/* Left Side - Product Search/List (70%) */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={2}>
                <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider', height: '100%' }}>
                  <Stack spacing={2}>
                    {/* Search Bar */}
                    <Box>
                      <TextField
                        fullWidth
                        placeholder="Tìm hàng hóa theo mã hoặc tên (F3)"
                        value={goodsSearchTerm}
                        onChange={(e) => setGoodsSearchTerm(e.target.value)}
                        disabled={isBalanced}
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
                                <Grid size={1}>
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
                                <Grid size={5}>
                                  <Typography variant="body2" fontWeight={600}>
                                    {goods.name}
                                  </Typography>
                                  <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                                    {goods.code}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Tồn: {goods.stock || 0}
                                  </Typography>
                                </Grid>
                                <Grid size={2}>
                                  <Typography variant="body2">
                                    {goods.unitName || 'Thùng'}
                                  </Typography>
                                </Grid>
                                <Grid size={2}>
                                  <Typography variant="body2" align="right" fontWeight={600}>
                                    <NumericFormat
                                      value={goods.costPrice || 0}
                                      displayType="text"
                                      thousandSeparator=","
                                      decimalScale={0}
                                    />
                                  </Typography>
                                </Grid>
                                <Grid size={2}>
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

                    {/* Check Items List */}
                    <Stack spacing={1} sx={{ mt: 2 }}>
                      {/* Header Row */}
                      {checkItems.length > 0 && (
                        <Grid container spacing={1} sx={{ px: 2, py: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
                          <Grid size={0.5}>
                            <Typography variant="caption" fontWeight={600}>STT</Typography>
                          </Grid>
                          <Grid size={0.5}></Grid>
                          <Grid size={3.2}>
                            <Typography variant="caption" fontWeight={600}>Tên hàng</Typography>
                          </Grid>
                          <Grid size={1.3}>
                            <Typography variant="caption" fontWeight={600} align="center">ĐVT</Typography>
                          </Grid>
                          <Grid size={2}>
                            <Typography variant="caption" fontWeight={600} align="center">Tồn kho</Typography>
                          </Grid>
                          <Grid size={2}>
                            <Typography variant="caption" fontWeight={600} align="center">Thực tế</Typography>
                          </Grid>
                          <Grid size={1.3}>
                            <Typography variant="caption" fontWeight={600} align="center">SL lệch</Typography>
                          </Grid>
                          <Grid size={1.2}>
                            <Typography variant="caption" fontWeight={600} align="right">Giá trị lệch</Typography>
                          </Grid>
                        </Grid>
                      )}

                      {checkItems.map((item, index) => (
                        <Paper
                          key={`${item.goodsId}-${index}`}
                          elevation={0}
                          sx={{
                            p: 2,
                            border: 1,
                            borderColor: item.differenceStock !== 0 ? 'warning.main' : 'divider',
                            bgcolor: item.differenceStock !== 0 ? 'warning.lighter' : 'background.paper'
                          }}
                        >
                          <Grid container spacing={2} alignItems="center">
                            <Grid size={0.5}>
                              <Typography variant="body2" fontWeight={600}>
                                {index + 1}
                              </Typography>
                            </Grid>
                            <Grid size={0.5}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRemoveItem(index)}
                                disabled={isBalanced}
                              >
                                <Trash variant="Bold" size={16} />
                              </IconButton>
                            </Grid>
                            <Grid size={3}>
                              <Typography variant="subtitle2">{item.goodsName}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.goodsCode}
                              </Typography>
                            </Grid>
                            <Grid size={1.2}>
                              {item.availableUnits && item.availableUnits.length > 0 ? (
                                <Autocomplete
                                  size="small"
                                  options={item.availableUnits}
                                  getOptionLabel={(option) => option.unitName || ''}
                                  value={item.availableUnits.find(u => u.unitName === item.unitName) || item.availableUnits[0]}
                                  onChange={(event, newValue) => handleUpdateItemUnit(index, newValue)}
                                  isOptionEqualToValue={(option, value) => option.unitName === value?.unitName}
                                  disabled={isBalanced}
                                  disableClearable
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      height: '32px',
                                      fontSize: '0.75rem',
                                      minWidth: '100px'
                                    },
                                    '& .MuiAutocomplete-input': {
                                      padding: '2px 4px !important'
                                    }
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      size="small"
                                      placeholder="ĐVT"
                                    />
                                  )}
                                />
                              ) : (
                                <Typography variant="body2" align="center">{item.unitName}</Typography>
                              )}
                            </Grid>
                            <Grid size={1.5}>
                              <Typography variant="body2" align="center" fontWeight={600}>
                                <NumericFormat
                                  value={item.systemStock}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={3}
                                  fixedDecimalScale={false}
                                />
                              </Typography>
                            </Grid>
                            <Grid size={2.5}>
                              <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateActualStock(index, (item.inputQuantity ?? item.actualStock * (item.conversionRate || 1)) - 1)}
                                  disabled={isBalanced}
                                >
                                  <Minus size={16} />
                                </IconButton>
                                <TextField
                                  size="small"
                                  type="number"
                                  value={item.inputQuantity ?? Math.round(item.actualStock * (item.conversionRate || 1) * 1000) / 1000}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    // Cho phép user xóa input (giá trị trống)
                                    if (val === '' || val === '-') return;
                                    const numVal = parseFloat(val);
                                    if (!isNaN(numVal)) {
                                      handleUpdateActualStock(index, numVal);
                                    }
                                  }}
                                  onBlur={(e) => {
                                    // Khi blur, nếu trống thì set về 0
                                    if (e.target.value === '' || e.target.value === '-') {
                                      handleUpdateActualStock(index, 0);
                                    }
                                  }}
                                  disabled={isBalanced}
                                  sx={{ width: 80 }}
                                  inputProps={{ step: 'any', style: { textAlign: 'center' } }}
                                />
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdateActualStock(index, (item.inputQuantity ?? item.actualStock * (item.conversionRate || 1)) + 1)}
                                  disabled={isBalanced}
                                >
                                  <Add size={16} />
                                </IconButton>
                              </Stack>
                            </Grid>
                            <Grid size={1.5}>
                              <Typography 
                                variant="body2" 
                                align="center" 
                                fontWeight={600}
                                color={item.differenceStock > 0 ? 'success.main' : item.differenceStock < 0 ? 'error.main' : 'inherit'}
                              >
                                <NumericFormat
                                  value={item.differenceStock}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={3}
                                  fixedDecimalScale={false}
                                  prefix={item.differenceStock > 0 ? '+' : ''}
                                />
                              </Typography>
                            </Grid>
                            <Grid size={1.3}>
                              <Typography 
                                variant="body2" 
                                align="right" 
                                fontWeight={600}
                                color={item.differenceValue > 0 ? 'success.main' : item.differenceValue < 0 ? 'error.main' : 'inherit'}
                              >
                                <NumericFormat
                                  value={item.differenceValue || 0}
                                  displayType="text"
                                  thousandSeparator=","
                                  decimalScale={0}
                                  prefix={item.differenceValue > 0 ? '+' : ''}
                                />
                              </Typography>
                            </Grid>
                          </Grid>
                        </Paper>
                      ))}

                      {checkItems.length === 0 && (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                          <Typography color="text.secondary">
                            Tìm kiếm sản phẩm để thêm vào phiếu kiểm kho
                          </Typography>
                        </Box>
                      )}
                    </Stack>
                  </Stack>
                </Paper>
              </Stack>
            </Grid>

            {/* Right Side - Summary (30%) */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack spacing={2}>
                {/* Summary Card */}
                <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Kiểm gần đây
                  </Typography>

                  <Stack spacing={1}>
                    {/* Tổng SL hệ thống */}
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">Tổng SL hệ thống</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        <NumericFormat
                          value={totals.totalSystemStock}
                          displayType="text"
                          thousandSeparator=","
                          decimalScale={3}
                          fixedDecimalScale={false}
                        />
                      </Typography>
                    </Stack>

                    {/* Tổng SL thực tế */}
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">Tổng SL thực tế</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        <NumericFormat
                          value={totals.totalActualStock}
                          displayType="text"
                          thousandSeparator=","
                          decimalScale={3}
                          fixedDecimalScale={false}
                        />
                      </Typography>
                    </Stack>

                    <Divider />

                    {/* Chênh lệch SL */}
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">Tổng SL chênh lệch</Typography>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: 600,
                          color: totals.totalDifferenceStock > 0 ? 'success.main' : totals.totalDifferenceStock < 0 ? 'error.main' : 'inherit'
                        }}
                      >
                        <NumericFormat
                          value={totals.totalDifferenceStock}
                          displayType="text"
                          thousandSeparator=","
                          decimalScale={3}
                          fixedDecimalScale={false}
                          prefix={totals.totalDifferenceStock > 0 ? '+' : ''}
                        />
                      </Typography>
                    </Stack>

                    <Divider />

                    {/* Tổng giá trị chênh lệch */}
                    {totals.totalDifferenceValue !== 0 && (
                      <Card sx={{ 
                        background: totals.totalDifferenceValue > 0 
                          ? `linear-gradient(135deg, ${theme.palette.success.lighter} 0%, ${theme.palette.success.light}20 100%)`
                          : `linear-gradient(135deg, ${theme.palette.error.lighter} 0%, ${theme.palette.error.light}20 100%)`,
                        mb: 2
                      }}>
                      <CardContent sx={{ p: '12px !important' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Tổng giá trị chênh lệch
                          </Typography>
                          <Typography 
                            variant="h5" 
                            sx={{ 
                              fontWeight: 700,
                              color: totals.totalDifferenceValue > 0 
                                ? 'success.main' 
                                : totals.totalDifferenceValue < 0 
                                  ? 'error.main' 
                                  : 'inherit'
                            }}
                          >
                            {totals.totalDifferenceValue > 0 ? '+' : ''}
                            <NumericFormat
                              value={totals.totalDifferenceValue}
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

                {/* Status and Notes Section */}
                <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
                  {/* Status Field */}
                  <Stack direction="row" justifyContent="flex-start" alignItems="center" sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mr: 1 }}>
                      Trạng thái
                    </Typography>
                    <InventoryCheckStatusChip status={status} />
                  </Stack>

                  {/* Notes Section */}
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                    Ghi chú
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Nhập ghi chú..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    disabled={isBalanced}
                    size="small"
                  />
                </Paper>

                {/* Activity Log - Kiểm gần đây */}
                <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'divider' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      Kiểm gần đây
                    </Typography>
                    {activityLog.length > 0 && (
                      <Chip label={activityLog.length} size="small" color="info" variant="light" />
                    )}
                  </Stack>

                  {activityLog.length > 0 ? (
                    <Stack spacing={0.5} sx={{ maxHeight: 120, overflow: 'auto' }}>
                      {activityLog.slice(-5).reverse().map((log, idx) => (
                        <Stack
                          key={idx}
                          direction="row"
                          spacing={1}
                          alignItems="center"
                          sx={{
                            py: 0.5,
                            px: 1,
                            bgcolor: log.type === 'added' ? 'success.lighter' : log.type === 'deleted' ? 'error.lighter' : 'info.lighter',
                            borderRadius: 0.5,
                            borderLeft: 2,
                            borderColor: log.type === 'added' ? 'success.main' : log.type === 'deleted' ? 'error.main' : 'info.main'
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {log.type === 'added' && <Add size={14} />}
                            {log.type === 'deleted' && <Trash size={14} />}
                            {log.type === 'edited' && <Edit2 size={14} />}
                          </Box>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              flex: 1, 
                              fontWeight: 500,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {log.goodsCode} {log.change ? `(${log.change})` : ''}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                            {log.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', py: 1 }}>
                      Chưa có hoạt động
                    </Typography>
                  )}
                </Paper>

                {/* Action Buttons */}
                <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
                  <Stack spacing={1}>
                    {/* Save and Balance Button - Only show for new or temporary status */}
                    {(!isEdit || !isBalanced) && (
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                        <Button
                          fullWidth
                          variant="contained"
                          size="large"
                          startIcon={<TickCircle />}
                          onClick={handleSaveAndBalance}
                          disabled={isSubmitting || checkItems.length === 0}
                          sx={{
                            py: { xs: 1, sm: 1.5 },
                            fontSize: { xs: '0.875rem', sm: '1rem' },
                            fontWeight: 600,
                            bgcolor: 'success.main',
                            '&:hover': {
                              bgcolor: 'success.dark'
                            },
                            minWidth: { xs: 'auto', sm: 180 }
                          }}
                        >
                          {isSubmitting ? (
                            <CircularProgress size={24} color="inherit" />
                          ) : (
                            isEdit ? 'CẬP NHẬT & CÂN BẰNG' : 'LƯU & CÂN BẰNG'
                          )}
                        </Button>

                        {/* Save Temporary Button */}
                        <Button
                          fullWidth
                          variant="outlined"
                          size="large"
                          startIcon={<Save2 />}
                          onClick={handleSaveTemporary}
                          disabled={isSubmitting || checkItems.length === 0}
                          sx={{
                            py: { xs: 1, sm: 1.5 },
                            fontSize: { xs: '0.875rem', sm: '1rem' },
                            fontWeight: 600,
                            minWidth: { xs: 'auto', sm: 150 }
                          }}
                        >
                          {isEdit ? 'CẬP NHẬT TẠM' : 'LƯU TẠM'}
                        </Button>
                      </Stack>
                    )}

                    {/* Info for balanced inventory check */}
                    {isEdit && isBalanced && (
                      <Box sx={{ p: 2, bgcolor: 'success.lighter', borderRadius: 1 }}>
                        <Typography variant="body2" color="success.dark" align="center">
                          Phiếu kiểm kho đã được cân bằng kho và không thể chỉnh sửa
                        </Typography>
                      </Box>
                    )}
                    
                    {/* Cancel Button */}
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={handleClose}
                      disabled={isSubmitting}
                    >
                      {isEdit && isBalanced ? 'Đóng' : 'Hủy'}
                    </Button>
                  </Stack>
                </Paper>
              </Stack>
            </Grid>
          </Grid>
          )}
        </Box>
      </form>
    </Dialog>
  );
}

InventoryCheckDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  inventoryCheck: PropTypes.object
};
