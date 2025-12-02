import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// icons
import { Add, CloseCircle, InfoCircle, Trash } from 'iconsax-reactjs';

// project-imports
import { openSnackbar } from 'api/snackbar';

// ==============================|| UNITS ACCORDION ||============================== //

export default function UnitsAccordion({
  basicUnitId,
  onBasicUnitChange,
  additionalUnits = [],
  onAdditionalUnitsChange,
  units = [],
  errors = {},
  theme,
  onShowUnitDialog,
  salePrice = 0
}) {
  const [expanded, setExpanded] = useState(true);
  const [conversionRate, setConversionRate] = useState('');
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [isDefaultUnit, setIsDefaultUnit] = useState(false);
  const [convertedSalePrice, setConvertedSalePrice] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [previousBasicUnitId, setPreviousBasicUnitId] = useState(basicUnitId);
  const [previousSalePrice, setPreviousSalePrice] = useState(salePrice);

  // Note: Removed auto-update of existing units when salePrice changes
  // Only update preview for new unit being added, not existing units in table
  useEffect(() => {
    setPreviousSalePrice(salePrice);
  }, [salePrice]);

  // Update converted sale price when salePrice or conversionRate changes
  useEffect(() => {
    if (conversionRate && !isNaN(conversionRate) && Number(conversionRate) > 0 && salePrice > 0) {
      const calculated = Math.round(salePrice / Number(conversionRate));
      setConvertedSalePrice(calculated.toLocaleString('vi-VN'));
    } else {
      setConvertedSalePrice('');
    }
  }, [salePrice, conversionRate]);

  // Monitor basicUnitId changes and clear additional units if changed
  useEffect(() => {
    if (previousBasicUnitId !== null && previousBasicUnitId !== undefined && basicUnitId !== previousBasicUnitId) {
      // Basic unit changed - show warning and clear additional units
      if (additionalUnits.length > 0) {
        openSnackbar({
          open: true,
          message: 'Đơn vị cơ bản đã thay đổi. Các đơn vị quy đổi đã được xóa.',
          variant: 'alert',
          alert: { color: 'warning' }
        });
        onAdditionalUnitsChange([]);
      }
      // Clear the selected unit in the form to avoid duplicate
      setSelectedUnit(null);
      setConversionRate('');
      setConvertedSalePrice('');
    }
    setPreviousBasicUnitId(basicUnitId);
  }, [basicUnitId]);

  const handleAddUnit = () => {
    // Validate: must select basic unit first
    if (!basicUnitId) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn "Đơn vị cơ bản" trước khi thêm đơn vị khác',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    // Validate: must select a unit
    if (!selectedUnit) {
      openSnackbar({
        open: true,
        message: 'Vui lòng chọn đơn vị tính',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    // Validate: must enter conversion rate
    if (!conversionRate || isNaN(conversionRate) || Number(conversionRate) <= 0) {
      openSnackbar({
        open: true,
        message: 'Vui lòng nhập giá trị quy đổi hợp lệ (> 0)',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    // Check if unit already exists
    const unitExists = additionalUnits.some(u => u.unitId === selectedUnit.id);
    if (unitExists) {
      openSnackbar({
        open: true,
        message: 'Đơn vị này đã được thêm',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    // Add new unit
    const newUnit = {
      unitId: selectedUnit.id,
      unitName: selectedUnit.name,
      conversionRate: Number(conversionRate),
      salePrice: Math.round(salePrice / Number(conversionRate)), // Calculate from base salePrice
      isDefault: isDefaultUnit
    };

    onAdditionalUnitsChange([...additionalUnits, newUnit]);

    // Reset form
    setSelectedUnit(null);
    setConversionRate('');
    setConvertedSalePrice('');
    setIsDefaultUnit(false);
    setShowAddForm(false);

    openSnackbar({
      open: true,
      message: 'Thêm đơn vị thành công',
      variant: 'alert',
      alert: { color: 'success' }
    });
  };

  const handleRemoveUnit = (index) => {
    const newUnits = additionalUnits.filter((_, i) => i !== index);
    onAdditionalUnitsChange(newUnits);
  };

  const basicUnit = units.find(u => u.id === basicUnitId);

  return (
    <Accordion expanded={expanded} onChange={() => setExpanded(!expanded)}>
      <AccordionSummary aria-controls="units-accordion-content" id="units-accordion-header">
        <Typography variant="body1">Đơn vị tính</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={2}>
          {/* Basic Unit Selection */}
          <Box sx={{ bgcolor: '#fff', borderRadius: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
              <Typography variant="body2" fontWeight={500}>
                Đơn vị cơ bản <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Tooltip title="Đơn vị của hàng hóa như: Hộp, lóc, thùng,..." placement="right" arrow>
                <InfoCircle size={16} color={theme?.palette?.text?.secondary} />
              </Tooltip>
            </Stack>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <Autocomplete
                  size="small"
                  options={units}
                  getOptionLabel={(option) => option.name || ''}
                  value={basicUnit || null}
                  onChange={(event, newValue) => {
                    onBasicUnitChange(newValue ? newValue.id : null);
                  }}
                  isOptionEqualToValue={(option, value) => option.id === value?.id}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      height: '40px'
                    },
                    minWidth: '220px'
                  }}
                  fullWidth
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      placeholder="Chọn đơn vị cơ bản"
                      error={!!errors.basicUnitId}
                      helperText={errors.basicUnitId?.message}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            <Tooltip title="Thêm đơn vị tính" placement="top" arrow>
                              <IconButton 
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onShowUnitDialog) {
                                    onShowUnitDialog();
                                  }
                                }}
                                sx={{ mr: 0.5 }}
                              >
                                <Add size={16} />
                              </IconButton>
                            </Tooltip>
                            {params.InputProps.endAdornment}
                          </>
                        )
                      }}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Box>

          {/* Additional Units Section */}
          {basicUnitId && (
            <Box>
              <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                Tên đơn vị
              </Typography>

              {/* Button to show form */}
              {!showAddForm && (
                <Button
                  variant="outlined"
                  startIcon={<Add size={16} />}
                  onClick={() => setShowAddForm(true)}
                  fullWidth
                  sx={{ textTransform: 'none', mb: 2 }}
                >
                  Thêm đơn vị quy đổi
                </Button>
              )}

              {/* Add Unit Form - only show when showAddForm is true */}
              {showAddForm && (
                <Box sx={{mb:2, bgcolor: '#fff', borderRadius: 1 }}>
                  <Grid container spacing={1} alignItems="flex-end">
                    <Grid xs={12} sm={4}>
                      <Autocomplete
                        size="small"
                        options={units.filter(u => u.id !== basicUnitId)}
                        getOptionLabel={(option) => option.name || ''}
                        value={selectedUnit}
                        onChange={(event, newValue) => {
                          setSelectedUnit(newValue);
                        }}
                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            height: '40px'
                          },
                          minWidth: '180px'
                        }}
                        fullWidth
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            placeholder="Chọn đơn vị quy đổi"
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <TextField
                        size="small"
                        type="number"
                        placeholder="Giá trị quy đổi"
                        value={conversionRate}
                        onChange={(e) => {
                          const rate = e.target.value;
                          setConversionRate(rate);
                          // Auto-calculate converted sale price
                          if (rate && !isNaN(rate) && Number(rate) > 0 && salePrice > 0) {
                            const calculated = Math.round(salePrice / Number(rate));
                            setConvertedSalePrice(calculated.toLocaleString('vi-VN'));
                          } else {
                            setConvertedSalePrice('');
                          }
                        }}
                        inputProps={{ min: 0, step: 1 }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            height: '40px'
                          },
                          maxWidth: '120px'
                        }}
                        variant="outlined"
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <TextField
                        size="small"
                        placeholder="Giá bán"
                        value={convertedSalePrice}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^\d]/g, '');
                          if (value === '') {
                            setConvertedSalePrice('');
                          } else {
                            const numValue = parseInt(value);
                            setConvertedSalePrice(numValue.toLocaleString('vi-VN'));
                          }
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            height: '40px',
                            boxSizing: 'border-box'
                          },
                          maxWidth: '150px'
                        }}
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">VNĐ</InputAdornment>
                            )
                          }
                        }}
                        variant="outlined"
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Add size={16} />}
                        onClick={handleAddUnit}
                        fullWidth
                        sx={{ textTransform: 'none', height: '40px' }}
                      >
                        Thêm
                      </Button>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<CloseCircle size={16} />}
                        onClick={() => {
                          setShowAddForm(false);
                          setSelectedUnit(null);
                          setConversionRate('');
                          setConvertedSalePrice('');
                        }}
                        fullWidth
                        sx={{ textTransform: 'none', height: '40px' }}
                      >
                        Hủy
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {/* Units Table */}
              {additionalUnits.length > 0 && (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'action.hover' }}>
                        <TableCell align="left" sx={{ fontWeight: 600 }}>Tên đơn vị</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Giá trị quy đổi</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Giá bán</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Hành động</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {additionalUnits.map((unit, index) => (
                        <TableRow key={index} hover>
                          <TableCell align="left">{unit.unitName}</TableCell>
                          <TableCell align="center">{unit.conversionRate}</TableCell>
                          <TableCell align="center">{unit.salePrice ? unit.salePrice.toLocaleString('vi-VN') : 0}</TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              onClick={() => handleRemoveUnit(index)}
                              color="error"
                            >
                              <Trash size={16} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

UnitsAccordion.propTypes = {
  basicUnitId: PropTypes.number,
  onBasicUnitChange: PropTypes.func.isRequired,
  additionalUnits: PropTypes.array,
  onAdditionalUnitsChange: PropTypes.func.isRequired,
  units: PropTypes.array,
  errors: PropTypes.object,
  theme: PropTypes.object,
  onShowUnitDialog: PropTypes.func,
  salePrice: PropTypes.number
};
