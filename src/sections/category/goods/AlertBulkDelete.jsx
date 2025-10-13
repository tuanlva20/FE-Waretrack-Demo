import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Typography from '@mui/material/Typography';

// project-imports
import { deleteMultipleGoods } from 'api/goods';
import { openSnackbar } from 'api/snackbar';
import ConfirmDeleteDialog from 'components/ConfirmDeleteDialog';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// ==============================|| BULK DELETE DIALOG ||============================== //

export default function AlertBulkDelete({ selectedIds, selectedCount, open, handleClose }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteHandler = async () => {
    if (!selectedIds || selectedIds.length === 0) {
      openSnackbar({
        open: true,
        message: 'Không có hàng hóa nào được chọn để xóa',
        variant: 'alert',
        alert: { color: 'warning' }
      });
      return;
    }

    setIsDeleting(true);
    
    try {
      const result = await deleteMultipleGoods(selectedIds);
      
      // Hiển thị kết quả xóa
      if (result.totalDeleted > 0) {
        openSnackbar({
          open: true,
          message: `Đã xóa thành công ${result.totalDeleted} hàng hóa${result.totalNotFound > 0 ? `, ${result.totalNotFound} hàng hóa không tìm thấy` : ''}`,
          variant: 'alert',
          alert: { color: 'success' }
        });
      } else if (result.totalNotFound > 0) {
        openSnackbar({
          open: true,
          message: `Không tìm thấy ${result.totalNotFound} hàng hóa để xóa`,
          variant: 'alert',
          alert: { color: 'warning' }
        });
      }
      
      handleClose(true); // Refresh data
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi xóa hàng hóa: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error deleting multiple goods:', parsedError);
    } finally {
      setIsDeleting(false);
    }
  };

  const description = (
    <>
      Bạn đang chuẩn bị xóa
      <Typography variant="subtitle1" component="span" color="error" sx={{ fontWeight: 600 }}>
        {' '}{selectedCount} hàng hóa{' '}
      </Typography>
      được chọn. Tất cả thông tin liên quan sẽ bị xóa vĩnh viễn và không thể khôi phục.
    </>
  );

  return (
    <ConfirmDeleteDialog
      open={open}
      onClose={handleClose}
      onConfirm={deleteHandler}
      description={description}
      isLoading={isDeleting}
      loadingText="Đang xóa..."
    />
  );
}

AlertBulkDelete.propTypes = { 
  selectedIds: PropTypes.arrayOf(PropTypes.number).isRequired, 
  selectedCount: PropTypes.number.isRequired,
  open: PropTypes.bool.isRequired, 
  handleClose: PropTypes.func.isRequired 
};
