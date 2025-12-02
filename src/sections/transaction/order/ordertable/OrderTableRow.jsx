import { useSnackbar } from 'notistack';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { flexRender } from '@tanstack/react-table';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { NumericFormat } from 'react-number-format';

// project-imports
import { getUsersList, updateOrder, updateOrderStatus } from 'api/order';
import OrderStatusChip from 'components/OrderStatusChip';
import FundDialog from 'sections/manager/fund/FundDialog';
import { ORDER_STATUS } from 'types/order';
import PrintOrderTemplate from '../PrintOrderTemplate';

// assets
import { Calendar, CloseCircle, DocumentText, Edit, Save2 } from 'iconsax-reactjs';
import { useReactToPrint } from 'react-to-print';

// ==============================|| ORDER TABLE ROW ||============================== //

export default function OrderTableRow({ row, index, selected, onSelect, onClick, expanded, order, onRefresh, onProcessOrder }) {
  const theme = useTheme();
  const { enqueueSnackbar } = useSnackbar();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelNotes, setCancelNotes] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [editedNotes, setEditedNotes] = useState(order?.notes || '');
  const [notes, setNotes] = useState(order?.notes || '');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [selectedReceiver, setSelectedReceiver] = useState(
    order?.receiver ? { label: `${order.receiver.name} (${order.receiver.phone || order.customer?.phone || ''})`, ...order.receiver } : null
  );
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(order?.expectedDeliveryDate ? dayjs(order.expectedDeliveryDate) : null);
  const [usersList, setUsersList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const printRef = React.useRef();
  const [fundDialogOpen, setFundDialogOpen] = useState(false);

  // Fetch users list when expanded
  useEffect(() => {
    if (expanded && usersList.length === 0) {
      fetchUsers();
    }
  }, [expanded]);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const users = await getUsersList();
      // Format users for autocomplete: {label: "name (phone)", ...userData}
      const formattedUsers = users.map(user => ({
        label: `${user.name} (${user.phone || ''})`,
        ...user
      }));
      setUsersList(formattedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa xác định';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN');
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Don_Dat_Hang_${order.code}`,
    pageStyle: `
      @page {
        size: A4;
        margin: 20mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `
  });

  const handleProcessOrder = () => {
    if (onProcessOrder) {
      onProcessOrder(order);
    }
  };

  const handleCreatePayment = () => {
    setFundDialogOpen(true);
  };

  const handleFundDialogClose = (success) => {
    setFundDialogOpen(false);
    if (success && onRefresh) {
      onRefresh();
    }
  };

  const handleCancelOrder = async () => {
    try {
      setIsCancelling(true);
      await updateOrderStatus(order.id, {
        status: ORDER_STATUS.CANCELLED,
        notes: cancelNotes || 'Đơn hàng đã bị hủy'
      });
      
      enqueueSnackbar('Hủy đơn hàng thành công', { variant: 'success' });
      setShowCancelConfirm(false);
      setCancelNotes('');
      
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error('Error canceling order:', error);
      enqueueSnackbar(error.errorMessage || 'Có lỗi xảy ra khi hủy đơn hàng', { variant: 'error' });
    } finally {
      setIsCancelling(false);
    }
  };

  const checkHasChanges = () => {
    const receiverChanged = selectedReceiver?.id !== order?.receiver?.id;
    const dateChanged = expectedDeliveryDate?.format('YYYY-MM-DD') !== (order?.expectedDeliveryDate ? dayjs(order.expectedDeliveryDate).format('YYYY-MM-DD') : null);
    const notesChanged = notes !== (order?.notes || '');
    return receiverChanged || dateChanged || notesChanged;
  };

  const handleSavePromotionNotes = async () => {
    // Check if there are changes
    if (!checkHasChanges()) {
      enqueueSnackbar('Không có thay đổi nào để lưu', { variant: 'info' });
      return;
    }

    try {
      setIsSavingNotes(true);
      
      // Prepare full order object with updates
      const updatedOrder = {
        ...order,
        notes: notes,
        receiverId: selectedReceiver?.id || order.receiverId || null,
        expectedDeliveryDate: expectedDeliveryDate ? expectedDeliveryDate.toISOString() : order.expectedDeliveryDate
      };

      // Call API to update order
      await updateOrder(order.id, updatedOrder);
      
      enqueueSnackbar('Cập nhật đơn hàng thành công', { variant: 'success' });
      
      // Refresh data
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error('Error updating order:', error);
      
      // Handle validation errors
      if (error.validationErrors) {
        const errorMessages = Object.entries(error.validationErrors)
          .map(([field, message]) => `${field}: ${message}`)
          .join(', ');
        enqueueSnackbar(`Lỗi: ${errorMessages}`, { variant: 'error' });
      } else {
        enqueueSnackbar(error.errorMessage || 'Có lỗi xảy ra khi cập nhật đơn hàng', { variant: 'error' });
      }
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handleSaveNotes = async () => {
    try {
      // TODO: Call API to update notes
      // await updateOrderNotes(order.id, editedNotes);
      console.log('Update notes:', editedNotes);
      setIsEditingNotes(false);
      onRefresh();
    } catch (error) {
      console.error('Error updating notes:', error);
    }
  };

  const handleCancelEditNotes = () => {
    setEditedNotes(order?.notes || '');
    setIsEditingNotes(false);
  };

  // Calculate totals
  const totalQuantity = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const totalAmount = order.items?.reduce((sum, item) => sum + item.totalPrice, 0) || 0;
  const finalTotal = totalAmount - (order.discountAmount || 0);

  return (
    <>
      <TableRow
        hover
        selected={selected}
        onClick={onClick}
        sx={{
          cursor: 'pointer',
          '&:hover': {
            bgcolor: 'action.hover'
          },
          '&.Mui-selected': {
            bgcolor: 'primary.lighter',
            '&:hover': {
              bgcolor: 'primary.lighter'
            }
          }
        }}
      >
      {row.getVisibleCells().map((cell, cellIndex) => {
        const align = cell.column.columnDef.meta?.align || 'left';
        const style = cell.column.columnDef.meta?.style || {};

        if (cell.column.id === 'select') {
          return (
            <TableCell
              key={cell.id}
              align="center"
              onClick={(e) => e.stopPropagation()}
            >
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Checkbox
                  checked={selected}
                  onChange={onSelect}
                  color="primary"
                  size="small"
                />
                {/* <IconButton size="small" sx={{ color: 'text.secondary' }}>
                  {expanded ? <ArrowUp2 size={16} /> : <ArrowDown2 size={16} />}
                </IconButton> */}
              </Stack>
            </TableCell>
          );
        }

        return (
          <TableCell
            key={cell.id}
            align={align}
            style={style}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        );
      })}
      </TableRow>

      {/* Expandable Detail Row */}
      <TableRow>
        <TableCell colSpan={row.getVisibleCells().length} sx={{ py: 0, borderBottom: expanded ? 1 : 0 }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ py: 3, px: 3, bgcolor: 'background.default' }}>
              {/* Form-style Layout - 3 Column */}
              <Grid container spacing={3}>
                {/* Column 1 */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Stack spacing={2}>
                    {/* Order Code */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Mã đặt hàng
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {order.code}
                      </Typography>
                    </Box>
                    {/* Customer */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Khách hàng
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600 }}>
                        {order.customer?.name || 'N/A'}
                      </Typography>
                    </Box>
                    {/* Price List */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Bảng giá
                      </Typography>
                      <Typography variant="body2">
                        {order.priceList || 'Bảng giá chung'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                {/* Column 2 */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Stack spacing={2}>
                    {/* Status */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Trạng thái
                      </Typography>
                      <OrderStatusChip status={order.status} />
                    </Box>
                    {/* Creator */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Người tạo
                      </Typography>
                      <Typography variant="body2">
                        {order.creator?.name || 'N/A'} ({order.creator?.phone || order.customer?.phone || ''})
                      </Typography>
                    </Box>
                    {/* Sales Channel */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Kênh bán
                      </Typography>
                      <Typography variant="body2">
                        {order.salesChannel || 'Bán trực tiếp'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                {/* Column 3 */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Stack spacing={2}>
                    {/* Time */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Thời gian tạo
                      </Typography>
                      <Typography variant="body2">
                        {formatDate(order.createdAt)}
                      </Typography>
                    </Box>
                    {/* Expected Delivery */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Ngày giao dự kiến
                      </Typography>
                      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="vi">
                        <DesktopDatePicker
                          format="DD/MM/YYYY"
                          value={expectedDeliveryDate}
                          onChange={(newValue) => setExpectedDeliveryDate(newValue)}
                          slots={{ openPickerIcon: () => <Calendar /> }}
                          slotProps={{ textField: { size: 'small', fullWidth: true } }}
                        />
                      </LocalizationProvider>
                    </Box>
                  </Stack>
                </Grid>

                {/* Row 2 - Receiver (Full Width) */}
                <Grid size={12}>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                      Người đặt hàng
                    </Typography>
                    <Autocomplete
                      fullWidth
                      sx={{ maxWidth: '33.33%' }}
                      disablePortal
                      id="receiver-autocomplete"
                      options={usersList}
                      value={selectedReceiver}
                      onChange={(event, newValue) => setSelectedReceiver(newValue)}
                      loading={loadingUsers}
                      filterOptions={(options, { inputValue }) => {
                        if (!inputValue) return options;
                        const searchLower = inputValue.toLowerCase();
                        return options.filter(option => 
                          option.name?.toLowerCase().includes(searchLower) ||
                          option.phone?.includes(inputValue)
                        );
                      }}
                      getOptionLabel={(option) => option.label || ''}
                      isOptionEqualToValue={(option, value) => option.id === value?.id}
                      renderInput={(params) => (
                        <TextField 
                          {...params} 
                          placeholder="Tìm theo tên hoặc SĐT" 
                          size="small"
                          InputProps={{
                            ...params.InputProps,
                            sx: { minHeight: '42px' }
                          }}
                        />
                      )}
                    />
                  </Box>
                </Grid>

                {/* Promotion Notes TextField */}
                <Grid size={12}>
                  <TextField
                    id="outlined-multiline-static"
                    label="Ghi chú"
                    multiline
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    variant="outlined"
                    fullWidth
                    size="small"
                  />
                </Grid>

                <Grid size={12}>
                  <Divider sx={{ my: 1 }} />
                </Grid>

                {/* Order Items */}
                <Grid size={12}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                    Danh sách sản phẩm
                  </Typography>
                  <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paper' }}>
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
                        {order.items?.map((item, idx) => (
                          <TableRow key={idx}>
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

                {/* Summary */}
                <Grid size={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Box sx={{ minWidth: 300 }}>
                      <Stack spacing={1}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2">Tổng số lượng:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {totalQuantity}
                          </Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2">Tổng tiền hàng:</Typography>
                          <NumericFormat
                            value={totalAmount}
                            displayType="text"
                            thousandSeparator=","
                            suffix=" ₫"
                            style={{ fontWeight: 600 }}
                          />
                        </Stack>
                        {order.discountAmount > 0 && (
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2">Giảm giá:</Typography>
                            <NumericFormat
                              value={order.discountAmount}
                              displayType="text"
                              thousandSeparator=","
                              suffix=" ₫"
                              style={{ fontWeight: 600, color: theme.palette.error.main }}
                            />
                          </Stack>
                        )}
                        <Divider />
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="h6">Tổng cộng:</Typography>
                          <NumericFormat
                            value={finalTotal}
                            displayType="text"
                            thousandSeparator=","
                            suffix=" ₫"
                            style={{ fontWeight: 700, fontSize: '1.25rem', color: theme.palette.primary.main }}
                          />
                        </Stack>
                      </Stack>
                    </Box>
                  </Box>
                </Grid>

                <Grid size={12}>
                  <Divider sx={{ my: 2 }} />
                </Grid>

                {/* Action Buttons */}
                <Grid size={12}>
                  <Stack direction="row" spacing={1.5} justifyContent="left" flexWrap="wrap">
                    {order.status === ORDER_STATUS.COMPLETED ? (
                      // Chỉ hiển thị button "In" khi đơn hàng hoàn thành
                      <Button
                        variant="contained"
                        sx={{ bgcolor: 'secondary.main', '&:hover': { bgcolor: 'secondary.dark' } }}
                        startIcon={<DocumentText />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrint();
                        }}
                        size="medium"
                      >
                        In
                      </Button>
                    ) : order.status === ORDER_STATUS.DEBT ? (
                      // Khi status là "Còn công nợ" - chỉ hiển thị "Lập phiếu thu" và "In"
                      <>
                        <Button
                          variant="contained"
                          sx={{ bgcolor: 'primary.main' }}
                          startIcon={<DocumentText />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCreatePayment();
                          }}
                          size="medium"
                        >
                          Lập phiếu thu
                        </Button>
                        <Button
                          variant="contained"
                          sx={{ bgcolor: 'secondary.main', '&:hover': { bgcolor: 'secondary.dark' } }}
                          startIcon={<DocumentText />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrint();
                          }}
                          size="medium"
                        >
                          In
                        </Button>
                      </>
                    ) : (
                      // Hiển thị tất cả buttons cho các trạng thái khác
                      <>
                        {/* Lập phiếu thu - chỉ hiển thị khi đơn hàng đang giao hàng */}
                        {order.status === ORDER_STATUS.DELIVERING && (
                          <Button
                            variant="contained"
                            sx={{ bgcolor: 'primary.main' }}
                            startIcon={<DocumentText />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCreatePayment();
                            }}
                            size="medium"
                          >
                            Lập phiếu thu
                          </Button>
                        )}
                        {order.status !== ORDER_STATUS.DELIVERING && (
                          <Button
                            variant="contained"
                            sx={{
                              bgcolor: 'info.main',
                              '&:hover': {
                                bgcolor: 'info.dark',
                              },
                            }}
                            startIcon={<Save2 />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSavePromotionNotes();
                            }}
                            disabled={isSavingNotes}
                            size="medium"
                          >
                            Lưu
                          </Button>
                        )}
                        {order.status !== ORDER_STATUS.DELIVERING && (
                          <Button
                            variant="contained"
                            sx={{ bgcolor: 'primary.main' }}
                            startIcon={<Edit />}
                            size="medium"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleProcessOrder();
                            }}
                          >
                            Xử lý đơn hàng
                          </Button>
                        )}
                        <Button
                          variant="contained"
                          sx={{ bgcolor: 'secondary.main', '&:hover': { bgcolor: 'secondary.dark' } }}
                          startIcon={<DocumentText />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrint();
                          }}
                          size="medium"
                        >
                          In
                        </Button>
                        <Button
                          variant="contained"
                          color="error"
                          startIcon={<CloseCircle />}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowCancelConfirm(true);
                          }}
                          size="medium"
                        >
                          Hủy bỏ
                        </Button>
                      </>
                    )}
                  </Stack>
                </Grid>
              </Grid>

              {/* Hidden Print Template */}
              <Box sx={{ display: 'none' }}>
                <div ref={printRef}>
                  <PrintOrderTemplate order={order} />
                </div>
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>

      {/* Fund Dialog */}
      {fundDialogOpen && (
        <FundDialog
          open={fundDialogOpen}
          onClose={handleFundDialogClose}
          type="receipt"
          orderData={order}
        />
      )}

      {/* Cancel Order Confirmation Dialog */}
      <Dialog
        open={showCancelConfirm}
        onClose={() => !isCancelling && setShowCancelConfirm(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            <CloseCircle size={24} variant="Bold" color={theme.palette.error.main} />
            <Typography variant="h5">Xác nhận hủy đơn hàng</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Bạn có chắc chắn muốn hủy đơn hàng <strong>{order.code}</strong>?
            <br />
            Hành động này không thể hoàn tác.
          </DialogContentText>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Lý do hủy (tùy chọn)"
            placeholder="Nhập lý do hủy đơn hàng..."
            value={cancelNotes}
            onChange={(e) => setCancelNotes(e.target.value)}
            disabled={isCancelling}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => {
              setShowCancelConfirm(false);
              setCancelNotes('');
            }}
            disabled={isCancelling}
            variant="outlined"
          >
            Đóng
          </Button>
          <Button
            onClick={handleCancelOrder}
            color="error"
            variant="contained"
            disabled={isCancelling}
            startIcon={<CloseCircle />}
          >
            {isCancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

OrderTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  selected: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
  onClick: PropTypes.func.isRequired,
  expanded: PropTypes.bool,
  order: PropTypes.object.isRequired,
  onRefresh: PropTypes.func
};
