import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import { NumericFormat } from 'react-number-format';

// assets
import { Add, CloseCircle, Minus } from 'iconsax-reactjs';

// ==============================|| UNIT SELECTION DIALOG ||============================== //

export default function UnitSelectionDialog({ open, onClose, goods, onConfirm }) {
  const [quantities, setQuantities] = useState({});

  // Tạo danh sách tất cả các đơn vị (đơn vị cơ bản + additionalUnits)
  const allUnits = goods ? [
    {
      unitId: goods.unitId || 0,
      unitName: goods.unitName || 'Thùng',
      conversionRate: 1,
      salePrice: goods.salePrice || 0,
      isBasicUnit: true
    },
    ...(goods.additionalUnits || []).map(unit => ({
      ...unit,
      isBasicUnit: false
    }))
  ] : [];

  const handleQuantityChange = (unitId, newQuantity) => {
    setQuantities(prev => ({
      ...prev,
      [unitId]: Math.max(0, newQuantity)
    }));
  };

  const handleCardClick = (unit) => {
    const currentQty = quantities[unit.unitId] || 0;
    
    if (currentQty > 0) {
      // Nếu đã có số lượng, thêm ngay vào danh sách
      onConfirm([{ ...unit, quantity: currentQty }]);
      // Reset số lượng của đơn vị này sau khi thêm
      setQuantities(prev => {
        const newQuantities = { ...prev };
        delete newQuantities[unit.unitId];
        return newQuantities;
      });
    } else {
      // Nếu chưa có số lượng, set mặc định là 1
      handleQuantityChange(unit.unitId, 1);
    }
  };

  const handleConfirm = () => {
    // Lọc các đơn vị có số lượng > 0
    const selectedUnits = allUnits
      .filter(unit => (quantities[unit.unitId] || 0) > 0)
      .map(unit => ({
        ...unit,
        quantity: quantities[unit.unitId]
      }));

    if (selectedUnits.length > 0) {
      onConfirm(selectedUnits);
      setQuantities({});
    }
  };

  const handleClose = () => {
    setQuantities({});
    onClose();
  };

  if (!goods || allUnits.length === 0) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2
        }
      }}
    >
      <DialogTitle sx={{ 
        pb: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Box component="span" sx={{ fontWeight: 600, fontSize: '1.25rem' }}>
          {goods.name}
        </Box>
        <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
          <CloseCircle />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2 }}>
        <Grid container spacing={2}>
          {allUnits.map((unit, index) => {
            const currentQty = quantities[unit.unitId] || 0;
            const hasQuantity = currentQty > 0;

            return (
              <Grid size={{ xs: 6, sm: 3 }} key={unit.unitId}>
                <Card
                  sx={{
                    height: '100%',
                    border: 2,
                    borderColor: hasQuantity ? 'primary.main' : 'divider',
                    bgcolor: hasQuantity ? 'primary.lighter' : 'background.paper',
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                    '&:hover': {
                      borderColor: 'primary.main',
                      boxShadow: 2
                    }
                  }}
                  onClick={() => handleCardClick(unit)}
                >
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                      {/* Unit Name */}
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                        {goods.name} ({unit.isBasicUnit ? (goods.basicUnitName || unit.unitName) : unit.unitName})
                      </Typography>

                      {/* Unit Label */}
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        {unit.isBasicUnit ? `1 ${goods.basicUnitName || unit.unitName}` : `${unit.conversionRate} ${unit.unitName}/${goods.basicUnitName || goods.unitName}`}
                      </Typography>

                      {/* Price */}
                      <Typography variant="body1" color="primary" sx={{ fontWeight: 700, mb: 1.5 }}>
                        <NumericFormat
                          value={unit.salePrice}
                          displayType="text"
                          thousandSeparator=","
                        />
                      </Typography>

                      {/* Quantity Controls */}
                      <Stack 
                        direction="row" 
                        alignItems="center" 
                        justifyContent="center" 
                        spacing={1}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuantityChange(unit.unitId, currentQty - 1);
                          }}
                          disabled={currentQty === 0}
                          sx={{
                            border: 1,
                            borderColor: 'divider',
                            '&:disabled': { opacity: 0.3 }
                          }}
                        >
                          <Minus size={16} />
                        </IconButton>
                        
                        <TextField
                          value={currentQty}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleQuantityChange(unit.unitId, parseInt(e.target.value) || 0);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          type="number"
                          size="small"
                          inputProps={{ 
                            min: 0,
                            style: { textAlign: 'center', fontSize: '0.875rem', fontWeight: 600 }
                          }}
                          sx={{ 
                            width: 60,
                            '& .MuiOutlinedInput-root': {
                              '& input': {
                                padding: '6px 8px'
                              }
                            }
                          }}
                        />
                        
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuantityChange(unit.unitId, currentQty + 1);
                          }}
                          sx={{
                            border: 1,
                            borderColor: 'divider'
                          }}
                        >
                          <Add size={16} />
                        </IconButton>
                      </Stack>
                    </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button 
          onClick={handleClose} 
          variant="outlined"
          fullWidth
          sx={{ flex: 1 }}
        >
          Bỏ qua
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          fullWidth
          disabled={Object.values(quantities).every(q => q === 0)}
          sx={{ flex: 1 }}
        >
          Xong
        </Button>
      </DialogActions>
    </Dialog>
  );
}

UnitSelectionDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  goods: PropTypes.object,
  onConfirm: PropTypes.func.isRequired
};
