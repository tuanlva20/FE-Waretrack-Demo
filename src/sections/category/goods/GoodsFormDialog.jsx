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
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';

// project-imports
import { createGoods, getAllUnits, getBrandsList, getCategoriesList, updateGoods, uploadGoodsImage } from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/api/goods';
import { openSnackbar } from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/api/snackbar';
import FractionInput from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/components/FractionInput';
import ProductImageUpload from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/components/ProductImageUpload';
import BrandFormDialog from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/sections/category/goods/BrandFormDialog';
import CategoryFormDialog from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/sections/category/goods/CategoryFormDialog';
import { defaultGoodsFormValues, goodsFormSchema } from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/sections/category/goods/GoodsFormSchema';
import GoodsImportDialog from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/sections/category/goods/GoodsImportDialog';
import UnitFormDialog from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/sections/category/goods/UnitFormDialog';
import UnitsAccordion from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/sections/category/goods/UnitsAccordion';
import { getFriendlyErrorMessage, parseApiError } from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/utils/errorHandler';
import { getGoodsImageUrl } from '/Users/tuanlva/Folder/workSpace/storedManager/htwaretrack/FE-waretrack/src/utils/getGoodsImageUrl';

// assets
import { Add, CloseCircle, DocumentUpload, InfoCircle, Save2 } from 'iconsax-reactjs';

// ==============================|| GOODS - FORM DIALOG ||============================== //

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`goods-tabpanel-${index}`}
      aria-labelledby={`goods-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired
};

export default function GoodsFormDialog({ open, onClose, editData = null, categories = [], brands = [], units = [] }) {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [localCategories, setLocalCategories] = useState([]);
  const [localBrands, setLocalBrands] = useState([]);
  const [localUnits, setLocalUnits] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [showBrandDialog, setShowBrandDialog] = useState(false);
  const [showUnitDialog, setShowUnitDialog] = useState(false);
  const [productImages, setProductImages] = useState([]);
  const [additionalUnits, setAdditionalUnits] = useState([]);

  const isEdit = Boolean(editData);
  const dialogTitle = isEdit ? 'Sửa hàng hóa' : 'Thêm hàng hóa mới';

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    trigger,
    formState: { errors, isValid, isDirty, isSubmitted, touchedFields, dirtyFields }
  } = useForm({
    resolver: yupResolver(goodsFormSchema),
    defaultValues: defaultGoodsFormValues,
    mode: 'onChange' // Validate on change to enable save button immediately
  });


  // Use categories, brands, and units from props, fallback to API if not provided
  useEffect(() => {
    if (categories.length > 0 && brands.length > 0 && units.length > 0) {
      // Use data from props (already loaded in parent)
      setLocalCategories(categories);
      setLocalBrands(brands);
      setLocalUnits(units);
    } else if (open) {
      // Fallback: load data if not provided from parent
      const loadData = async () => {
        try {
          const [categoriesData, brandsData, unitsData] = await Promise.all([
            getCategoriesList(),
            getBrandsList(),
            getAllUnits()
          ]);
          setLocalCategories(categoriesData);
          setLocalBrands(brandsData);
          setLocalUnits(unitsData);
        } catch (error) {
          console.error('Error loading categories/brands/units:', error);
        }
      };
      loadData();
    }
  }, [open, categories, brands, units]);

  // Reset form when dialog opens/closes or edit data changes
  useEffect(() => {
    if (open) {
      if (isEdit && editData) {
        
        // Populate form with edit data
        Object.keys(editData).forEach(key => {
          if (key in defaultGoodsFormValues) {
            let value = editData[key];
            
            // Special handling for stock field - use stockFraction if available, otherwise convert stock number
            if (key === 'stock' && value !== null && value !== undefined) {
              // Check if stockFraction exists and use it instead
              if (editData.stockFraction && editData.stockFraction !== "0/0") {
                // Parse stockFraction string (e.g., "1/3")
                const fractionMatch = editData.stockFraction.match(/^(\d+)\/(\d+)$/);
                if (fractionMatch) {
                  const num = parseInt(fractionMatch[1]);
                  const den = parseInt(fractionMatch[2]);
                  if (den !== 0) {
                    value = {
                      numerator: num,
                      denominator: den,
                      decimal: num / den
                    };
                  }
                } else {
                  // If stockFraction is not a valid fraction, fall back to stock number
                  value = {
                    numerator: value,
                    denominator: 1,
                    decimal: value
                  };
                }
              } else if (typeof value === 'number') {
                // Convert stock number to fraction object
                value = {
                  numerator: value,
                  denominator: 1,
                  decimal: value
                };
              } else if (typeof value === 'object' && value.numerator !== undefined && value.denominator !== undefined) {
                // Already a fraction object, use as is
                value = value;
              }
            }
            
            setValue(key, value, { shouldValidate: false, shouldDirty: false });
          }
        });
        
        // Trigger validation after setting all values to enable save button
        setTimeout(async () => {
          await trigger();
        }, 100);
        
        // Load existing images if available
        let imagesToProcess = [];
        
        // Check multiple possible image fields
        const possibleImageFields = ['images', 'imageUrls', 'imageUrl', 'productImages'];
        let imageData = null;
        
        for (const field of possibleImageFields) {
          if (editData[field]) {
            imageData = editData[field];
            break;
          }
        }
        
        if (imageData) {
          if (Array.isArray(imageData)) {
            // Images is already an array
            imagesToProcess = imageData;
          } else if (typeof imageData === 'string') {
            // Images is a string, try to parse as JSON or split by comma
            try {
              const parsed = JSON.parse(imageData);
              if (Array.isArray(parsed)) {
                imagesToProcess = parsed;
              } else {
                imagesToProcess = [imageData];
              }
            } catch {
              // If JSON parse fails, treat as comma-separated string
              imagesToProcess = imageData.split(',').map(img => img.trim()).filter(img => img);
            }
          }
        }
        
        if (imagesToProcess.length > 0) {
          const existingImages = imagesToProcess.map((imagePath, index) => {
            // Check if imagePath is already a full URL
            let fullImageUrl;
            if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
              fullImageUrl = imagePath;
            } else {
              fullImageUrl = getGoodsImageUrl(imagePath);
            }
            
            return {
              imageUrl: fullImageUrl,
              preview: fullImageUrl, // Use full URL as preview
              name: `existing-image-${index + 1}`,
              file: null // No new file
            };
          });
          setProductImages(existingImages);
        } else {
          setProductImages([]);
        }
        
        // Load additional units if available
        if (editData.additionalUnits && Array.isArray(editData.additionalUnits)) {
          setAdditionalUnits(editData.additionalUnits);
        } else {
          setAdditionalUnits([]);
        }
      } else {
        // Reset to default values for new goods
        reset(defaultGoodsFormValues);
        setProductImages([]);
        setAdditionalUnits([]);
      }
      setTabValue(0);
    }
  }, [open, isEdit, editData, reset, setValue]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      productImages.forEach(img => {
        if (img && img.preview && img.file) {
          // Only revoke URLs that were created for new files
          URL.revokeObjectURL(img.preview);
        }
      });
    };
  }, [productImages]);

  // Debug validation state (can be removed after testing)
  useEffect(() => {
    // Uncomment for debugging
    // console.log('Form validation state:', { isValid, errors, errorsCount: Object.keys(errors).length, tabValue, isSubmitting });
  }, [errors, isValid, watch, tabValue, isSubmitting, isDirty, isSubmitted, touchedFields, dirtyFields]);

  const handleClose = () => {
    reset(defaultGoodsFormValues);
    setTabValue(0);
    setIsSubmitting(false);
    
    // Cleanup object URLs to prevent memory leaks (only for new files, not existing URLs)
    productImages.forEach(img => {
      if (img && img.preview && img.file) {
        // Only revoke URLs that were created for new files
        URL.revokeObjectURL(img.preview);
      }
    });
    setProductImages([]);
    setAdditionalUnits([]);
    
    setShowCategoryDialog(false);
    setShowBrandDialog(false);
    setShowUnitDialog(false);
    onClose();
  };

  const handleImageUpload = (index, file = null) => {
    if (file) {
      // File is provided directly (from camera or file selection)
      const newImages = [...productImages];
      newImages[index] = {
        file,
        preview: URL.createObjectURL(file),
        name: file.name,
        imageUrl: null // Will be set after upload
      };
      setProductImages(newImages);
    } else {
      // Fallback to old method for backward compatibility
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          const newImages = [...productImages];
          newImages[index] = {
            file,
            preview: URL.createObjectURL(file),
            name: file.name,
            imageUrl: null
          };
          setProductImages(newImages);
        }
      };
      input.click();
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      try {
        const testResponse = await getCategoriesList();
      } catch (apiError) {
        throw new Error('Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng hoặc đăng nhập lại.');
      }
      // Tự sinh mã hàng nếu không có
      const formData = { ...data };
      if (!formData.code || formData.code.trim() === '') {
        // Tạo mã hàng tự động dựa trên timestamp và random
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.random().toString(36).substring(2, 5).toUpperCase();
        formData.code = `SP${timestamp}${random}`;
      }
      
      // Step 1: Upload new images first if there are any new images to upload
      const imagesToUpload = productImages.filter(img => img && img.file && !img.imageUrl);
      let finalImages = [...productImages]; // Create a copy to work with
      
      if (imagesToUpload.length > 0) {
        try {
          // Upload all new images
          for (const imageData of imagesToUpload) {
            const uploadResult = await uploadGoodsImage(imageData.file);
            
            // Find and update the corresponding image in finalImages
            const imageIndex = finalImages.findIndex(img => 
              img && img.file && img.file === imageData.file && !img.imageUrl
            );
            
            if (imageIndex !== -1) {
              finalImages[imageIndex] = {
                ...finalImages[imageIndex],
                imageUrl: uploadResult.imageUrl
              };
            }
          }
          
          // Update state with the final images
          setProductImages(finalImages);
          
        } catch (uploadError) {
          const parsedUploadError = parseApiError(uploadError);
          const friendlyUploadMessage = getFriendlyErrorMessage(parsedUploadError);
          
          openSnackbar({
            open: true,
            message: `Lỗi khi upload ảnh: ${friendlyUploadMessage}`,
            variant: 'alert',
            alert: { color: 'error' }
          });
          
          console.error('Error uploading images:', parsedUploadError);
          return; // Stop execution if upload fails
        }
      }
      
      // Step 2: Prepare form data with all image URLs (both existing and new)
      formData.images = finalImages
        .filter(img => img && img.imageUrl)
        .map(img => {
          // If it's a new uploaded image, use the full URL
          // If it's an existing image, extract the relative path
          if (img.file) {
            // New uploaded image - use full URL
            return img.imageUrl;
          } else {
            // Existing image - extract relative path from full URL
            const baseURL = import.meta.env.VITE_APP_API_URL || 'http://localhost:3010/';
            // Handle both full URLs and relative paths
            if (img.imageUrl.startsWith('http://') || img.imageUrl.startsWith('https://')) {
              return img.imageUrl.replace(baseURL, '');
            } else {
              return img.imageUrl;
            }
          }
        });
      
      // Step 3: Add additional units to form data
      formData.additionalUnits = additionalUnits;
      
      // Step 4: Handle stock and stockFraction
      if (formData.stock && typeof formData.stock === 'object') {
        // If stock is fraction object, extract both values
        formData.stockFraction = `${formData.stock.numerator}/${formData.stock.denominator}`;
        formData.stock = formData.stock.decimal.toFixed(3); // Round to 3 decimal places
      } else if (typeof formData.stock === 'number') {
        formData.stockFraction = `${formData.stock.toFixed(3)}/1`;
      }
    
      if (isEdit) {
        await updateGoods(editData.id, formData);
      } else {
        await createGoods(formData);
      }

      // Show success message
      openSnackbar({
        open: true,
        message: `${isEdit ? 'Cập nhật' : 'Thêm'} hàng hóa thành công`,
        variant: 'alert',
        alert: { color: 'success' }
      });

      // Close dialog and refresh parent data
      handleClose();
      if (onClose) onClose(true);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi ${isEdit ? 'cập nhật' : 'thêm'} hàng hóa: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error saving goods:', parsedError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImportClose = (shouldRefresh) => {
    setShowImportDialog(false);
    if (shouldRefresh) {
      handleClose();
      if (onClose) onClose(true);
    }
  };

  const handleCategorySuccess = (newCategory) => {
    setLocalCategories(prev => [...prev, newCategory]);
    setShowCategoryDialog(false);
  };

  const handleBrandSuccess = (newBrand) => {
    setLocalBrands(prev => [...prev, newBrand]);
    setShowBrandDialog(false);
  };

  const handleUnitSuccess = (newUnit) => {
    setLocalUnits(prev => [...prev, newUnit]);
    setShowUnitDialog(false);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        aria-labelledby="goods-form-dialog-title"
      >
        <DialogTitle id="goods-form-dialog-title">
          <Grid container spacing={2} justifyContent="space-between" alignItems="center">
            <Grid>
              <Typography variant="h5">{dialogTitle}</Typography>
            </Grid>
            <Grid>
              <IconButton color="secondary" onClick={handleClose}>
                <CloseCircle />
              </IconButton>
            </Grid>
          </Grid>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="goods form tabs">
              <Tab label="Thông tin cơ bản" />
              <Tab label="Import dữ liệu" />
            </Tabs>
          </Box>

          <form onSubmit={handleSubmit(onSubmit)}>
            <TabPanel value={tabValue} index={0}>
              <Box sx={{ p: 2 }}>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, md: 6, lg: 6 }}>
                    <Stack spacing={3}>
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Mã hàng
                        </Typography>
                        <Controller
                          name="code"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              placeholder="Mã hàng tự động"
                              error={!!errors.code}
                              helperText={errors.code?.message}
                              value={field.value || ''}
                              onChange={(e) => {
                                const value = e.target.value.toUpperCase();
                                field.onChange(value || null);
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Tên hàng */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Tên hàng <span style={{ color: 'red' }}>*</span>
                        </Typography>
                        <Controller
                          name="name"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              error={!!errors.name}
                              helperText={errors.name?.message}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }}
                              value={field.value || ''}
                              placeholder='Nhập tên hàng'
                              onChange={(e) => {
                                field.onChange(e.target.value);
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Nhóm hàng */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Nhóm hàng <span style={{ color: 'red' }}>*</span>
                        </Typography>
                        <Controller
                          name="categoryId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={localCategories}
                              getOptionLabel={(option) => option.name || ''}
                              value={localCategories.find(c => c.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  size="small"
                                  placeholder="Chọn nhóm hàng"
                                  error={!!errors.categoryId}
                                  helperText={errors.categoryId?.message}
                                  InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                      <>
                                        <Tooltip title="Thêm nhóm hàng" placement="top" arrow>
                                          <IconButton 
                                            size="small"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setShowCategoryDialog(true);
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
                          )}
                        />
                      </Box>

                      {/* Thương hiệu */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Thương hiệu
                        </Typography>
                        <Controller
                          name="brandId"
                          control={control}
                          render={({ field }) => (
                            <Autocomplete
                              size="small"
                              options={localBrands}
                              getOptionLabel={(option) => option.name || ''}
                              value={localBrands.find(b => b.id === field.value) || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue ? newValue.id : null);
                              }}
                              isOptionEqualToValue={(option, value) => option.id === value?.id}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  size="small"
                                  placeholder="Chọn thương hiệu"
                                  error={!!errors.brandId}
                                  helperText={errors.brandId?.message}
                                  InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                      <>
                                        <Tooltip title="Thêm thương hiệu" placement="top" arrow>
                                          <IconButton 
                                            size="small"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setShowBrandDialog(true);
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
                          )}
                        />
                      </Box>

                    </Stack>
                  </Grid>

                  {/* Right Column */}
                  <Grid size={{ xs: 12, md: 6, lg: 6 }}>
                    <Stack spacing={3}>
                      {/* Giá vốn */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Giá vốn <span style={{ color: 'red' }}>*</span>
                        </Typography>
                        <Controller
                          name="costPrice"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              placeholder="0"
                              error={!!errors.costPrice}
                              helperText={errors.costPrice?.message}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }}
                              value={field.value !== null && field.value !== undefined ? field.value.toLocaleString('vi-VN') : ''}
                              onChange={(e) => {
                                const value = e.target.value.replace(/[^\d]/g, '');
                                if (value === '') {
                                  field.onChange(null);
                                } else {
                                  const numericValue = parseInt(value);
                                  field.onChange(isNaN(numericValue) ? null : numericValue);
                                }
                              }}
                              onFocus={(e) => {
                                if (field.value === 0 || field.value === null) {
                                  // Không thay đổi giá trị, chỉ select text
                                  setTimeout(() => e.target.select(), 0);
                                }
                              }}
                              onBlur={(e) => {
                                if (e.target.value === '') {
                                  field.onChange(null);
                                }
                              }}
                              slotProps={{ 
                                input: { 
                                  startAdornment: (
                                    <InputAdornment position="start">VNĐ</InputAdornment>
                                  )
                                } 
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Giá bán */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Giá bán
                        </Typography>
                        <Controller
                          name="salePrice"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              placeholder="0"
                              error={!!errors.salePrice}
                              helperText={errors.salePrice?.message}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }}
                              value={field.value !== null && field.value !== undefined ? field.value.toLocaleString('vi-VN') : ''}
                              onChange={(e) => {
                                const value = e.target.value.replace(/[^\d]/g, '');
                                if (value === '' || value === '0') {
                                  field.onChange(0);
                                } else {
                                  const numericValue = parseInt(value);
                                  field.onChange(isNaN(numericValue) ? 0 : numericValue);
                                }
                              }}
                              onFocus={(e) => {
                                if (field.value === 0) {
                                  // Không thay đổi giá trị, chỉ select text
                                  setTimeout(() => e.target.select(), 0);
                                }
                              }}
                              onBlur={(e) => {
                                if (e.target.value === '' || e.target.value === '0') {
                                  field.onChange(0);
                                }
                              }}
                              slotProps={{ 
                                input: { 
                                  startAdornment: (
                                    <InputAdornment position="start">VNĐ</InputAdornment>
                                  )
                                } 
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Tồn kho */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Tồn kho
                        </Typography>
                        <Controller
                          name="stock"
                          control={control}
                          render={({ field }) => (
                            <FractionInput
                              value={field.value}
                              onChange={(fractionData) => {
                                if (fractionData) {
                                  // Send both fraction and decimal data to backend
                                  field.onChange({
                                    numerator: fractionData.numerator,
                                    denominator: fractionData.denominator,
                                    decimal: fractionData.decimal
                                  });
                                } else {
                                  field.onChange(null);
                                }
                              }}
                              placeholder="Nhập tồn kho (VD: 1/3, 10)"
                              error={!!errors.stock}
                              helperText={errors.stock?.message}
                            />
                          )}
                        />
                      </Box>

                      {/* Trọng lượng */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Trọng lượng
                        </Typography>
                        <Controller
                          name="weight"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              type="number"
                              placeholder="Nhập trọng lượng"
                              inputProps={{ min: 0 }}
                              error={!!errors.weight}
                              helperText={errors.weight?.message}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }}
                              value={field.value || ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value === '' || value === '0') {
                                  field.onChange(null);
                                } else {
                                  const numValue = parseFloat(value);
                                  field.onChange(isNaN(numValue) ? null : numValue);
                                }
                              }}
                              onFocus={(e) => {
                                if (field.value === 0 || field.value === null) {
                                  // Không thay đổi giá trị, chỉ select text
                                  setTimeout(() => e.target.select(), 0);
                                }
                              }}
                              onBlur={(e) => {
                                if (e.target.value === '' || e.target.value === '0') {
                                  field.onChange(null);
                                }
                              }}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <Select
                                      value="g"
                                      size="small"
                                      sx={{ minWidth: 60 }}
                                    >
                                      <MenuItem value="g">g</MenuItem>
                                      <MenuItem value="kg">kg</MenuItem>
                                    </Select>
                                  </InputAdornment>
                                )
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Trạng thái hoạt động */}
                      <Box>
                        <FormControlLabel
                          control={
                            <Controller
                              name="isActive"
                              control={control}
                              render={({ field }) => (
                                <Switch
                                  checked={field.value}
                                  onChange={field.onChange}
                                  color="success"
                                />
                              )}
                            />
                          }
                          label={
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <Typography variant="body2" fontWeight={500}>
                                Trạng thái hoạt động
                              </Typography>
                              <Tooltip title="Bật tắt trạng thái hàng hóa" placement="right" arrow>
                                <InfoCircle size={16} color={theme.palette.text.secondary} />
                              </Tooltip>
                            </Stack>
                          }
                        />
                        <Typography variant="caption" color="textSecondary" sx={{ ml: 4, mt: 0.5, display: 'block' }}>
                          {watch('isActive') ? 'Hàng hóa đang hoạt động' : 'Hàng hóa đã ngưng hoạt động'}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>

                  {/* Full Width Fields */}
                  <Grid size={12}>
                    <Stack spacing={3}>
                      {/* Mô tả chi tiết */}
                      <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                          Mô tả chi tiết
                        </Typography>
                        <Controller
                          name="description"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              size="small"
                              multiline
                              rows={3}
                              placeholder="Nhập mô tả chi tiết về sản phẩm..."
                              error={!!errors.description}
                              helperText={errors.description?.message}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  minHeight: '80px'
                                }
                              }}
                            />
                          )}
                        />
                      </Box>

                      {/* Units Accordion */}
                      <Controller
                        name="basicUnitId"
                        control={control}
                        render={({ field }) => (
                          <UnitsAccordion
                            basicUnitId={field.value}
                            onBasicUnitChange={field.onChange}
                            additionalUnits={additionalUnits}
                            onAdditionalUnitsChange={setAdditionalUnits}
                            units={localUnits}
                            errors={errors}
                            theme={theme}
                            onShowUnitDialog={() => setShowUnitDialog(true)}
                            salePrice={watch('salePrice') ? parseInt(watch('salePrice').toString().replace(/[^\d]/g, '')) : 0}
                          />
                        )}
                      />
                    </Stack>
                  </Grid>
                </Grid>

                {/* Image Upload Section */}
                <ProductImageUpload
                  productImages={productImages}
                  onImageUpload={handleImageUpload}
                  onImageRemove={(index) => {
                    const newImages = [...productImages];
                    if (newImages[index] && newImages[index].preview && newImages[index].file) {
                      URL.revokeObjectURL(newImages[index].preview);
                    }
                    newImages[index] = null;
                    setProductImages(newImages);
                  }}
                  maxImages={5}
                />
              </Box>
            </TabPanel>

            {/* Tab 2: Import */}
            <TabPanel value={tabValue} index={1}>
              <Box textAlign="center" py={4}>
                <DocumentUpload size={64} style={{ color: theme.palette.primary.main }} />
                <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                  Import hàng hóa từ Excel
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                  Tải lên file Excel để import nhiều hàng hóa cùng lúc
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<DocumentUpload />}
                  onClick={() => setShowImportDialog(true)}
                >
                  Mở công cụ Import
                </Button>
              </Box>
            </TabPanel>
          </form>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<Save2 />}
            onClick={() => {
              if (Object.keys(errors).length > 0) {
                openSnackbar({
                  open: true,
                  message: 'Vui lòng kiểm tra và sửa các lỗi trong form',
                  variant: 'alert',
                  alert: { color: 'error' }
                });
                return;
              }
              
              handleSubmit(onSubmit)();
            }}
            disabled={isSubmitting || tabValue === 1 || !isValid}
          >
            Lưu
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<CloseCircle />}
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Bỏ qua
          </Button>
        </DialogActions>
      </Dialog>

      {/* Import Dialog */}
      <GoodsImportDialog
        open={showImportDialog}
        onClose={handleImportClose}
      />

      {/* Category Dialog */}
      <CategoryFormDialog
        open={showCategoryDialog}
        onClose={() => setShowCategoryDialog(false)}
        onSuccess={handleCategorySuccess}
      />

      {/* Brand Dialog */}
      <BrandFormDialog
        open={showBrandDialog}
        onClose={() => setShowBrandDialog(false)}
        onSuccess={handleBrandSuccess}
      />

      {/* Unit Dialog */}
      <UnitFormDialog
        open={showUnitDialog}
        onClose={() => setShowUnitDialog(false)}
        onSuccess={handleUnitSuccess}
      />
    </>
  );
}

GoodsFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  editData: PropTypes.object,
  categories: PropTypes.array,
  brands: PropTypes.array,
  units: PropTypes.array
};
