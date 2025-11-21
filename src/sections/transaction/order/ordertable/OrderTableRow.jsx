import PropTypes from 'prop-types';
import React, { useState } from 'react';

// material-ui
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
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
import { ORDER_STATUS_COLORS } from 'types/order';
import PrintOrderTemplate from '../PrintOrderTemplate';

// assets
import { Calendar, CloseCircle, DocumentText, Edit, Save2 } from 'iconsax-reactjs';
import { useReactToPrint } from 'react-to-print';

// ==============================|| ORDER TABLE ROW ||============================== //

export default function OrderTableRow({ row, index, selected, onSelect, onClick, expanded, order, onRefresh }) {
  const theme = useTheme();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [editedNotes, setEditedNotes] = useState(order?.notes || '');
  const [promotionNotes, setPromotionNotes] = useState(order?.promotionNotes || '');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [selectedReceiver, setSelectedReceiver] = useState(
    order?.receiver ? { label: `${order.receiver.name} (${order.receiver.phone || order.customer?.phone || ''})`, ...order.receiver } : null
  );
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(order?.expectedDeliveryDate ? dayjs(order.expectedDeliveryDate) : null);
  const printRef = React.useRef();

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
    // Open OrderDialog in new tab with order data
    const orderData = encodeURIComponent(JSON.stringify(order));
    window.open(`/transaction/order/edit/${order.id}?data=${orderData}`, '_blank');
  };

  const handleCreatePayment = () => {
    // TODO: Open payment dialog with order data
    console.log('Create payment for order:', order.id);
    // This should open your existing payment dialog component
  };

  const handleCancelOrder = async () => {
    if (window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) {
      try {
        // TODO: Call API to cancel order
        // await cancelOrder(order.id);
        console.log('Cancel order:', order.id);
        onRefresh();
      } catch (error) {
        console.error('Error canceling order:', error);
      }
    }
  };

  const handleSavePromotionNotes = async () => {
    try {
      setIsSavingNotes(true);
      // TODO: Call API to update promotion notes
      // await updateOrderPromotionNotes(order.id, promotionNotes);
      console.log('Update promotion notes for order:', order.id, promotionNotes);
      onRefresh();
    } catch (error) {
      console.error('Error updating promotion notes:', error);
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
              {/* Form-style Layout - 2 Column */}
              <Grid container spacing={3}>
                {/* Row 1 - Left Column */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Stack spacing={2}>
                    {/* Order Code */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Mã đặt hàng
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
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
                    {/* Receiver */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Người đặt hàng
                      </Typography>
                      <Autocomplete
                        fullWidth
                        sx={{ maxWidth: '51%' }}
                        disablePortal
                        id="receiver-autocomplete"
                        options={[]}
                        value={selectedReceiver}
                        onChange={(event, newValue) => setSelectedReceiver(newValue)}
                        renderInput={(params) => (
                          <TextField 
                            {...params} 
                            placeholder="Chọn người đặt hàng" 
                            size="small"
                            InputProps={{
                              ...params.InputProps,
                              sx: { minHeight: '42px' }
                            }}
                          />
                        )}
                      />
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

                {/* Row 1 - Right Column */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Stack spacing={2}>
                    {/* Status */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Trạng thái
                      </Typography>
                      <Chip
                        label={order.status}
                        color={ORDER_STATUS_COLORS[order.status] || 'default'}
                        size="small"
                        sx={{ fontWeight: 500 }}
                      />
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

                {/* Row 2 - Full Width */}
                <Grid size={12}>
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
                          sx={{ maxWidth: '25%' }}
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

                {/* Promotion Notes TextField */}
                <Grid size={12}>
                  <TextField
                    id="outlined-multiline-static"
                    label="Ghi chú"
                    multiline
                    rows={3}
                    value={promotionNotes}
                    onChange={(e) => setPromotionNotes(e.target.value)}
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

                {/* Promotion Notes */}
                {order.promotionNotes && (
                  <Grid size={12}>
                    <Stack direction="row" spacing={1} alignItems="flex-start">
                      <Typography variant="body2" sx={{ minWidth: 120, fontWeight: 500, color: 'error.main' }}>
                        📢 Khuyến mại:
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'error.main', whiteSpace: 'pre-wrap' }}>
                        {order.promotionNotes}
                      </Typography>
                    </Stack>
                  </Grid>
                )}

                <Grid size={12}>
                  <Divider sx={{ my: 2 }} />
                </Grid>

                {/* Action Buttons */}
                <Grid size={12}>
                  <Stack direction="row" spacing={1.5} justifyContent="left" flexWrap="wrap">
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
                      }}
                      size="medium"
                    >
                      Hủy bỏ
                    </Button>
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
