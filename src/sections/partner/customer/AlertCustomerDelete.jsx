import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { deleteCustomerData } from 'api/customer';
import { openSnackbar } from 'api/snackbar';
import { PopupTransition } from 'components/@extended/Transitions';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { Trash } from 'iconsax-reactjs';

// ==============================|| CUSTOMER DELETE ALERT ||============================== //

export default function AlertCustomerDelete({ id, title, open, handleClose }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!id) return;

    setIsDeleting(true);
    try {
      await deleteCustomerData(id);

      openSnackbar({
        open: true,
        message: 'Xóa khách hàng thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      handleClose(true); // Pass true to indicate successful deletion
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);

      openSnackbar({
        open: true,
        message: `Lỗi khi xóa khách hàng: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('Error deleting customer:', parsedError);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    if (!isDeleting) {
      handleClose(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      keepMounted
      slots={{ transition: PopupTransition }}
      maxWidth="xs"
      aria-labelledby="customer-delete-title"
      aria-describedby="customer-delete-description"
    >
      <DialogContent sx={{ mt: 2, my: 1 }}>
        <Stack sx={{ gap: 3.5, alignItems: 'center' }}>
          <Avatar 
            color="error" 
            sx={{ 
              width: 72, 
              height: 72, 
              fontSize: '1.75rem',
              backgroundColor: 'error.main',
              '& .MuiAvatar-root': {
                backgroundColor: 'error.main'
              }
            }}
          >
            <Trash variant="Bold" />
          </Avatar>
          
          <Stack sx={{ gap: 2 }}>
            <Typography variant="h4" align="center">
              Xác nhận xóa khách hàng
            </Typography>
            <Typography align="center">
              Bạn có chắc chắn muốn xóa khách hàng này không?
            </Typography>
            {title && (
                <Typography variant="subtitle1" component="span" align="center">
                  &quot;{title}&quot;{' '}
                </Typography>
            )}
            <Typography variant="body2" color="error" align="center" sx={{ fontStyle: 'italic' }}>
              Hành động này không thể hoàn tác!
            </Typography>
          </Stack>

          <Stack direction="row" sx={{ gap: 2, width: 1 }}>
            <Button 
              fullWidth 
              onClick={handleCancel} 
              color="secondary" 
              variant="outlined"
              disabled={isDeleting}
            >
              Hủy
            </Button>
            <Button 
              fullWidth 
              color="error" 
              variant="contained" 
              onClick={handleConfirmDelete} 
              autoFocus
              disabled={isDeleting}
            >
              {isDeleting ? 'Đang xóa...' : 'Xóa'}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

AlertCustomerDelete.propTypes = {
  id: PropTypes.number,
  title: PropTypes.string,
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired
};
