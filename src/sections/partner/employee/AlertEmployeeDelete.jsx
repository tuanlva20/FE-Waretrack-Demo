import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project-imports
import { deleteEmployee } from 'api/employee';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';

// assets
import { Trash, Warning2 } from 'iconsax-reactjs';

// ==============================|| EMPLOYEE DELETE ALERT ||============================== //

export default function AlertEmployeeDelete({ id, title, open, handleClose }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!id) return;

    setIsDeleting(true);
    try {
      await deleteEmployee(id);
      
      openSnackbar({
        open: true,
        message: 'Xóa nhân viên thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });

      handleClose(true); // Pass true to indicate successful deletion
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi xóa nhân viên: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      console.error('Error deleting employee:', parsedError);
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
      maxWidth="xs"
      fullWidth
      aria-labelledby="employee-delete-dialog-title"
    >
      <DialogTitle id="employee-delete-dialog-title">
        <Stack direction="row" alignItems="center" spacing={1}>
          <Warning2 size={24} color="#f44336" />
          <Typography variant="h6">Xác nhận xóa nhân viên</Typography>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Bạn có chắc chắn muốn xóa nhân viên này không?
        </Typography>
        
        {title && (
          <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 500 }}>
            Nhân viên: {title}
          </Typography>
        )}
        
        <Typography variant="body2" color="error" sx={{ mt: 2, fontStyle: 'italic' }}>
          Hành động này không thể hoàn tác!
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button
          variant="outlined"
          color="inherit"
          onClick={handleCancel}
          disabled={isDeleting}
        >
          Hủy
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={<Trash size={16} />}
          onClick={handleConfirmDelete}
          disabled={isDeleting}
        >
          {isDeleting ? 'Đang xóa...' : 'Xóa'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

AlertEmployeeDelete.propTypes = {
  id: PropTypes.number,
  title: PropTypes.string,
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired
};
