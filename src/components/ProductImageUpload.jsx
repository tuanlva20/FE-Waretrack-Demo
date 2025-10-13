import { Box, Grid, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { CloseCircle, DocumentUpload } from 'iconsax-reactjs';
import React from 'react';

const ProductImageUpload = ({ 
  productImages, 
  onImageUpload, 
  onImageRemove, 
  maxImages = 5 
}) => {
  const theme = useTheme();

  return (
    <Box sx={{ mt: 4 }}>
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
              <Paper
                variant="outlined"
                onClick={() => onImageUpload(index)}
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
                  minHeight: 120,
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
                        top: 8,
                        right: 8,
                        bgcolor: 'rgba(0,0,0,0.6)',
                        borderRadius: '50%',
                        width: 28,
                        height: 28,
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
                      <CloseCircle size={18} color="white" />
                    </Box>
                  </>
                ) : (
                  <Box sx={{ textAlign: 'center' }}>
                    <DocumentUpload size={40} color={theme.palette.text.secondary} />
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
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Desktop Layout - 5 columns */}
      <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
        <Grid container spacing={2}>
          {Array.from({ length: maxImages }, (_, index) => (
            <Grid size={2.4} key={index}>
              <Paper
                variant="outlined"
                onClick={() => onImageUpload(index)}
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
                        top: 6,
                        right: 6,
                        bgcolor: 'rgba(0,0,0,0.6)',
                        borderRadius: '50%',
                        width: 26,
                        height: 26,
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
                      <CloseCircle size={16} color="white" />
                    </Box>
                  </>
                ) : (
                  <Box sx={{ textAlign: 'center' }}>
                    <DocumentUpload size={36} color={theme.palette.text.secondary} />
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
        Tối đa {maxImages} hình ảnh. Nhấn vào ô để chọn ảnh từ thiết bị
      </Typography>
    </Box>
  );
};

export default ProductImageUpload;
