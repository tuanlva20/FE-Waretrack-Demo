import PropTypes from 'prop-types';
import { useEffect, useMemo, useState } from 'react';

// material-ui
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';

// third-party
import { NumericFormat } from 'react-number-format';

// assets
import { Add, CloseCircle, Minus, Save2 } from 'iconsax-reactjs';

// ==============================|| PRICE EDIT DIALOG ||============================== //

// Utility function to round to 2 decimal places
const roundToTwoDecimals = (num) => {
  return Math.round(num * 100) / 100;
};

export default function PriceEditDialog({
  open,
  onClose,
  goods,
  onPriceUpdate,
  onBulkUpdate,
  totalItems,
  initialPriceType = 'all'
}) {
  const [currentPriceType, setCurrentPriceType] = useState('all');
  const [adjustmentValue, setAdjustmentValue] = useState(0);
  const [adjustmentType, setAdjustmentType] = useState('percentage'); // 'amount' or 'percentage'
  const [applyToAll, setApplyToAll] = useState(false);

  // Reset to 'all' when dialog opens, but respect initialPriceType if provided
  useEffect(() => {
    if (open) {
      console.log('PriceEditDialog useEffect:', { open, initialPriceType }); // Debug
      // Force to 'all' when dialog opens, unless a specific priceType is provided
      if (initialPriceType && ['costPrice', 'salePrice', 'exportPrice'].includes(initialPriceType)) {
        setCurrentPriceType(initialPriceType);
      } else {
        setCurrentPriceType('all');
      }
      setAdjustmentValue(0);
      setAdjustmentType('percentage');
      setApplyToAll(false);
    }
  }, [open, initialPriceType]);

  // Price type options
  const priceTypeOptions = [
    { value: 'all', label: 'Tất cả' },
    { value: 'costPrice', label: 'Giá vốn' },
    { value: 'salePrice', label: 'Giá bán' },
    { value: 'exportPrice', label: 'Giá xuất' }
  ];

  // Calculate new prices for all types when "Tất cả" is selected
  const newPrices = useMemo(() => {
    if (!goods) return { costPrice: 0, salePrice: 0, exportPrice: 0 };
    
    const costPrice = goods.costPrice || 0;
    const salePrice = goods.salePrice || 0;
    const exportPrice = goods.exportPrice || 0;
    
    if (adjustmentValue === 0) {
      return { costPrice, salePrice, exportPrice };
    }
    
    let newCostPrice = costPrice;
    let newSalePrice = salePrice;
    let newExportPrice = exportPrice;
    
    if (adjustmentType === 'percentage') {
      newCostPrice = costPrice * (1 + adjustmentValue / 100);
      newSalePrice = salePrice * (1 + adjustmentValue / 100);
      newExportPrice = exportPrice * (1 + adjustmentValue / 100);
    } else {
      newCostPrice = costPrice + adjustmentValue;
      newSalePrice = salePrice + adjustmentValue;
      newExportPrice = exportPrice + adjustmentValue;
    }
    
    return {
      costPrice: Math.max(0, roundToTwoDecimals(newCostPrice)),
      salePrice: Math.max(0, roundToTwoDecimals(newSalePrice)),
      exportPrice: Math.max(0, roundToTwoDecimals(newExportPrice))
    };
  }, [goods, adjustmentValue, adjustmentType]);

  // Calculate new price for single type
  const newPrice = useMemo(() => {
    if (!goods) return 0;
    
    if (currentPriceType === 'all') {
      // For "all", return the first price for display purposes
      return newPrices.costPrice;
    }
    
    const currentPrice = goods[currentPriceType] || 0;
    
    if (adjustmentValue === 0) {
      return currentPrice;
    }
    
    let calculatedPrice = currentPrice;
    if (adjustmentType === 'percentage') {
      calculatedPrice = currentPrice * (1 + adjustmentValue / 100);
    } else {
      calculatedPrice = currentPrice + adjustmentValue;
    }

    return Math.max(0, roundToTwoDecimals(calculatedPrice));
  }, [goods, currentPriceType, adjustmentValue, adjustmentType, newPrices]);

  const handleClose = () => {
    // Reset form
    setCurrentPriceType('all');
    setAdjustmentValue(0);
    setAdjustmentType('percentage');
    setApplyToAll(false);
    onClose(false);
  };

  const handleConfirm = () => {
    if (applyToAll && onBulkUpdate) {
      // Apply to all items
      onBulkUpdate({
        priceType: currentPriceType,
        adjustmentValue,
        adjustmentType,
        newPrice
      });
    } else if (goods && onPriceUpdate) {
      // Apply to single item
      if (currentPriceType === 'all') {
        // Apply to all price types for this item
        const costPrice = goods.costPrice || 0;
        const salePrice = goods.salePrice || 0;
        const exportPrice = goods.exportPrice || 0;
        
        let newCostPrice = costPrice;
        let newSalePrice = salePrice;
        let newExportPrice = exportPrice;
        
        if (adjustmentType === 'percentage') {
          newCostPrice = costPrice * (1 + adjustmentValue / 100);
          newSalePrice = salePrice * (1 + adjustmentValue / 100);
          newExportPrice = exportPrice * (1 + adjustmentValue / 100);
        } else {
          newCostPrice = costPrice + adjustmentValue;
          newSalePrice = salePrice + adjustmentValue;
          newExportPrice = exportPrice + adjustmentValue;
        }
        
        // Update all three prices with rounding
        onPriceUpdate(goods.id, 'costPrice', Math.max(0, roundToTwoDecimals(newCostPrice)));
        onPriceUpdate(goods.id, 'salePrice', Math.max(0, roundToTwoDecimals(newSalePrice)));
        onPriceUpdate(goods.id, 'exportPrice', Math.max(0, roundToTwoDecimals(newExportPrice)));
      } else {
        // Apply to single price type
        onPriceUpdate(goods.id, currentPriceType, newPrice);
      }
    }
    
    handleClose();
  };

  const handleAdjustmentTypeChange = (event, newType) => {
    if (newType !== null) {
      setAdjustmentType(newType);
    }
  };

  const incrementValue = () => {
    if (!goods) return;
    
    let newAdjustmentValue = adjustmentValue;
    
    if (adjustmentType === 'percentage') {
      // Tăng 1% so với giá hiện tại
      newAdjustmentValue = Math.min(1000, adjustmentValue + 1);
    } else {
      // Tăng 1000 VND so với giá hiện tại
      newAdjustmentValue = adjustmentValue + 1000;
    }
    
    setAdjustmentValue(newAdjustmentValue);
  };

  const decrementValue = () => {
    if (!goods) return;
    
    let newAdjustmentValue = adjustmentValue;
    
    if (adjustmentType === 'percentage') {
      // Giảm 1% so với giá hiện tại
      newAdjustmentValue = Math.max(-100, adjustmentValue - 1);
    } else {
      // Giảm 1000 VND so với giá hiện tại
      if (currentPriceType === 'all') {
        // For "all", use minimum price as reference to avoid negative values
        const costPrice = goods.costPrice || 0;
        const salePrice = goods.salePrice || 0;
        const exportPrice = goods.exportPrice || 0;
        const minPrice = Math.min(costPrice, salePrice, exportPrice);
        newAdjustmentValue = Math.max(-minPrice, adjustmentValue - 1000);
      } else {
        const currentPrice = goods[currentPriceType] || 0;
        newAdjustmentValue = Math.max(-currentPrice, adjustmentValue - 1000);
      }
    }
    
    setAdjustmentValue(newAdjustmentValue);
  };

  if (!goods) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          minHeight: 400
        }
      }}
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h5" component="div" textTransform="capitalize">
            Chỉnh sửa giá
          </Typography>
          <IconButton onClick={handleClose} size="medium">
            <CloseCircle size={24} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {/* Current Price Selection */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              {currentPriceType === 'all' 
                ? (adjustmentValue === 0 ? 'Tất cả giá hiện tại' : 'Tất cả giá mới')
                : (adjustmentValue === 0 ? 'Giá hiện tại' : 'Giá mới')
              } {currentPriceType !== 'all' && <span style={{ color: '#4caf50' }}>[{newPrice.toLocaleString()}]</span>}
            </Typography>
            
            {/* Display all three prices when "Tất cả" is selected */}
            {currentPriceType === 'all' && (
              <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="textSecondary">
                      Giá vốn:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {newPrices.costPrice.toLocaleString()} ₫
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="textSecondary">
                      Giá bán:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {newPrices.salePrice.toLocaleString()} ₫
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="textSecondary">
                      Giá xuất:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {newPrices.exportPrice.toLocaleString()} ₫
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            )}
            
            <Stack direction="row" spacing={2} alignItems="center">
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Giá hiện tại</InputLabel>
                <Select
                  value={currentPriceType}
                  label="Giá hiện tại"
                  onChange={(e) => setCurrentPriceType(e.target.value)}
                >
                  {priceTypeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <IconButton 
                color="success" 
                onClick={incrementValue}
                sx={{ 
                  bgcolor: 'success.lighter',
                  '&:hover': { bgcolor: 'success.light' }
                }}
              >
                <Add size={16} />
              </IconButton>

              <IconButton 
                color="error" 
                onClick={decrementValue}
                sx={{ 
                  bgcolor: 'error.lighter',
                  '&:hover': { bgcolor: 'error.light' }
                }}
              >
                <Minus size={16} />
              </IconButton>

              <NumericFormat
                customInput={TextField}
                size="small"
                value={adjustmentValue}
                onValueChange={(values) => setAdjustmentValue(values.floatValue || 0)}
                thousandSeparator=","
                sx={{ width: 120 }}
                InputProps={{
                  style: { textAlign: 'center' }
                }}
              />

              <ToggleButtonGroup
                value={adjustmentType}
                exclusive
                onChange={handleAdjustmentTypeChange}
                size="small"
                sx={{ ml: 1 }}
              >
                <ToggleButton 
                  value="amount" 
                  sx={{ 
                    px: 2,
                    fontWeight: 600,
                    bgcolor: adjustmentType === 'amount' ? 'primary.main' : 'grey.200',
                    color: adjustmentType === 'amount' ? 'white' : 'text.primary',
                    border: '2px solid',
                    borderColor: adjustmentType === 'amount' ? 'primary.main' : 'grey.300',
                    '&:hover': {
                      bgcolor: adjustmentType === 'amount' ? 'primary.dark' : 'grey.300',
                      borderColor: adjustmentType === 'amount' ? 'primary.dark' : 'grey.400'
                    }
                  }}
                >
                  VND
                </ToggleButton>
                <ToggleButton 
                  value="percentage"
                  sx={{ 
                    px: 2,
                    fontWeight: 600,
                    bgcolor: adjustmentType === 'percentage' ? 'success.main' : 'grey.200',
                    color: adjustmentType === 'percentage' ? 'white' : 'text.primary',
                    border: '2px solid',
                    borderColor: adjustmentType === 'percentage' ? 'success.main' : 'grey.300',
                    '&:hover': {
                      bgcolor: adjustmentType === 'percentage' ? 'success.dark' : 'grey.300',
                      borderColor: adjustmentType === 'percentage' ? 'success.dark' : 'grey.400'
                    }
                  }}
                >
                  %
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Box>

          <Divider />

          {/* Apply to All Option */}
          <FormControlLabel
            control={
              <Checkbox
                checked={applyToAll}
                onChange={(e) => setApplyToAll(e.target.checked)}
                color="primary"
              />
            }
            label={
              <Typography variant="body2">
                Áp dụng công thức cho {totalItems} sản phẩm trong bảng giá?
              </Typography>
            }
          />

          {/* Price Preview */}
          <Box 
            sx={{ 
              p: 2, 
              bgcolor: 'grey.50', 
              borderRadius: 1,
              border: 1,
              borderColor: 'grey.200'
            }}
          >
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Xem trước:
            </Typography>
            {currentPriceType === 'all' ? (
              <>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                  Thay đổi cho tất cả giá:
                </Typography>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="textSecondary">
                      Giá vốn: {(goods.costPrice || 0).toLocaleString()} ₫ → {newPrices.costPrice.toLocaleString()} ₫
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontWeight: 600,
                        color: newPrices.costPrice >= (goods.costPrice || 0) ? 'success.main' : 'error.main'
                      }}
                    >
                      {newPrices.costPrice >= (goods.costPrice || 0) ? '+' : ''}
                      {(newPrices.costPrice - (goods.costPrice || 0)).toLocaleString()} ₫
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="textSecondary">
                      Giá bán: {(goods.salePrice || 0).toLocaleString()} ₫ → {newPrices.salePrice.toLocaleString()} ₫
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontWeight: 600,
                        color: newPrices.salePrice >= (goods.salePrice || 0) ? 'success.main' : 'error.main'
                      }}
                    >
                      {newPrices.salePrice >= (goods.salePrice || 0) ? '+' : ''}
                      {(newPrices.salePrice - (goods.salePrice || 0)).toLocaleString()} ₫
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="textSecondary">
                      Giá xuất: {(goods.exportPrice || 0).toLocaleString()} ₫ → {newPrices.exportPrice.toLocaleString()} ₫
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontWeight: 600,
                        color: newPrices.exportPrice >= (goods.exportPrice || 0) ? 'success.main' : 'error.main'
                      }}
                    >
                      {newPrices.exportPrice >= (goods.exportPrice || 0) ? '+' : ''}
                      {(newPrices.exportPrice - (goods.exportPrice || 0)).toLocaleString()} ₫
                    </Typography>
                  </Stack>
                </Stack>
                <Divider sx={{ my: 1 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="textSecondary">
                    Thay đổi chung:
                  </Typography>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 600,
                      color: adjustmentValue >= 0 ? 'success.main' : 'error.main'
                    }}
                  >
                    {adjustmentValue >= 0 ? '+' : ''}
                    {adjustmentValue === 0 ? '0' : adjustmentValue.toLocaleString()} 
                    {adjustmentType === 'percentage' ? '%' : ' ₫'}
                  </Typography>
                </Stack>
              </>
            ) : (
              <>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body1" color="textSecondary">
                    {priceTypeOptions.find(opt => opt.value === currentPriceType)?.label} hiện tại:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {(goods[currentPriceType] || 0).toLocaleString()} ₫
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body1" color="textSecondary">
                    {priceTypeOptions.find(opt => opt.value === currentPriceType)?.label} mới:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    {newPrice.toLocaleString()} ₫
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body1" color="textSecondary">
                    Thay đổi:
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      fontWeight: 600,
                      color: newPrice >= (goods[currentPriceType] || 0) ? 'success.main' : 'error.main'
                    }}
                  >
                    {newPrice >= (goods[currentPriceType] || 0) ? '+' : ''}
                    {(newPrice - (goods[currentPriceType] || 0)).toLocaleString()} ₫
                  </Typography>
                </Stack>
              </>
            )}
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button 
          onClick={handleClose} 
          variant="outlined"
          startIcon={<CloseCircle size={16} />}
        >
          Bỏ qua
        </Button>
        <Button 
          onClick={handleConfirm} 
          variant="contained"
          startIcon={<Save2 size={16} />}
          sx={{ 
            minWidth: 120,
            bgcolor: 'primary.main',
            '&:hover': { bgcolor: 'primary.dark' }
          }}
        >
          Đồng ý
        </Button>
      </DialogActions>
    </Dialog>
  );
}

PriceEditDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  goods: PropTypes.object,
  onPriceUpdate: PropTypes.func,
  onBulkUpdate: PropTypes.func,
  totalItems: PropTypes.number,
  initialPriceType: PropTypes.string
};
