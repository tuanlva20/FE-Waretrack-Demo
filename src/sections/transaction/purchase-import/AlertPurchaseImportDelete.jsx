import PropTypes from 'prop-types';

// material-ui
import Typography from '@mui/material/Typography';

// project-imports
import { deletePurchaseImport } from 'api/purchaseImport';
import { openSnackbar } from 'api/snackbar';
import ConfirmDeleteDialog from 'components/ConfirmDeleteDialog';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// ==============================|| PURCHASE IMPORT - DELETE ALERT ||============================== //

export default function AlertPurchaseImportDelete({ id, code, open, handleClose }) {
  const deleteHandler = async () => {
    try {
      await deletePurchaseImport(id);
      
      // Show success message
      openSnackbar({
        open: true,
        message: `Đã xóa phiếu nhập hàng "${code}" thành công`,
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
        message: `Lỗi khi xóa phiếu nhập hàng: ${friendlyMessage}`,
        variant: 'alert',
        alert: {
          color: 'error'
        }
      });
      
      console.error('Error deleting purchase import:', parsedError);
    }
  };

  const description = (
    <>
      Bằng cách xóa phiếu nhập hàng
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

AlertPurchaseImportDelete.propTypes = { 
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired, 
  code: PropTypes.string.isRequired, 
  open: PropTypes.bool.isRequired, 
  handleClose: PropTypes.func.isRequired 
};
