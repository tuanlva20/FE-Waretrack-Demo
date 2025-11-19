import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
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
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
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
import { getGoodsList } from 'api/goods';
import { createPromotion, updatePromotion } from 'api/promotion';

// assets
import { Add, Gift, Save2, Trash } from 'iconsax-reactjs';

// ==============================|| PROMOTION DIALOG ||============================== //

export default function PromotionDialog({ open, onClose, editData }) {
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [goodsList, setGoodsList] = useState([]);
  
  // Form data
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'Hàng hóa',
    promotionType: 'Mua hàng tặng hàng',
    startDate: new Date(),
    endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    status: 'Kích hoạt',
    notes: '',
    purchaseItems: [],
    giftItems: [],
    discountItems: [],
    discountValue: 0,
    discountType: 'VND',
    applyToAllQuantity: false
  });

  const [errors, setErrors] = useState({});

  // Fetch goods list
  useEffect(() => {
    if (open) {
      fetchGoodsList();
    }
  }, [open]);

  // Load edit data
  useEffect(() => {
    if (editData && open) {
      setFormData({
        code: editData.code || '',
        name: editData.name || '',
        type: editData.type || 'Hàng hóa',
        promotionType: editData.promotionType || 'Mua hàng tặng hàng',
        startDate: editData.startDate ? new Date(editData.startDate) : new Date(),
        endDate: editData.endDate ? new Date(editData.endDate) : new Date(),
        status: editData.status || 'Kích hoạt',
        notes: editData.notes || '',
        purchaseItems: editData.purchaseItems || [],
        giftItems: editData.giftItems || [],
        discountItems: editData.discountItems || [],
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
        endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
        status: 'Kích hoạt',
        notes: '',
        purchaseItems: [],
        giftItems: [],
        discountItems: [],
        discountValue: 0,
        discountType: 'VND',
        applyToAllQuantity: false
      });
    }
  }, [editData, open]);

  const fetchGoodsList = async () => {
    try {
      const response = await getGoodsList({ page: 1, pageSize: 1000 });
      setGoodsList(response?.data?.goods || []);
    } catch (error) {
      console.error('Error fetching goods list:', error);
    }
  };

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

  const handleTabChange = (event, newValue) => {
    // Tabs removed - no longer needed
  };

  // Purchase items management
  const addPurchaseItem = () => {
    setFormData(prev => ({
      ...prev,
      purchaseItems: [
        ...prev.purchaseItems,
        { id: Date.now(), quantity: 1, goods: null, discountValue: 0, discountType: 'VND' }
      ]
    }));
  };

  const removePurchaseItem = (index) => {
    setFormData(prev => ({
      ...prev,
      purchaseItems: prev.purchaseItems.filter((_, i) => i !== index)
    }));
  };

  const updatePurchaseItem = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      purchaseItems: prev.purchaseItems.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  // Gift items management
  const addGiftItem = () => {
    setFormData(prev => ({
      ...prev,
      giftItems: [
        ...prev.giftItems,
        { id: Date.now(), quantity: 1, goods: null }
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
        { id: Date.now(), quantity: 1, goods: null }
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

    if (!formData.code.trim()) {
      newErrors.code = 'Vui lòng nhập mã chương trình';
    }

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
        newErrors.purchaseItems = 'Vui lòng thêm ít nhất 1 hàng hóa mua';
      }
      
      if (formData.giftItems.length === 0) {
        newErrors.giftItems = 'Vui lòng thêm ít nhất 1 hàng hóa tặng';
      }
    } else if (formData.promotionType === 'Mua hàng giảm giá hàng') {
      if (formData.purchaseItems.length === 0) {
        newErrors.purchaseItems = 'Vui lòng thêm ít nhất 1 hàng hóa mua';
      }
      
      if (formData.discountItems.length === 0) {
        newErrors.discountItems = 'Vui lòng thêm ít nhất 1 hàng hóa được giảm giá';
      }

      // Check if any purchase item has discount value
      const hasDiscount = formData.purchaseItems.some(item => item.discountValue > 0);
      if (!hasDiscount) {
        newErrors.purchaseItems = 'Vui lòng nhập giá trị khuyến mãi cho ít nhất 1 hàng hóa';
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
      
      if (editData) {
        await updatePromotion(editData.id, formData);
        enqueueSnackbar('Cập nhật chương trình khuyến mãi thành công', { variant: 'success' });
      } else {
        await createPromotion(formData);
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
        <Stack direction="row" alignItems="center" spacing={1}>
          <Gift size={24} variant="Bold" />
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
                  placeholder="Mã tự động"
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
                  label="Tên chương trình"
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
                  placeholder="Ghi chú..."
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
                    label="Từ ngày *"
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
                    label="Đến ngày *"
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
                      Khuyến mại theo
                    </Typography>
                    <Autocomplete
                      options={['Hàng hóa', 'Hóa đơn']}
                      value={formData.type}
                      onChange={(e, newValue) => handleChange('type', newValue || 'Hàng hóa')}
                      renderInput={(params) => (
                        <TextField {...params} placeholder="Chọn loại khuyến mại" size="small" />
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
                      options={['Mua hàng tặng hàng', 'Mua hàng giảm giá hàng']}
                      value={formData.promotionType}
                      onChange={(e, newValue) => handleChange('promotionType', newValue || 'Mua hàng tặng hàng')}
                      renderInput={(params) => (
                        <TextField {...params} placeholder="Chọn hình thức khuyến mại" size="small" />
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
                            #
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '45%' }}>
                            Hàng/Nhóm hàng mua
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '45%' }}>
                            Hàng/Nhóm hàng tặng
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
                                    getOptionLabel={(option) => `${option.code} - ${option.name}`}
                                    value={item.goods}
                                    onChange={(e, newValue) => updatePurchaseItem(index, 'goods', newValue)}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Chọn hàng mua" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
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
                                      if (!newGiftItems[index]) newGiftItems[index] = { id: Date.now(), quantity: 1, goods: null };
                                      newGiftItems[index].quantity = parseInt(e.target.value) || 1;
                                      setFormData(prev => ({ ...prev, giftItems: newGiftItems }));
                                    }}
                                    sx={{ width: 70 }}
                                    inputProps={{ min: 1 }}
                                  />
                                  <Autocomplete
                                    size="small"
                                    options={goodsList}
                                    getOptionLabel={(option) => `${option.code} - ${option.name}`}
                                    value={formData.giftItems[index]?.goods || null}
                                    onChange={(e, newValue) => {
                                      const newGiftItems = [...formData.giftItems];
                                      if (!newGiftItems[index]) newGiftItems[index] = { id: Date.now(), quantity: 1, goods: null };
                                      newGiftItems[index].goods = newValue;
                                      setFormData(prev => ({ ...prev, giftItems: newGiftItems }));
                                    }}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Chọn hàng tặng" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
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
                                    getOptionLabel={(option) => `${option.code} - ${option.name}`}
                                    value={item.goods}
                                    onChange={(e, newValue) => updatePurchaseItem(index, 'goods', newValue)}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Chọn hàng mua" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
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
                                      if (!newDiscountItems[index]) newDiscountItems[index] = { id: Date.now(), quantity: 1, goods: null };
                                      newDiscountItems[index].quantity = parseInt(e.target.value) || 1;
                                      setFormData(prev => ({ ...prev, discountItems: newDiscountItems }));
                                    }}
                                    sx={{ width: 70 }}
                                    inputProps={{ min: 1 }}
                                  />
                                  <Autocomplete
                                    size="small"
                                    options={goodsList}
                                    getOptionLabel={(option) => `${option.code} - ${option.name}`}
                                    value={formData.discountItems[index]?.goods || null}
                                    onChange={(e, newValue) => {
                                      const newDiscountItems = [...formData.discountItems];
                                      if (!newDiscountItems[index]) newDiscountItems[index] = { id: Date.now(), quantity: 1, goods: null };
                                      newDiscountItems[index].goods = newValue;
                                      setFormData(prev => ({ ...prev, discountItems: newDiscountItems }));
                                    }}
                                    renderInput={(params) => (
                                      <TextField {...params} placeholder="Chọn hàng được giảm giá" />
                                    )}
                                    sx={{ flex: 1 }}
                                  />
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
          Lưu (F9)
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
