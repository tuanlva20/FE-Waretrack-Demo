import PropTypes from 'prop-types';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';

// material-ui
import AppBar from '@mui/material/AppBar';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Slide from '@mui/material/Slide';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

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
import { Add, CloseCircle, Minus, Save2, SearchNormal1, TickCircle, Trash } from 'iconsax-reactjs';

// ==============================|| TRANSITION ||============================== //

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

// ==============================|| PURCHASE IMPORT DIALOG ||============================== //

export default function PurchaseImportDialog({ open, onClose, purchaseImport = null, onSuccess }) {
  const theme = useTheme();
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

  // Load purchase import data
  useEffect(() => {
    if (open) {
      if (isEdit && purchaseImport) {
        setCode(purchaseImport.code || '');
        setPurchaseOrderCode(purchaseImport.purchaseOrderCode || '');
        setSupplier(purchaseImport.supplier || null);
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
    const existing = items.find((item) => item.goodsId === goods.id);
    if (existing) {
      openSnackbar({
        open: true,
        message: 'Sản phẩm đã có trong danh sách',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    const newItem = {
      goodsId: goods.id,
      goodsCode: goods.code,
      goodsName: goods.name,
      unitName: goods.unitName || 'Cái',
      quantity: 1,
      unitPrice: goods.costPrice || 0,
      discount: 0,
      amount: goods.costPrice || 0
    };

    setItems([...items, newItem]);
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

  // Calculate totals
  const calculateTotals = () => {
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalItems = items.length;
    const supplierPayable = totalAmount - discount + importCost + otherCost;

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
          goodsId: item.goodsId,
          goodsCode: item.goodsCode,
          goodsName: item.goodsName,
          unitName: item.unitName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
          amount: item.amount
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
        response = await completePurchaseImport(response.id);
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
          <Typography sx={{ flex: 1 }} variant="h5" component="div">
            {dialogTitle}
          </Typography>
          <IconButton edge="end" color="inherit" onClick={handleClose} disabled={isSubmitting}>
            <CloseCircle />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Content */}
      <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
        {/* Main Content */}
        <Box sx={{ flexGrow: 1, p: 3, overflow: 'auto' }}>
          <Stack spacing={3}>
            {/* Supplier & Code Section */}
            <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Box>
                    <Typography 
                      variant="caption" 
                      color="text.secondary" 
                      sx={{ mb: 0.5, display: 'block' }}
                    >
                      Nhà cung cấp <span style={{ color: 'red' }}>*</span>
                    </Typography>
                    <Autocomplete
                      // fullWidth
                      value={supplier}
                      onChange={(event, newValue) => setSupplier(newValue)}
                      options={supplierOptions}
                      getOptionLabel={(option) => option.name || ''}
                      loading={supplierLoading}
                      disabled={isCompleted}
                      size="small"
                      sx={{ minWidth: '180px' }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          // fullWidth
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
                <Grid item xs={12} md={4}>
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
                <Grid item xs={12} md={4}>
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
            <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
              <Box>
                <Typography 
                  variant="caption" 
                  color="text.secondary" 
                  sx={{ mb: 0.5, display: 'block' }}
                >
                  Tìm kiếm hàng hóa
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  ref={goodsSearchRef}
                  placeholder="Tìm hàng hóa theo mã hoặc tên (nhập ít nhất 2 ký tự)"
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
                        {goods.code} • {goods.unitName}
                      </Typography>
                    </Box>
                  ))}
                </Paper>
              )}
            </Paper>

            {/* Items Table */}
            <Paper elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
              <TableContainer sx={{ maxHeight: 400 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.100' }}>
                      <TableCell width={40}>STT</TableCell>
                      <TableCell width={40}></TableCell>
                      <TableCell>Tên hàng</TableCell>
                      <TableCell>ĐVT</TableCell>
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
                        <TableCell>{item.unitName}</TableCell>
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
                          <TextField
                            size="small"
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) => handleUpdatePrice(index, parseFloat(e.target.value) || 0)}
                            disabled={isCompleted}
                            sx={{ width: 120 }}
                            inputProps={{ min: 0, style: { textAlign: 'right' } }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <TextField
                            size="small"
                            type="number"
                            value={item.discount}
                            onChange={(e) => handleUpdateItemDiscount(index, parseFloat(e.target.value) || 0)}
                            disabled={isCompleted}
                            sx={{ width: 100 }}
                            inputProps={{ min: 0, style: { textAlign: 'right' } }}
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
            </Paper>
          </Stack>
        </Box>

        {/* Sidebar */}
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
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Mã phiếu nhập
                  </Typography>
                  <Typography variant="body1">{code || 'Mã phiếu tự động'}</Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Mã đặt hàng nhập
                  </Typography>
                  <Typography variant="body1">{purchaseOrderCode || '—'}</Typography>
                </Box>

                <Divider />

                {/* Status */}
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle2" fontWeight={600}>
                    Trạng thái
                  </Typography>
                  <Chip label="Phiếu tạm" color="warning" variant="outlined" size="small" />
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
                </Box>

                <TextField
                  fullWidth
                  size="small"
                  label="Chi phí nhập hàng NCC"
                  type="number"
                  value={importCost}
                  onChange={(e) => setImportCost(parseFloat(e.target.value) || 0)}
                  disabled={isCompleted}
                  inputProps={{ min: 0 }}
                />

                <TextField
                  fullWidth
                  size="small"
                  label="Cần trả nhà cung cấp"
                  type="number"
                  value={otherCost}
                  onChange={(e) => setOtherCost(parseFloat(e.target.value) || 0)}
                  disabled={isCompleted}
                  inputProps={{ min: 0 }}
                />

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
                  <Stack spacing={1}>
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<TickCircle />}
                      onClick={handleComplete}
                      disabled={isSubmitting || items.length === 0}
                      sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }}
                    >
                      {isSubmitting ? <CircularProgress size={24} /> : 'Hoàn thành'}
                    </Button>

                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Save2 />}
                      onClick={handleSaveTemporary}
                      disabled={isSubmitting || items.length === 0}
                    >
                      Lưu tạm
                    </Button>
                  </Stack>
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

        {/* Toggle Sidebar Button (when closed) */}
        {!sidebarOpen && (
          <IconButton
            onClick={() => setSidebarOpen(true)}
            sx={{
              position: 'fixed',
              right: 16,
              top: '50%',
              transform: 'translateY(-50%)',
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': { bgcolor: 'primary.dark' }
            }}
          >
            <SearchNormal1 />
          </IconButton>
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
