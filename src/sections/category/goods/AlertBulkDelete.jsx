import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// third-party
import { useSnackbar } from 'notistack';

// project-imports
import { deleteMultipleGoods } from 'api/goods';
import { PopupTransition } from 'components/@extended/Transitions';
import { parseApiError, severityFromParsedError } from 'utils/errorHandler';

// assets
import { Trash } from 'iconsax-reactjs';

// ==============================|| BULK DELETE DIALOG ||============================== //

export default function AlertBulkDelete({ selectedIds, selectedCount, open, handleClose }) {
  const { enqueueSnackbar } = useSnackbar();
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteHandler = async () => {
    if (!selectedIds || selectedIds.length === 0) {
      enqueueSnackbar('Không có hàng hóa nào được chọn để xóa', { variant: 'warning' });
      return;
    }

    setIsDeleting(true);
    
    try {
      const result = await deleteMultipleGoods(selectedIds);
      
      // Hiển thị kết quả xóa
      if (result.totalDeleted > 0) {
        enqueueSnackbar(
          `Đã xóa thành công ${result.totalDeleted} hàng hóa${result.totalNotFound > 0 ? `, ${result.totalNotFound} hàng hóa không tìm thấy` : ''}`,
          { variant: 'success' }
        );
      } else if (result.totalNotFound > 0) {
        enqueueSnackbar(
          `Không tìm thấy ${result.totalNotFound} hàng hóa để xóa`,
          { variant: 'warning' }
        );
      }
      
      handleClose(true); // Refresh data
    } catch (error) {
      const parsedError = parseApiError(error);
      const severity = severityFromParsedError(parsedError);
      
      enqueueSnackbar(parsedError.message || 'Có lỗi xảy ra khi xóa hàng hóa', {
        variant: severity
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => handleClose(false)}
      keepMounted
      slots={{ transition: PopupTransition }}
      maxWidth="xs"
      aria-labelledby="bulk-delete-title"
      aria-describedby="bulk-delete-description"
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
              Bạn đang chuẩn bị xóa
              <Typography variant="subtitle1" component="span" color="error" sx={{ fontWeight: 600 }}>
                {' '}{selectedCount} hàng hóa{' '}
              </Typography>
              được chọn. Tất cả thông tin liên quan sẽ bị xóa vĩnh viễn và không thể khôi phục.
            </Typography>
          </Stack>

          <Stack direction="row" sx={{ gap: 2, width: 1 }}>
            <Button 
              fullWidth 
              onClick={() => handleClose(false)} 
              color="secondary" 
              variant="outlined"
              disabled={isDeleting}
            >
              Hủy bỏ
            </Button>
            <Button 
              fullWidth 
              color="error" 
              variant="contained" 
              onClick={deleteHandler} 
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

AlertBulkDelete.propTypes = { 
  selectedIds: PropTypes.arrayOf(PropTypes.number).isRequired, 
  selectedCount: PropTypes.number.isRequired,
  open: PropTypes.bool.isRequired, 
  handleClose: PropTypes.func.isRequired 
};
