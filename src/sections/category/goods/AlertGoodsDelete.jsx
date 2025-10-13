import PropTypes from 'prop-types';

// material-ui
import Typography from '@mui/material/Typography';

// project-imports
import { deleteGoods } from 'api/goods';
import { openSnackbar } from 'api/snackbar';
import ConfirmDeleteDialog from 'components/ConfirmDeleteDialog';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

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

  const description = (
    <>
      Bằng cách xóa hàng hóa
      <Typography variant="subtitle1" component="span">
        {' '}
        &quot;{title}&quot;{' '}
      </Typography>
      tất cả thông tin liên quan sẽ bị xóa vĩnh viễn và không thể khôi phục.
    </>
  );

  return (
    <ConfirmDeleteDialog
      open={open}
      onClose={handleClose}
      onConfirm={deleteHandler}
      description={description}
    />
  );
}

AlertGoodsDelete.propTypes = { 
  id: PropTypes.number.isRequired, 
  title: PropTypes.string.isRequired, 
  open: PropTypes.bool.isRequired, 
  handleClose: PropTypes.func.isRequired 
};
