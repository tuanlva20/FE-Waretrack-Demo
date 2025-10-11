import PropTypes from 'prop-types';

// material-ui
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { deleteGoods } from 'api/goods';
import { openSnackbar } from 'api/snackbar';
import Avatar from 'components/@extended/Avatar';
import { PopupTransition } from 'components/@extended/Transitions';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { Trash } from 'iconsax-reactjs';

// ==============================|| GOODS - DELETE ALERT ||============================== //

export default function AlertGoodsDelete({ id, title, open, handleClose }) {
  const deleteHandler = async () => {
    try {
      await deleteGoods(id);
      
      // Show success message
      openSnackbar({
        open: true,
        message: `Đã xóa hàng hóa "${title}" thành công`,
        variant: 'alert',
        alert: {
          color: 'success'
        }
      });
      
      // Close dialog and refresh data
      handleClose(true);
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      // Show error message
      openSnackbar({
        open: true,
        message: `Lỗi khi xóa hàng hóa: ${friendlyMessage}`,
        variant: 'alert',
        alert: {
          color: 'error'
        }
      });
      
      console.error('Error deleting goods:', parsedError);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => handleClose(false)}
      keepMounted
      slots={{ transition: PopupTransition }}
      maxWidth="xs"
      aria-labelledby="goods-delete-title"
      aria-describedby="goods-delete-description"
    >
      <DialogContent sx={{ mt: 2, my: 1 }}>
        <Stack sx={{ gap: 3.5, alignItems: 'center' }}>
          <Avatar color="error" sx={{ width: 72, height: 72, fontSize: '1.75rem' }}>
            <Trash variant="Bold" />
          </Avatar>
          
          <Stack sx={{ gap: 2 }}>
            <Typography variant="h4" align="center">
              Bạn có chắc chắn muốn xóa?
            </Typography>
            <Typography align="center">
              Bằng cách xóa hàng hóa
              <Typography variant="subtitle1" component="span">
                {' '}
                &quot;{title}&quot;{' '}
              </Typography>
              tất cả thông tin liên quan sẽ bị xóa vĩnh viễn và không thể khôi phục.
            </Typography>
          </Stack>

          <Stack direction="row" sx={{ gap: 2, width: 1 }}>
            <Button 
              fullWidth 
              onClick={() => handleClose(false)} 
              color="secondary" 
              variant="outlined"
            >
              Hủy bỏ
            </Button>
            <Button 
              fullWidth 
              color="error" 
              variant="contained" 
              onClick={deleteHandler} 
              autoFocus
            >
              Xóa
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

AlertGoodsDelete.propTypes = { 
  id: PropTypes.number.isRequired, 
  title: PropTypes.string.isRequired, 
  open: PropTypes.bool.isRequired, 
  handleClose: PropTypes.func.isRequired 
};
