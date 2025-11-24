import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { openSnackbar } from 'api/snackbar';
import { SearchMST } from 'assets/icons';
import { parseApiError, severityFromParsedError } from 'utils/errorHandler';

// assets
import { CloseCircle, TickCircle } from 'iconsax-reactjs';

// ==============================|| TAX LOOKUP DIALOG ||============================== //

export default function TaxLookupDialog({ 
  open, 
  onClose, 
  taxCode, 
  onDataUpdate 
}) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  // Get status chip props based on status text
  const getStatusChipProps = (status) => {
    if (status.includes('đang hoạt động') || status.includes('hoạt động')) {
      return {
        icon: <TickCircle size={16} />,
        color: 'success',
        variant: 'filled'
      };
    } else if (status.includes('ngừng') || status.includes('tạm ngừng')) {
      return {
        icon: <CloseCircle size={16} />,
        color: 'warning',
        variant: 'filled'
      };
    } else if (status.includes('không hoạt động') || status.includes('hủy')) {
      return {
        icon: <CloseCircle size={16} />,
        color: 'error',
        variant: 'filled'
      };
    } else {
      return {
        icon: <TickCircle size={16} />,
        color: 'default',
        variant: 'outlined'
      };
    }
  };

  // Handle tax lookup
  const handleTaxLookup = async () => {
    if (!taxCode?.trim()) {
      openSnackbar({
        open: true,
        message: 'Vui lòng nhập mã số thuế',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    setLoading(true);
    
    try {
      // Mock API call - replace with actual tax lookup API
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API delay
      
      // Mock data - replace with actual API response
      const mockTaxData = {
        name: 'Bùi Trần Thị Liễu',
        taxCode: taxCode,
        address: '251B Hùng Vương, Xã Chư Prông, Gia Lai',
        establishedDate: '14/08/2017',
        status: 'NNT đang hoạt động',
        lastUpdated: '24/11/2025 15:16'
      };
      
      setData(mockTaxData);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể tra cứu thông tin doanh nghiệp',
        variant: 'alert',
        alert: { color: severityFromParsedError(parsedError) }
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle dialog open - auto lookup if taxCode exists
  const handleDialogOpen = () => {
    if (taxCode?.trim() && !data) {
      handleTaxLookup();
    }
  };

  // Handle close
  const handleClose = () => {
    setData(null);
    onClose();
  };

  // Handle update data to form
  const handleUpdateData = () => {
    if (data && onDataUpdate) {
      onDataUpdate({
        customerName: data.name,
        customerAddress: data.address
      });
    }
    
    handleClose();
    
    openSnackbar({
      open: true,
      message: 'Đã cập nhật thông tin khách hàng từ dữ liệu tra cứu',
      variant: 'alert',
      alert: { color: 'success' }
    });
  };

  // Auto lookup when dialog opens
  if (open && taxCode?.trim() && !data && !loading) {
    handleTaxLookup();
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      onTransitionEntered={handleDialogOpen}
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4">Tra cứu thông tin doanh nghiệp</Typography>
          <IconButton edge="end" color="inherit" onClick={handleClose} aria-label="close">
            <CloseCircle />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
            <Stack spacing={2} alignItems="center">
              <CircularProgress />
              <Typography variant="body2" color="textSecondary">
                Đang tra cứu thông tin từ Tổng cục Thuế...
              </Typography>
            </Stack>
          </Box>
        ) : data ? (
          <Box>
            {/* Company Name Header */}
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
              {data.name}
            </Typography>
            
            {/* Information Grid */}
            <Box sx={{ mb: 3 }}>
              <Stack spacing={2.5}>
                {/* Tax Code Row */}
                <Stack direction="row" spacing={3} alignItems="center">
                  <Typography variant="body1" sx={{ minWidth: 140, color: 'text.secondary' }}>
                    Mã số thuế
                  </Typography>
                  <Typography variant="h6" fontWeight={600} color="text.primary">
                    {data.taxCode}
                  </Typography>
                </Stack>
                
                {/* Address Row */}
                <Stack direction="row" spacing={3} alignItems="flex-start">
                  <Typography variant="body1" sx={{ minWidth: 140, color: 'text.secondary' }}>
                    Địa chỉ
                  </Typography>
                  <Typography variant="body1" fontWeight={600} color="text.primary" sx={{ flex: 1 }}>
                    {data.address}
                  </Typography>
                </Stack>
                
                {/* Establishment Date Row */}
                <Stack direction="row" spacing={3} alignItems="center">
                  <Typography variant="body1" sx={{ minWidth: 140, color: 'text.secondary' }}>
                    Ngày thành lập
                  </Typography>
                  <Typography variant="body1" fontWeight={600} color="text.primary">
                    {data.establishedDate}
                  </Typography>
                </Stack>
                
                {/* Status Row */}
                <Stack direction="row" spacing={3} alignItems="center">
                  <Typography variant="body1" sx={{ minWidth: 140, color: 'text.secondary' }}>
                    Tình trạng
                  </Typography>
                  <Chip 
                    {...getStatusChipProps(data.status)}
                    label={data.status}
                    size="medium"
                    sx={{
                      fontWeight: 600,
                      '& .MuiChip-icon': {
                        color: 'inherit'
                      }
                    }}
                  />
                </Stack>
                
                {/* Suspension Time Row */}
                <Stack direction="row" spacing={3} alignItems="center">
                  <Typography variant="body1" sx={{ minWidth: 140, color: 'text.secondary' }}>
                    Thời gian ngừng
                  </Typography>
                  <Typography variant="body1" color="text.primary">
                    -
                  </Typography>
                </Stack>
              </Stack>
            </Box>
            
            {/* Data Source Info */}
            <Box sx={{ mb: 3 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Dữ liệu lấy từ Tổng cục Thuế lúc: {data.lastUpdated}
                </Typography>
                <Button
                  variant="text"
                  size="small"
                  startIcon={loading ? <CircularProgress size={16} /> : <SearchMST width={16} height={16} />}
                  onClick={handleTaxLookup}
                  disabled={loading}
                  sx={{ 
                    minWidth: 'auto',
                    color: 'primary.main',
                    textTransform: 'none',
                    fontSize: '0.875rem'
                  }}
                >
                  Lấy lại dữ liệu
                </Button>
              </Stack>
              
              <Typography variant="body2" sx={{ cursor: 'pointer' }}>
                Xem thông tin trên website của Tổng cục Thuế <Box component="span" color="primary.main" sx={{ textDecoration: 'underline' }}>tại đây</Box>.
              </Typography>
            </Box>
            
            {/* Action Button */}
            <Box sx={{ textAlign: 'center' }}>
              <Button
                variant="outlined"
                size="large"
                onClick={handleUpdateData}
                sx={{ 
                  minWidth: 300,
                  py: 1.5,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 500
                }}
              >
                Cập nhật thông tin lên chứng từ
              </Button>
            </Box>
          </Box>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

TaxLookupDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  taxCode: PropTypes.string,
  onDataUpdate: PropTypes.func
};
