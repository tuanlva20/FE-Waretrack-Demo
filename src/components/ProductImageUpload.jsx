import { Box, Grid, ListItemIcon, ListItemText, Menu, MenuItem, Paper, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Camera, CloseCircle, DocumentUpload } from 'iconsax-reactjs';
import React, { useRef, useState } from 'react';

const ProductImageUpload = ({ 
  productImages, 
  onImageUpload, 
  onImageRemove, 
  maxImages = 5 
}) => {
  const theme = useTheme();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const open = Boolean(anchorEl);
  
  // Check if device supports camera (mobile/tablet)
  const isMobileOrTablet = useMediaQuery(theme.breakpoints.down('md'));

  const handleMenuClick = (event, index) => {
    if (isMobileOrTablet) {
      // Show menu for mobile/tablet
      setAnchorEl(event.currentTarget);
      setCurrentIndex(index);
    } else {
      // Direct file upload for desktop
      setCurrentIndex(index);
      handleFileUpload();
    }
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
    handleMenuClose();
  };

  const handleCameraCapture = () => {
    cameraInputRef.current?.click();
    handleMenuClose();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      onImageUpload(currentIndex, file);
    }
    // Reset input
    event.target.value = '';
  };

  const ImageUploadBox = ({ index, isMobile = false }) => (
    <Paper
      variant="outlined"
      onClick={(e) => handleMenuClick(e, index)}
      sx={{
        aspectRatio: '1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px dashed',
        borderColor: 'divider',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 2,
        minHeight: isMobile ? 120 : 'auto',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: 'primary.lighter',
          transform: 'scale(1.02)',
          transition: 'all 0.2s ease-in-out'
        }
      }}
    >
      {productImages[index] ? (
        <>
          <Box
            component="img"
            src={productImages[index].preview}
            alt={productImages[index].name}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: isMobile ? 8 : 6,
              right: isMobile ? 8 : 6,
              bgcolor: 'rgba(0,0,0,0.6)',
              borderRadius: '50%',
              width: isMobile ? 28 : 26,
              height: isMobile ? 28 : 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              '&:hover': {
                bgcolor: 'rgba(0,0,0,0.8)',
                transform: 'scale(1.1)'
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              onImageRemove(index);
            }}
          >
            <CloseCircle size={isMobile ? 18 : 16} color="white" />
          </Box>
        </>
      ) : (
        <Box sx={{ textAlign: 'center' }}>
          <DocumentUpload size={isMobile ? 40 : 36} color={theme.palette.text.secondary} />
          <Typography 
            variant="caption" 
            sx={{ 
              display: 'block', 
              mt: 1, 
              fontSize: '0.75rem',
              color: 'text.secondary'
            }}
          >
            Thêm ảnh
          </Typography>
        </Box>
      )}
    </Paper>
  );

  return (
    <Box sx={{ mt: 4 }}>
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        // capture="camera"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Upload Options Menu - Only show on mobile/tablet */}
      {isMobileOrTablet && (
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'center',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'center',
          }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                minWidth: 200,
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                borderRadius: 2
              }
            }
          }}
        >
          <MenuItem onClick={handleFileUpload}>
            <ListItemIcon>
              <DocumentUpload size={20} />
            </ListItemIcon>
            <ListItemText>Chọn từ thư viện</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleCameraCapture}>
            <ListItemIcon>
              <Camera size={20} />
            </ListItemIcon>
            <ListItemText>Chụp ảnh</ListItemText>
          </MenuItem>
        </Menu>
      )}

      <Typography 
        variant="h6" 
        fontWeight={600} 
        sx={{ 
          mb: 3, 
          fontSize: { xs: '1.125rem', sm: '1.25rem' } 
        }}
      >
        Hình ảnh sản phẩm
      </Typography>
      
      {/* Mobile Layout - 2 columns */}
      <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
        <Grid container spacing={2}>
          {Array.from({ length: maxImages }, (_, index) => (
            <Grid size={6} key={index}>
              <ImageUploadBox index={index} isMobile={true} />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Desktop Layout - 5 columns */}
      <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
        <Grid container spacing={2}>
          {Array.from({ length: maxImages }, (_, index) => (
            <Grid size={2.4} key={index}>
              <ImageUploadBox index={index} isMobile={false} />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Helper Text */}
      <Typography 
        variant="body2" 
        color="text.secondary" 
        sx={{ 
          mt: 2, 
          fontSize: { xs: '0.875rem', sm: '0.875rem' },
          textAlign: 'center'
        }}
      >
        Tối đa {maxImages} hình ảnh. {isMobileOrTablet 
          ? 'Nhấn vào ô để chọn ảnh từ thư viện hoặc chụp ảnh' 
          : 'Nhấn vào ô để chọn ảnh từ thư viện'
        }
      </Typography>
    </Box>
  );
};

export default ProductImageUpload;