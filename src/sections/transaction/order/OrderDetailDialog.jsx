import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { NumericFormat } from 'react-number-format';

// project-imports
import OrderStatusChip from 'components/OrderStatusChip';
import { ORDER_STATUS_WORKFLOW } from 'types/order';
import CompleteOrderDialog from './workflow/CompleteOrderDialog';
import ConfirmOrderDialog from './workflow/ConfirmOrderDialog';
import DeliveryInfoDialog from './workflow/DeliveryInfoDialog';

// assets
import { CloseCircle, DocumentText } from 'iconsax-reactjs';

// ==============================|| ORDER DETAIL DIALOG ||============================== //

export default function OrderDetailDialog({ open, onClose, order, onRefresh }) {
  const theme = useTheme();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeliveryDialog, setShowDeliveryDialog] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);

  if (!order) return null;

  const handleClose = () => {
    setShowConfirmDialog(false);
    setShowDeliveryDialog(false);
    setShowCompleteDialog(false);
    onClose();
  };

  const handleProcessOrder = () => {
    const currentStatus = order.status;
    const nextStatuses = ORDER_STATUS_WORKFLOW[currentStatus] || [];

    if (nextStatuses.includes('Đã xác nhận')) {
      setShowConfirmDialog(true);
    } else if (nextStatuses.includes('Đang giao hàng')) {
      setShowDeliveryDialog(true);
    } else if (nextStatuses.includes('Hoàn thành') || nextStatuses.includes('Còn công nợ')) {
      setShowCompleteDialog(true);
    }
  };

  const handleWorkflowSuccess = () => {
    setShowConfirmDialog(false);
    setShowDeliveryDialog(false);
    setShowCompleteDialog(false);
    if (onRefresh) onRefresh();
  };

  // Calculate totals
  const totalQuantity = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const totalAmount = order.items?.reduce((sum, item) => sum + item.totalPrice, 0) || 0;
  const finalTotal = totalAmount - (order.discountAmount || 0);

  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa xác định';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN');
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xl"
        fullWidth
        aria-labelledby="order-detail-dialog-title"
        sx={{
          '& .MuiDialog-paper': {
            maxHeight: '95vh'
          }
        }}
      >
        <DialogTitle id="order-detail-dialog-title">
          <Grid container spacing={2} justifyContent="space-between" alignItems="center">
            <Grid>
              <Typography variant="h5">Chi tiết đơn hàng {order.code}</Typography>
            </Grid>
            <Grid>
              <IconButton color="secondary" onClick={handleClose}>
                <CloseCircle />
              </IconButton>
            </Grid>
          </Grid>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ p: 2 }}>
            <Grid container spacing={3}>
              {/* Order Information */}
              <Grid size={12}>
                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                  Thông tin đơn hàng
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={3}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        Mã đặt hàng
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {order.code}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={3}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        Trạng thái
                      </Typography>
                      <OrderStatusChip status={order.status} />
                    </Box>
                  </Grid>
                  <Grid size={3}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        Thời gian tạo
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                        {formatDate(order.createdAt)}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={3}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        Ngày giao dự kiến
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                        {formatDate(order.expectedDeliveryDate)}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>

              {/* Customer Information */}
              <Grid size={12}>
                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                  Thông tin khách hàng
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={4}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        Khách hàng
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {order.customer?.name || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {order.customer?.code} • {order.customer?.phone}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={4}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        Người đặt hàng
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                        {order.receiver?.name || 'N/A'}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={4}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        Người tạo
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                        {order.creator?.name || 'N/A'}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>

              {/* Order Items */}
              <Grid size={12}>
                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                  Danh sách sản phẩm
                </Typography>
                <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Mã hàng</TableCell>
                        <TableCell>Tên hàng</TableCell>
                        <TableCell align="center">Số lượng</TableCell>
                        <TableCell align="right">Đơn giá</TableCell>
                        <TableCell align="right">Giảm giá</TableCell>
                        <TableCell align="right">Giá bán</TableCell>
                        <TableCell align="right">Thành tiền</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {order.items?.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {item.goodsCode}
                              </Typography>
                              {item.isPromotion && (
                                <Chip label="KM" size="small" color="warning" />
                              )}
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {item.goodsName}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              Tồn: {item.stock}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {item.quantity}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <NumericFormat
                              value={item.unitPrice}
                              displayType="text"
                              thousandSeparator=","
                              suffix=" ₫"
                              style={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <NumericFormat
                              value={item.discount}
                              displayType="text"
                              thousandSeparator=","
                              suffix=" ₫"
                              style={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <NumericFormat
                              value={item.salePrice}
                              displayType="text"
                              thousandSeparator=","
                              suffix=" ₫"
                              style={{ fontWeight: 600, color: theme.palette.primary.main }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <NumericFormat
                              value={item.totalPrice}
                              displayType="text"
                              thousandSeparator=","
                              suffix=" ₫"
                              style={{ fontWeight: 600, color: theme.palette.primary.main }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              {/* Promotion Notes */}
              {order.promotionNotes && (
                <Grid size={12}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                    🎁 Khuyến mại
                  </Typography>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">
                      {order.promotionNotes}
                    </Typography>
                  </Box>
                </Grid>
              )}

              {/* Order Notes */}
              {order.notes && (
                <Grid size={12}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                    Ghi chú
                  </Typography>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">
                      {order.notes}
                    </Typography>
                  </Box>
                </Grid>
              )}

              {/* Summary */}
              <Grid size={4}>
                <Box sx={{ 
                  p: 2, 
                  border: 1, 
                  borderColor: 'divider', 
                  borderRadius: 1,
                  bgcolor: 'grey.50'
                }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Tổng kết
                  </Typography>
                  <Stack spacing={1}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Tổng số lượng:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {totalQuantity}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>Tổng tiền hàng:</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        <NumericFormat
                          value={totalAmount}
                          displayType="text"
                          thousandSeparator=","
                          suffix=" ₫"
                        />
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Giảm giá phiếu đặt:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        <NumericFormat
                          value={order.discountAmount || 0}
                          displayType="text"
                          thousandSeparator=","
                          suffix=" ₫"
                        />
                      </Typography>
                    </Stack>
                    <Divider />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Tổng cộng:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        <NumericFormat
                          value={finalTotal}
                          displayType="text"
                          thousandSeparator=","
                          suffix=" ₫"
                        />
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Khách đã trả:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        <NumericFormat
                          value={order.paidAmount || 0}
                          displayType="text"
                          thousandSeparator=","
                          suffix=" ₫"
                        />
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<DocumentText />}
            // onClick={handleCancelOrder}
            disabled={!ORDER_STATUS_WORKFLOW[order.status]?.length}
          >
            Lập phiếu thu
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<CloseCircle />}
            // onClick={handleCancelOrder}
            disabled={!ORDER_STATUS_WORKFLOW[order.status]?.length}
          >
            Hủy đơn
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<CloseCircle />}
            onClick={handleClose}
          >
            Đóng
          </Button>
        </DialogActions>
      </Dialog>

      {/* Workflow Dialogs */}
      <ConfirmOrderDialog
        open={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        order={order}
        onSuccess={handleWorkflowSuccess}
      />

      <DeliveryInfoDialog
        open={showDeliveryDialog}
        onClose={() => setShowDeliveryDialog(false)}
        order={order}
        onSuccess={handleWorkflowSuccess}
      />

      <CompleteOrderDialog
        open={showCompleteDialog}
        onClose={() => setShowCompleteDialog(false)}
        order={order}
        onSuccess={handleWorkflowSuccess}
      />
    </>
  );
}

OrderDetailDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  order: PropTypes.object,
  onRefresh: PropTypes.func
};
