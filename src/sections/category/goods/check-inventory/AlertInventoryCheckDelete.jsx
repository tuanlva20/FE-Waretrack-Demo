import PropTypes from 'prop-types';

// material-ui
import Typography from '@mui/material/Typography';

// project-imports
import { deleteInventoryCheck } from 'api/inventoryCheck';
import { openSnackbar } from 'api/snackbar';
import ConfirmDeleteDialog from 'components/ConfirmDeleteDialog';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// ==============================|| INVENTORY CHECK - DELETE ALERT ||============================== //

export default function AlertInventoryCheckDelete({ id, code, open, handleClose }) {
  const deleteHandler = async () => {
    try {
      await deleteInventoryCheck(id);
      
      // Show success message
      openSnackbar({
        open: true,
        message: `Đã xóa phiếu kiểm kho "${code}" thành công`,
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
        message: `Lỗi khi xóa phiếu kiểm kho: ${friendlyMessage}`,
        variant: 'alert',
        alert: {
          color: 'error'
        }
      });
      
      console.error('Error deleting inventory check:', parsedError);
    }
  };

  const description = (
    <>
      Bằng cách xóa phiếu kiểm kho
      <Typography variant="subtitle1" component="span">
        {' '}
        &quot;{code}&quot;{' '}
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

AlertInventoryCheckDelete.propTypes = { 
  id: PropTypes.number.isRequired, 
  code: PropTypes.string.isRequired, 
  open: PropTypes.bool.isRequired, 
  handleClose: PropTypes.func.isRequired 
};
