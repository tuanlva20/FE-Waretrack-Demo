import PropTypes from 'prop-types';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';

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
import Drawer from '@mui/material/Drawer';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Slide from '@mui/material/Slide';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import PurchaseImportStatusChip from 'components/PurchaseImportStatusChip';
// third-party
import debounce from 'lodash/debounce';
import { NumericFormat } from 'react-number-format';

// project-imports
import { getGoodsList } from 'api/goods';
import {
  completePurchaseImport,
  createPurchaseImport,
  formatPurchaseImportForAPI,
  updatePurchaseImport,
  validatePurchaseImportData
} from 'api/purchaseImport';
import { openSnackbar } from 'api/snackbar';
import { getAllSuppliers } from 'api/supplier';
import { PurchaseImportStatus } from 'types/purchaseImport';

// assets
import { Add, CloseCircle, Minus, SearchNormal1, TickCircle, Trash } from 'iconsax-reactjs';

// ==============================|| TRANSITION ||============================== //

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

// ==============================|| PURCHASE IMPORT DIALOG ||============================== //

export default function PurchaseImportDialog({ open, onClose, purchaseImport = null, onSuccess }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const goodsSearchRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form data
  const [code, setCode] = useState('');
  const [purchaseOrderCode, setPurchaseOrderCode] = useState('');
  const [supplier, setSupplier] = useState(null);
  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState('');
  const [discount, setDiscount] = useState(0);
  const [importCost, setImportCost] = useState(0);
  const [otherCost, setOtherCost] = useState(0);
  
  // Search states
  const [goodsSearchTerm, setGoodsSearchTerm] = useState('');
  const [goodsSearchResults, setGoodsSearchResults] = useState([]);
  const [goodsSearchLoading, setGoodsSearchLoading] = useState(false);
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [supplierLoading, setSupplierLoading] = useState(false);

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isEdit = Boolean(purchaseImport);
  const isCompleted = purchaseImport?.status === PurchaseImportStatus.COMPLETED;
  const dialogTitle = isEdit
    ? `${isCompleted ? 'Xem' : 'Chỉnh sửa'} phiếu nhập hàng / ${purchaseImport?.code || ''}`
    : 'Nhập hàng';

  // Load purchase import data (without supplier)
  useEffect(() => {
    if (open) {
      if (isEdit && purchaseImport) {
        setCode(purchaseImport.code || '');
        setPurchaseOrderCode(purchaseImport.purchaseOrderCode || '');
        
        setItems(purchaseImport.items || []);
        
        setNotes(purchaseImport.notes || '');
        setDiscount(purchaseImport.discount || 0);
        setImportCost(purchaseImport.importCost || 0);
        setOtherCost(purchaseImport.otherCost || 0);
      } else {
        // Reset for new import
        setCode('');
        setPurchaseOrderCode('');
        setSupplier(null);
        setItems([]);
        setNotes('');
        setDiscount(0);
        setImportCost(0);
        setOtherCost(0);
      }
      setGoodsSearchTerm('');
      setGoodsSearchResults([]);
    }
  }, [open, isEdit, purchaseImport]);

  // Load suppliers on mount
  useEffect(() => {
    if (open) {
      loadSuppliers();
    }
  }, [open]);

  // Set supplier after suppliers are loaded
  useEffect(() => {
    if (isEdit && purchaseImport && supplierOptions.length > 0 && !supplierLoading) {
      // Find supplier in loaded options by supplierId
      const foundSupplier = supplierOptions.find(s => s.id === purchaseImport.supplierId);
      if (foundSupplier) {
        setSupplier(foundSupplier);
      } else if (purchaseImport.supplier) {
        // Fallback: use supplier data from purchaseImport if not found in options
        setSupplier(purchaseImport.supplier);
      }
    }
  }, [isEdit, purchaseImport, supplierOptions, supplierLoading]);

  // Load all suppliers
  const loadSuppliers = async () => {
    setSupplierLoading(true);
    try {
      const results = await getAllSuppliers();
      setSupplierOptions(results);
    } catch (error) {
      console.error('Error loading suppliers:', error);
    } finally {
      setSupplierLoading(false);
    }
  };

  // Search goods
  const searchGoods = async (query) => {
    if (!query || query.trim().length < 2) {
      setGoodsSearchResults([]);
      return;
    }

    setGoodsSearchLoading(true);
    try {
      const response = await getGoodsList({
        search: query.trim(),
        page: 1,
        pageSize: 20
      });
      setGoodsSearchResults(response.goods || []);
    } catch (error) {
      console.error('Error searching goods:', error);
      setGoodsSearchResults([]);
    } finally {
      setGoodsSearchLoading(false);
    }
  };

  // Debounced goods search
  const debouncedGoodsSearch = useCallback(
    debounce((query) => {
      searchGoods(query);
    }, 300),
    []
  );

  // Handle goods search
  useEffect(() => {
    if (goodsSearchTerm && goodsSearchTerm.trim().length >= 2) {
      debouncedGoodsSearch(goodsSearchTerm);
    } else {
      setGoodsSearchResults([]);
    }
  }, [goodsSearchTerm, debouncedGoodsSearch]);

  // Add item
  const handleAddItem = (goods) => {
    // Build available units list first
    const availableUnits = [
      { 
        unitName: goods.basicUnitName || 'Cái', 
        conversionRate: 1, 
        isBasicUnit: true,
        costPrice: goods.costPrice || 0
      }
    ];
    
    // Add additional units if available
    if (goods.additionalUnits && goods.additionalUnits.length > 0) {
      goods.additionalUnits.forEach(unit => {
        const conversionRate = unit.conversionRate || 1;
        availableUnits.push({
          unitName: unit.unitName,
          conversionRate,
          isBasicUnit: false,
          costPrice: (goods.costPrice || 0) / conversionRate
        });
      });
    }

    // Check existing items with same goodsId
    const existingItems = items.filter((item) => item.goodsId === goods.id);
    
    if (existingItems.length > 0) {
      // Get used units
      const usedUnits = existingItems.map(item => item.unitName);
      
      // Find unused units
      const unusedUnits = availableUnits.filter(unit => !usedUnits.includes(unit.unitName));
      
      if (unusedUnits.length === 0) {
        // All units are used
        openSnackbar({
          open: true,
          message: `Sản phẩm "${goods.name}" đã thêm hết tất cả đơn vị tính có sẵn`,
          variant: 'alert',
          alert: { color: 'warning' }
        });
        return;
      }
      
      // Use the first unused unit
      const selectedUnit = unusedUnits[0];
      const newItem = {
        goodsId: goods.id,
        goodsCode: goods.code,
        goodsName: goods.name,
        basicUnitName: goods.basicUnitName || 'Cái',
        unitName: selectedUnit.unitName,
        conversionRate: selectedUnit.conversionRate || 1,
        availableUnits,
        quantity: 1,
        unitPrice: selectedUnit.costPrice || 0,
        discount: 0,
        amount: selectedUnit.costPrice || 0
      };

      setItems([...items, newItem]);
      openSnackbar({
        open: true,
        message: `Đã thêm sản phẩm "${goods.name}" với ĐVT "${selectedUnit.unitName}"`,
        variant: 'alert',
        alert: { color: 'success' }
      });
    } else {
      // First time adding this product, use basic unit
      const basicUnit = availableUnits[0];
      const newItem = {
        goodsId: goods.id,
        goodsCode: goods.code,
        goodsName: goods.name,
        basicUnitName: goods.basicUnitName || 'Cái',
        unitName: basicUnit.unitName,
        conversionRate: basicUnit.conversionRate || 1,
        availableUnits,
        quantity: 1,
        unitPrice: basicUnit.costPrice || 0,
        discount: 0,
        amount: basicUnit.costPrice || 0
      };

      setItems([...items, newItem]);
      openSnackbar({
        open: true,
        message: `Đã thêm sản phẩm "${goods.name}"`,
        variant: 'alert',
        alert: { color: 'success' }
      });
    }

    setGoodsSearchTerm('');
    setGoodsSearchResults([]);
  };

  // Remove item
  const handleRemoveItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  // Update item quantity
  const handleUpdateQuantity = (index, quantity) => {
    const newItems = [...items];
    const item = newItems[index];
    if (quantity < 0) return;

    item.quantity = quantity;
    item.amount = item.quantity * item.unitPrice - item.discount;
    setItems(newItems);
  };

  // Update item price
  const handleUpdatePrice = (index, price) => {
    const newItems = [...items];
    const item = newItems[index];
    if (price < 0) return;

    item.unitPrice = price;
    item.amount = item.quantity * item.unitPrice - item.discount;
    setItems(newItems);
  };

  // Update item discount
  const handleUpdateItemDiscount = (index, discountValue) => {
    const newItems = [...items];
    const item = newItems[index];
    if (discountValue < 0) return;

    item.discount = discountValue;
    item.amount = item.quantity * item.unitPrice - item.discount;
    setItems(newItems);
  };

  // Update item unit
  const handleUpdateItemUnit = (index, unitName) => {
    const newItems = [...items];
    const item = newItems[index];
    const selectedUnit = item.availableUnits?.find(u => u.unitName === unitName);
    
    if (selectedUnit) {
      item.unitName = unitName;
      item.conversionRate = selectedUnit.conversionRate || 1;
      item.unitPrice = selectedUnit.costPrice;
      item.amount = item.quantity * item.unitPrice - item.discount;
    }
    
    setItems(newItems);
  };

  // Calculate totals
  const calculateTotals = () => {
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalItems = items.length;
    const supplierPayable = totalAmount - discount + importCost - otherCost;

    return {
      totalAmount,
      totalQuantity,
      totalItems,
      supplierPayable
    };
  };

  const totals = calculateTotals();

  // Handle submit
  const handleSubmit = async (shouldComplete = false) => {
    if (!supplier) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn nhà cung cấp',
        variant: 'alert',
        alert: { color: 'error' }
      });
      return;
    }

    if (items.length === 0) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn ít nhất một sản phẩm',
        variant: 'alert',
        alert: { color: 'error' }
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const importData = {
        code: code || undefined,
        purchaseOrderCode: purchaseOrderCode || undefined,
        supplierId: supplier.id,
        notes: notes || '',
        discount,
        importCost,
        otherCost,
        totalAmount: totals.totalAmount,
        supplierPayable: totals.supplierPayable,
        items: items.map((item) => ({
          id: item.id,
          goodsId: item.goodsId,
          goodsCode: item.goodsCode,
          goodsName: item.goodsName,
          unitName: item.unitName,
          conversionRate: item.conversionRate,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
          amount: item.amount,
          note: item.note || ''
        }))
      };

      const validation = validatePurchaseImportData(importData);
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

      const formattedData = formatPurchaseImportForAPI(importData);

      let response;
      if (isEdit) {
        response = await updatePurchaseImport(purchaseImport.id, formattedData);
      } else {
        response = await createPurchaseImport(formattedData);
      }

      if (shouldComplete) {
        const purchaseImportId = response.data.id;
        response = await completePurchaseImport(purchaseImportId);
        openSnackbar({
          open: true,
          message: isEdit ? 'Cập nhật và hoàn thành nhập hàng thành công!' : 'Tạo và hoàn thành nhập hàng thành công!',
          variant: 'alert',
          alert: { color: 'success' }
        });
      } else {
        openSnackbar({
          open: true,
          message: isEdit ? 'Cập nhật phiếu nhập thành công!' : 'Lưu phiếu tạm thành công!',
          variant: 'alert',
          alert: { color: 'success' }
        });
      }

      if (onSuccess) {
        onSuccess(response);
      }

      handleClose();
    } catch (error) {
      console.error('Error submitting purchase import:', error);
      openSnackbar({
        open: true,
        message: error.message || error.response?.data?.message || 'Có lỗi xảy ra khi lưu phiếu nhập hàng',
        variant: 'alert',
        alert: { color: 'error' }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleSaveTemporary = () => {
    handleSubmit(false);
  };

  const handleComplete = () => {
    handleSubmit(true);
  };

  return (
    <Dialog fullScreen open={open} onClose={handleClose} TransitionComponent={Transition}>
      {/* AppBar */}
      <AppBar sx={{ position: 'relative', boxShadow: 1 }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={handleClose} disabled={isSubmitting} sx={{ mr: 2 }}>
            <CloseCircle />
          </IconButton>
          <Typography sx={{ flex: 1 }} variant="h5" component="div">
            {dialogTitle}
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Content */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', md: 'row' },
        flexGrow: 1, 
        overflow: 'hidden' 
      }}>
        {/* Main Content */}
        <Box sx={{ flexGrow: 1, p: { xs: 1.5, sm: 2, md: 3 }, overflow: 'auto' }}>
          <Stack spacing={{ xs: 2, md: 3 }}>
            {/* Supplier & Code Section */}
            <Paper elevation={0} sx={{ p: { xs: 1.5, sm: 2 }, border: 1, borderColor: 'divider' }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                  <Box>
                    <Typography 
                      variant="caption" 
                      color="text.secondary" 
                      sx={{ mb: 0.5, display: 'block' }}
                    >
                      Nhà cung cấp <span style={{ color: 'red' }}>*</span>
                    </Typography>
                    <Autocomplete
                      fullWidth
                      value={supplier}
                      onChange={(event, newValue) => setSupplier(newValue)}
                      options={supplierOptions}
                      getOptionLabel={(option) => option.name || ''}
                      loading={supplierLoading}
                      disabled={isCompleted}
                      size="small"
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          size="small"
                          placeholder="Chọn nhà cung cấp..."
                          InputLabelProps={{ shrink: true }}
                          sx={{
                            '& .MuiInputBase-root': {
                              height: '40px'
                            }
                          }}
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {supplierLoading ? <CircularProgress size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }}
                        />
                      )}
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                  <Box>
                    <Typography 
                      variant="caption" 
                      color="text.secondary" 
                      sx={{ mb: 0.5, display: 'block' }}
                    >
                      Mã phiếu nhập
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      disabled={isCompleted}
                      placeholder="Mã tự động"
                      InputLabelProps={{ shrink: true }}
                      sx={{
                        '& .MuiInputBase-root': {
                          height: '40px'
                        }
                      }}
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                  <Box>
                    <Typography 
                      variant="caption" 
                      color="text.secondary" 
                      sx={{ mb: 0.5, display: 'block' }}
                    >
                      Mã đặt hàng nhập
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      value={purchaseOrderCode}
                      onChange={(e) => setPurchaseOrderCode(e.target.value)}
                      disabled={isCompleted}
                      placeholder="Tùy chọn"
                      InputLabelProps={{ shrink: true }}
                      sx={{
                        '& .MuiInputBase-root': {
                          height: '40px'
                        }
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Paper>

            {/* Goods Search */}
            <Paper elevation={0} sx={{ p: { xs: 1.5, sm: 2 }, border: 1, borderColor: 'divider' }}>
              <Box>
                <TextField
                  fullWidth
                  size="small"
                  ref={goodsSearchRef}
                  placeholder="Tìm hàng hóa theo mã hoặc tên"
                  value={goodsSearchTerm}
                  onChange={(e) => setGoodsSearchTerm(e.target.value)}
                  disabled={isCompleted}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    '& .MuiInputBase-root': {
                      height: '40px'
                    }
                  }}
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
              </Box>

              {/* Search Results */}
              {goodsSearchResults.length > 0 && (
                <Paper elevation={2} sx={{ mt: 1, maxHeight: 200, overflow: 'auto' }}>
                  {goodsSearchResults.map((goods) => (
                    <Box
                      key={goods.id}
                      sx={{
                        p: 1.5,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: 'action.hover' },
                        borderBottom: '1px solid',
                        borderColor: 'divider'
                      }}
                      onClick={() => handleAddItem(goods)}
                    >
                      <Typography variant="subtitle2">{goods.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {goods.code} • {goods.basicUnitName}
                      </Typography>
                    </Box>
                  ))}
                </Paper>
              )}
            </Paper>

            {/* Items Table/Cards */}
            <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: { xs: 2, md: 1 }, flexGrow: { xs: 1, md: 0 } }}>
              {/* Desktop: Table view */}
              {!isMobile && (
                <TableContainer sx={{ maxHeight: { xs: 'calc(70vh - 80px)', sm: 'calc(60vh - 80px)', md: 500 } }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.100' }}>
                        <TableCell width={40}>STT</TableCell>
                        <TableCell width={40}></TableCell>
                        <TableCell>Tên hàng</TableCell>
                        <TableCell align='center' width={120}>ĐVT</TableCell>
                        <TableCell align="right" width={120}>Số lượng</TableCell>
                        <TableCell align="right" width={150}>Đơn giá</TableCell>
                        <TableCell align="right" width={120}>Giảm giá</TableCell>
                        <TableCell align="right" width={150}>Thành tiền</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>
                            <IconButton size="small" color="error" onClick={() => handleRemoveItem(index)} disabled={isCompleted}>
                              <Trash size={16} />
                            </IconButton>
                          </TableCell>
                          <TableCell>
                            <Typography variant="subtitle2">{item.goodsName}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.goodsCode}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {item.availableUnits && item.availableUnits.length > 1 ? (
                              <Select
                                size="small"
                                value={item.unitName}
                                onChange={(e) => handleUpdateItemUnit(index, e.target.value)}
                                disabled={isCompleted}
                                sx={{ minWidth: 80 }}
                              >
                                {item.availableUnits.map((unit) => (
                                  <MenuItem key={unit.unitName} value={unit.unitName}>
                                    {unit.unitName}
                                  </MenuItem>
                                ))}
                              </Select>
                            ) : (
                              <Typography variant="body2">{item.unitName}</Typography>
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end">
                              <IconButton
                                size="small"
                                onClick={() => handleUpdateQuantity(index, item.quantity - 1)}
                                disabled={isCompleted}
                              >
                                <Minus size={14} />
                              </IconButton>
                              <TextField
                                size="small"
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleUpdateQuantity(index, parseInt(e.target.value) || 0)}
                                disabled={isCompleted}
                                sx={{ width: 70 }}
                                inputProps={{ min: 0, style: { textAlign: 'center' } }}
                              />
                              <IconButton
                                size="small"
                                onClick={() => handleUpdateQuantity(index, item.quantity + 1)}
                                disabled={isCompleted}
                              >
                                <Add size={14} />
                              </IconButton>
                            </Stack>
                          </TableCell>
                          <TableCell align="right">
                            <NumericFormat
                              customInput={TextField}
                              size="small"
                              value={item.unitPrice}
                              onValueChange={(values) => handleUpdatePrice(index, values.floatValue || 0)}
                              disabled={isCompleted}
                              sx={{ width: 120 }}
                              thousandSeparator=","
                              decimalScale={0}
                              allowNegative={false}
                              style={{ textAlign: 'right' }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <NumericFormat
                              customInput={TextField}
                              size="small"
                              value={item.discount}
                              onValueChange={(values) => handleUpdateItemDiscount(index, values.floatValue || 0)}
                              disabled={isCompleted}
                              sx={{ width: 100 }}
                              thousandSeparator=","
                              decimalScale={0}
                              allowNegative={false}
                              style={{ textAlign: 'right' }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight={600}>
                              <NumericFormat value={item.amount} displayType="text" thousandSeparator="," decimalScale={0} />
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                      {items.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={8} align="center">
                            <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                              Chưa có sản phẩm. Tìm và thêm sản phẩm ở trên.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {/* Mobile: Card view */}
              {isMobile && (
                <Box sx={{ maxHeight: 'calc(70vh - 80px)', minHeight: 400, overflow: 'auto', p: 1.5 }}>
                  {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
                      Chưa có sản phẩm. Tìm và thêm sản phẩm ở trên.
                    </Typography>
                  ) : (
                    <Stack spacing={1.5}>
                      {items.map((item, index) => (
                        <Card 
                          key={index} 
                          variant="outlined"
                          sx={{ 
                            borderRadius: 2,
                            '&:hover': { borderColor: 'primary.main', boxShadow: 1 }
                          }}
                        >
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            {/* Header: STT, Name & Delete */}
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
                              <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ flex: 1 }}>
                                <Chip 
                                  label={index + 1} 
                                  size="small" 
                                  sx={{ 
                                    minWidth: 28, 
                                    height: 24,
                                    bgcolor: 'primary.lighter',
                                    color: 'primary.main',
                                    fontWeight: 600
                                  }} 
                                />
                                <Box>
                                  <Typography variant="subtitle2" fontWeight={600}>{item.goodsName}</Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {item.goodsCode}
                                  </Typography>
                                </Box>
                              </Stack>
                              <IconButton 
                                size="small" 
                                color="error" 
                                onClick={() => handleRemoveItem(index)} 
                                disabled={isCompleted}
                                sx={{ ml: 1 }}
                              >
                                <Trash size={18} />
                              </IconButton>
                            </Stack>

                            {/* Unit & Quantity Row */}
                            <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                              <Grid size={6}>
                                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                  Đơn vị tính
                                </Typography>
                                {item.availableUnits && item.availableUnits.length > 1 ? (
                                  <Select
                                    fullWidth
                                    size="small"
                                    value={item.unitName}
                                    onChange={(e) => handleUpdateItemUnit(index, e.target.value)}
                                    disabled={isCompleted}
                                  >
                                    {item.availableUnits.map((unit) => (
                                      <MenuItem key={unit.unitName} value={unit.unitName}>
                                        {unit.unitName}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                ) : (
                                  <TextField
                                    fullWidth
                                    size="small"
                                    value={item.unitName}
                                    disabled
                                  />
                                )}
                              </Grid>
                              <Grid size={6}>
                                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                  Số lượng
                                </Typography>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleUpdateQuantity(index, item.quantity - 1)}
                                    disabled={isCompleted}
                                    sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
                                  >
                                    <Minus size={16} />
                                  </IconButton>
                                  <TextField
                                    size="small"
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => handleUpdateQuantity(index, parseInt(e.target.value) || 0)}
                                    disabled={isCompleted}
                                    sx={{ flex: 1 }}
                                    inputProps={{ min: 0, style: { textAlign: 'center' } }}
                                  />
                                  <IconButton
                                    size="small"
                                    onClick={() => handleUpdateQuantity(index, item.quantity + 1)}
                                    disabled={isCompleted}
                                    sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
                                  >
                                    <Add size={16} />
                                  </IconButton>
                                </Stack>
                              </Grid>
                            </Grid>

                            {/* Price & Discount Row */}
                            <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                              <Grid size={6}>
                                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                  Đơn giá
                                </Typography>
                                <NumericFormat
                                  customInput={TextField}
                                  fullWidth
                                  size="small"
                                  value={item.unitPrice}
                                  onValueChange={(values) => handleUpdatePrice(index, values.floatValue || 0)}
                                  disabled={isCompleted}
                                  thousandSeparator=","
                                  decimalScale={0}
                                  allowNegative={false}
                                  style={{ textAlign: 'right' }}
                                />
                              </Grid>
                              <Grid size={6}>
                                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                  Giảm giá
                                </Typography>
                                <NumericFormat
                                  customInput={TextField}
                                  fullWidth
                                  size="small"
                                  value={item.discount}
                                  onValueChange={(values) => handleUpdateItemDiscount(index, values.floatValue || 0)}
                                  disabled={isCompleted}
                                  thousandSeparator=","
                                  decimalScale={0}
                                  allowNegative={false}
                                  style={{ textAlign: 'right' }}
                                />
                              </Grid>
                            </Grid>

                            {/* Total */}
                            <Box sx={{ 
                              bgcolor: 'grey.50', 
                              borderRadius: 1, 
                              p: 1.5, 
                              display: 'flex', 
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}>
                              <Typography variant="body2" color="text.secondary">Thành tiền:</Typography>
                              <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                                <NumericFormat value={item.amount} displayType="text" thousandSeparator="," decimalScale={0} suffix=" đ" />
                              </Typography>
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  )}
                </Box>
              )}
            </Paper>
          </Stack>
        </Box>

        {/* Sidebar - responsive: Box on mobile, Drawer on desktop */}
        {isMobile ? (
          <Paper 
            elevation={0} 
            sx={{ 
              p: { xs: 1.5, sm: 2 }, 
              borderTop: 1, 
              borderColor: 'divider',
              bgcolor: 'background.paper'
            }}
          >
            <Stack spacing={2}>
              {/* Summary Fields */}
              <Stack spacing={2}>

                {/* Status */}
                <Stack direction="row" justifyContent="space-start" alignItems="center">
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mr: 1 }}>
                    Trạng thái
                  </Typography>
                  <PurchaseImportStatusChip status={purchaseImport?.status || PurchaseImportStatus.TEMPORARY} />
                </Stack>

                {/* Totals */}
                <Box>
                  <Stack direction="row" justifyContent="space-start" sx={{ mb: 1 }}>
                    <Typography variant="body2" sx={{ mr: 1, mb:1 }}>Tổng tiền hàng</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      <NumericFormat value={totals.totalAmount} displayType="text" thousandSeparator="," decimalScale={0} />
                    </Typography>
                  </Stack>

                  <Grid container spacing={1} sx={{ mt: 1 }}>
                    <Grid size={4}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Giảm giá"
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                        disabled={isCompleted}
                        inputProps={{ min: 0 }}
                      />
                    </Grid>
                    <Grid size={4}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Chi phí NCC"
                        type="number"
                        value={importCost}
                        onChange={(e) => setImportCost(parseFloat(e.target.value) || 0)}
                        disabled={isCompleted}
                        inputProps={{ min: 0 }}
                      />
                    </Grid>
                    <Grid size={4}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Đã trả NCC"
                        type="number"
                        value={otherCost}
                        onChange={(e) => setOtherCost(parseFloat(e.target.value) || 0)}
                        disabled={isCompleted}
                        inputProps={{ min: 0 }}
                      />
                    </Grid>
                  </Grid>
                </Box>

                <Divider />

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="subtitle2" fontWeight={600}>
                    Cần trả NCC
                  </Typography>
                  <Typography variant="h6" color="primary">
                    <NumericFormat value={totals.supplierPayable} displayType="text" thousandSeparator="," decimalScale={0} />
                  </Typography>
                </Stack>

                <Divider />

                {/* Notes */}
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Ghi chú"
                  placeholder="Nhập ghi chú..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isCompleted}
                  size="small"
                />

                <Divider />

                {/* Action Buttons */}
                {(!isEdit || purchaseImport?.status === PurchaseImportStatus.TEMPORARY) && (
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<TickCircle />}
                    onClick={isEdit ? handleComplete : handleSaveTemporary}
                    disabled={isSubmitting || items.length === 0}
                    sx={{ bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                  >
                    {isSubmitting ? <CircularProgress size={24} /> : (isEdit ? 'Hoàn thành' : 'Tạo phiếu')}
                  </Button>
                )}

                {isEdit && purchaseImport?.status === PurchaseImportStatus.COMPLETED && (
                  <Box sx={{ p: 2, bgcolor: 'success.lighter', borderRadius: 1 }}>
                    <Typography variant="body2" color="success.dark" align="center">
                      Phiếu nhập đã hoàn thành
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Stack>
          </Paper>
        ) : (
          <Drawer
            variant="persistent"
            anchor="right"
            open={sidebarOpen}
            sx={{
              width: 380,
              flexShrink: 0,
              '& .MuiDrawer-paper': {
                width: 380,
                position: 'relative',
                borderLeft: 1,
                borderColor: 'divider'
              }
            }}
          >
            <Box sx={{ p: 2, overflow: 'auto', height: '100%' }}>
              <Stack spacing={2}>
                {/* Summary Fields */}
                <Stack spacing={2}>
                  {/* Status */}
                  <Stack direction="row" justifyContent="space-start" alignItems="center">
                    <Typography variant="subtitle2" fontWeight={600} sx={{ mr: 1 }}>
                      Trạng thái
                    </Typography>
                    <PurchaseImportStatusChip status={purchaseImport?.status || PurchaseImportStatus.TEMPORARY} />
                  </Stack>

                  <Divider />

                  {/* Totals */}
                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                      <Typography variant="body2">Tổng tiền hàng</Typography>
                      <Typography variant="body2" fontWeight={600}>
                        <NumericFormat value={totals.totalAmount} displayType="text" thousandSeparator="," decimalScale={0} />
                      </Typography>
                    </Stack>

                    <Grid container spacing={1} sx={{ mt: 1 }}>
                      <Grid size={6}>
                        <NumericFormat
                          customInput={TextField}
                          fullWidth
                          size="small"
                          label="Giảm giá"
                          value={discount}
                          onValueChange={(values) => setDiscount(values.floatValue || 0)}
                          disabled={isCompleted}
                          thousandSeparator=","
                          decimalScale={0}
                          allowNegative={false}
                        />
                      </Grid>
                      <Grid size={6}>
                        <NumericFormat
                          customInput={TextField}
                          fullWidth
                          size="small"
                          label="Đã trả NCC"
                          value={otherCost}
                          onValueChange={(values) => setOtherCost(values.floatValue || 0)}
                          disabled={isCompleted}
                          thousandSeparator=","
                          decimalScale={0}
                          allowNegative={false}
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  <Divider />

                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="subtitle2" fontWeight={600}>
                      Cần trả NCC
                    </Typography>
                    <Typography variant="h6" color="primary">
                      <NumericFormat value={totals.supplierPayable} displayType="text" thousandSeparator="," decimalScale={0} />
                    </Typography>
                  </Stack>

                  <Divider />

                  {/* Notes */}
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Ghi chú"
                    placeholder="Nhập ghi chú..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    disabled={isCompleted}
                    size="small"
                  />

                  <Divider />

                  {/* Action Buttons */}
                  {(!isEdit || purchaseImport?.status === PurchaseImportStatus.TEMPORARY) && (
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<TickCircle />}
                      onClick={isEdit ? handleComplete : handleSaveTemporary}
                      disabled={isSubmitting || items.length === 0}
                      sx={{ bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                      {isSubmitting ? <CircularProgress size={24} /> : (isEdit ? 'Hoàn thành' : 'Tạo phiếu')}
                    </Button>
                  )}

                  {isEdit && purchaseImport?.status === PurchaseImportStatus.COMPLETED && (
                    <Box sx={{ p: 2, bgcolor: 'success.lighter', borderRadius: 1 }}>
                      <Typography variant="body2" color="success.dark" align="center">
                        Phiếu nhập đã hoàn thành
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Stack>
            </Box>
          </Drawer>
        )}
      </Box>
    </Dialog>
  );
}

PurchaseImportDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  purchaseImport: PropTypes.object
};
