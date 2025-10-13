import PropTypes from 'prop-types';

// material-ui
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { PopupTransition } from 'components/@extended/Transitions';

// assets
import { Trash } from 'iconsax-reactjs';

// ==============================|| CONFIRM DELETE DIALOG ||============================== //

export default function ConfirmDeleteDialog({
  open,
  onClose,
  onConfirm,
  title = 'Bạn có chắc chắn muốn xóa?',
  description,
  confirmText = 'Xóa',
  cancelText = 'Hủy bỏ',
  isLoading = false,
  loadingText = 'Đang xóa...',
  maxWidth = 'xs'
}) {
  const handleClose = () => {
    if (!isLoading) {
      onClose(false);
    }
  };

  const handleConfirm = () => {
    if (!isLoading) {
      onConfirm();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      keepMounted
      slots={{ transition: PopupTransition }}
      maxWidth={maxWidth}
      aria-labelledby="confirm-delete-title"
      aria-describedby="confirm-delete-description"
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
              {title}
            </Typography>
            {description && (
              <Typography align="center">
                {description}
              </Typography>
            )}
          </Stack>

          <Stack direction="row" sx={{ gap: 2, width: 1 }}>
            <Button 
              fullWidth 
              onClick={handleClose} 
              color="secondary" 
              variant="outlined"
              disabled={isLoading}
            >
              {cancelText}
            </Button>
            <Button 
              fullWidth 
              color="error" 
              variant="contained" 
              onClick={handleConfirm} 
              autoFocus
              disabled={isLoading}
            >
              {isLoading ? loadingText : confirmText}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

ConfirmDeleteDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string,
  description: PropTypes.node,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  isLoading: PropTypes.bool,
  loadingText: PropTypes.string,
  maxWidth: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl'])
};
