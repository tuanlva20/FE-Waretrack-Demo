import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { forwardRef } from 'react';

// Material-UI
import {
    Box,
    Divider,
    Grid,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';

// Utils
const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(value);
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: vi });
};

const formatDateShort = (dateString) => {
  if (!dateString) return '';
  return format(new Date(dateString), 'dd/MM/yyyy', { locale: vi });
};

// ==============================|| DELIVERY PRINT TEMPLATE ||============================== //

const DeliveryPrintTemplate = forwardRef(({ data, templateType = 'standard' }, ref) => {
  const { company, delivery, orders, summary } = data;

  // Standard Template - Phiếu giao hàng chuẩn
  const StandardTemplate = () => (
    <Box>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 3 }}>
        {company.logo && (
          <Box 
            component="img" 
            src={company.logo} 
            alt={company.name}
            sx={{ height: 60, mb: 1 }}
          />
        )}
        <Typography variant="h6" fontWeight="bold">
          {company.name}
        </Typography>
        <Typography variant="body2">
          {company.address}
        </Typography>
        <Typography variant="body2">
          ĐT: {company.phone} - Email: {company.email}
        </Typography>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Title */}
      <Typography variant="h4" textAlign="center" fontWeight="bold" sx={{ mb: 3 }}>
        PHIẾU GIAO HÀNG
      </Typography>

      {/* Delivery Info */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6}>
          <Typography variant="body2">
            <strong>Mã phiếu:</strong> {delivery.code}
          </Typography>
          <Typography variant="body2">
            <strong>Ngày giao:</strong> {formatDate(delivery.deliveryDate)}
          </Typography>
          <Typography variant="body2">
            <strong>Trạng thái:</strong> {delivery.status}
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="body2">
            <strong>Nhân viên giao:</strong> {delivery.employee.fullName}
          </Typography>
          <Typography variant="body2">
            <strong>Mã NV:</strong> {delivery.employee.code}
          </Typography>
          <Typography variant="body2">
            <strong>SĐT:</strong> {delivery.employee.phone}
          </Typography>
        </Grid>
      </Grid>

      <Divider sx={{ mb: 2 }} />

      {/* Orders List */}
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
        DANH SÁCH ĐỠN HÀNG ({orders.length} đơn)
      </Typography>

      {orders.map((order, index) => (
        <Box key={order.orderCode} sx={{ mb: 3, pageBreakInside: 'avoid' }}>
          {/* Order Header */}
          <Box sx={{ bgcolor: 'grey.100', p: 1, mb: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2">
                  <strong>Đơn {index + 1}:</strong> {order.orderCode}
                </Typography>
                <Typography variant="body2">
                  <strong>Khách hàng:</strong> {order.customer.name}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2">
                  <strong>SĐT:</strong> {order.customer.phone}
                </Typography>
                <Typography variant="body2">
                  <strong>Địa chỉ:</strong> {order.customer.address}
                </Typography>
              </Grid>
            </Grid>
          </Box>

          {/* Order Items */}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width={40}><strong>STT</strong></TableCell>
                  <TableCell><strong>Mã hàng</strong></TableCell>
                  <TableCell><strong>Tên hàng</strong></TableCell>
                  <TableCell align="center"><strong>SL</strong></TableCell>
                  <TableCell><strong>ĐVT</strong></TableCell>
                  <TableCell align="right"><strong>Đơn giá</strong></TableCell>
                  <TableCell align="right"><strong>Thành tiền</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.sequence}>
                    <TableCell>{item.sequence}</TableCell>
                    <TableCell>{item.goodsCode}</TableCell>
                    <TableCell>{item.goodsName}</TableCell>
                    <TableCell align="center">{item.quantity}</TableCell>
                    <TableCell>{item.unitName}</TableCell>
                    <TableCell align="right">{formatCurrency(item.salePrice)}</TableCell>
                    <TableCell align="right">{formatCurrency(item.totalPrice)}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={5} align="right"><strong>Tổng cộng:</strong></TableCell>
                  <TableCell colSpan={2} align="right">
                    <strong>{formatCurrency(order.finalAmount)}</strong>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          {order.notes && (
            <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
              <strong>Ghi chú:</strong> {order.notes}
            </Typography>
          )}
        </Box>
      ))}

      <Divider sx={{ my: 2 }} />

      {/* Summary */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
          TỔNG HỢP HÀNG HÓA
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={40}><strong>STT</strong></TableCell>
                <TableCell><strong>Mã hàng</strong></TableCell>
                <TableCell><strong>Tên hàng</strong></TableCell>
                <TableCell align="center"><strong>Tổng SL</strong></TableCell>
                <TableCell><strong>ĐVT</strong></TableCell>
                <TableCell align="center"><strong>Số đơn</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {summary.itemsSummary.map((item, index) => (
                <TableRow key={item.goodsCode}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{item.goodsCode}</TableCell>
                  <TableCell>{item.goodsName}</TableCell>
                  <TableCell align="center"><strong>{item.totalQuantity}</strong></TableCell>
                  <TableCell>{item.unitName}</TableCell>
                  <TableCell align="center">{item.ordersCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Grand Total */}
      <Box sx={{ bgcolor: 'grey.100', p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body1">
              <strong>Tổng số đơn:</strong> {summary.totalOrders}
            </Typography>
            <Typography variant="body1">
              <strong>Tổng số sản phẩm:</strong> {summary.totalItems}
            </Typography>
          </Grid>
          <Grid item xs={6} textAlign="right">
            <Typography variant="body1">
              <strong>Tổng số lượng:</strong> {summary.totalQuantity}
            </Typography>
            <Typography variant="h6" color="primary">
              <strong>Tổng tiền:</strong> {formatCurrency(summary.finalAmount)}
            </Typography>
          </Grid>
        </Grid>
      </Box>

      {/* Signatures */}
      <Grid container spacing={4} sx={{ mt: 4 }}>
        <Grid item xs={6} textAlign="center">
          <Typography variant="body2" fontWeight="bold">
            Người lập phiếu
          </Typography>
          <Typography variant="caption">
            ({delivery.createdBy?.fullName})
          </Typography>
          <Box sx={{ height: 80 }} />
          <Typography variant="body2">
            ................................
          </Typography>
        </Grid>
        <Grid item xs={6} textAlign="center">
          <Typography variant="body2" fontWeight="bold">
            Nhân viên giao hàng
          </Typography>
          <Typography variant="caption">
            ({delivery.employee.fullName})
          </Typography>
          <Box sx={{ height: 80 }} />
          <Typography variant="body2">
            ................................
          </Typography>
        </Grid>
      </Grid>

      {/* Footer */}
      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          In lúc: {formatDate(new Date().toISOString())}
        </Typography>
      </Box>
    </Box>
  );

  // Compact Template - Phiếu gọn
  const CompactTemplate = () => (
    <Box>
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">
          PHIẾU GIAO HÀNG
        </Typography>
        <Typography variant="body2">
          {company.name} - ĐT: {company.phone}
        </Typography>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Grid container spacing={1} sx={{ mb: 2 }}>
        <Grid item xs={6}>
          <Typography variant="body2"><strong>Mã:</strong> {delivery.code}</Typography>
          <Typography variant="body2"><strong>Ngày:</strong> {formatDateShort(delivery.deliveryDate)}</Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="body2"><strong>NV:</strong> {delivery.employee.fullName}</Typography>
          <Typography variant="body2"><strong>SĐT:</strong> {delivery.employee.phone}</Typography>
        </Grid>
      </Grid>

      {orders.map((order, idx) => (
        <Box key={order.orderCode} sx={{ mb: 2, border: 1, borderColor: 'divider', p: 1 }}>
          <Typography variant="body2" fontWeight="bold">
            {idx + 1}. {order.orderCode} - {order.customer.name}
          </Typography>
          <Typography variant="caption" display="block">
            {order.customer.address} - {order.customer.phone}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            <strong>{order.items.length} mặt hàng - {formatCurrency(order.finalAmount)}</strong>
          </Typography>
        </Box>
      ))}

      <Box sx={{ bgcolor: 'grey.100', p: 1, textAlign: 'center' }}>
        <Typography variant="h6">
          Tổng: {summary.totalOrders} đơn - {formatCurrency(summary.finalAmount)}
        </Typography>
      </Box>
    </Box>
  );

  // Detailed Template - Phiếu chi tiết đầy đủ
  const DetailedTemplate = () => (
    <Box>
      <StandardTemplate />
      
      {/* Additional Details Section */}
      <Box sx={{ mt: 4, pageBreakBefore: 'always' }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
          PHỤ LỤC - CHI TIẾT TỪNG ĐƠN HÀNG
        </Typography>
        
        {orders.map((order, index) => (
          <Box key={order.orderCode} sx={{ mb: 4, pageBreakInside: 'avoid' }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              ĐƠN {index + 1}: {order.orderCode}
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12}>
                <Typography variant="body2"><strong>Khách hàng:</strong> {order.customer.name} ({order.customer.code})</Typography>
                <Typography variant="body2"><strong>Điện thoại:</strong> {order.customer.phone}</Typography>
                <Typography variant="body2"><strong>Địa chỉ:</strong> {order.customer.address}</Typography>
                <Typography variant="body2">
                  <strong>Khu vực:</strong> {order.customer.ward}, {order.customer.district}, {order.customer.province}
                </Typography>
                <Typography variant="body2"><strong>Thanh toán:</strong> {order.paymentMethod}</Typography>
              </Grid>
            </Grid>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>STT</strong></TableCell>
                    <TableCell><strong>Mã hàng</strong></TableCell>
                    <TableCell><strong>Tên hàng</strong></TableCell>
                    <TableCell align="center"><strong>SL</strong></TableCell>
                    <TableCell><strong>ĐVT</strong></TableCell>
                    <TableCell align="right"><strong>Đơn giá</strong></TableCell>
                    <TableCell align="right"><strong>Giá bán</strong></TableCell>
                    <TableCell align="right"><strong>Thành tiền</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item.sequence}>
                      <TableCell>{item.sequence}</TableCell>
                      <TableCell>{item.goodsCode}</TableCell>
                      <TableCell>{item.goodsName}</TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell>{item.unitName}</TableCell>
                      <TableCell align="right">{formatCurrency(item.unitPrice)}</TableCell>
                      <TableCell align="right">{formatCurrency(item.salePrice)}</TableCell>
                      <TableCell align="right">{formatCurrency(item.totalPrice)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={7} align="right"><strong>Tổng tiền hàng:</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(order.totalAmount)}</strong></TableCell>
                  </TableRow>
                  {order.discountAmount > 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="right"><strong>Giảm giá:</strong></TableCell>
                      <TableCell align="right"><strong>-{formatCurrency(order.discountAmount)}</strong></TableCell>
                    </TableRow>
                  )}
                  <TableRow>
                    <TableCell colSpan={7} align="right"><strong>Thành tiền:</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(order.finalAmount)}</strong></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            {order.notes && (
              <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.50' }}>
                <Typography variant="body2">
                  <strong>Ghi chú:</strong> {order.notes}
                </Typography>
              </Box>
            )}

            <Box sx={{ mt: 2, border: 1, borderColor: 'divider', p: 1 }}>
              <Typography variant="body2">
                <strong>Trạng thái giao hàng:</strong> {order.deliveryStatus}
              </Typography>
              <Stack direction="row" spacing={4} sx={{ mt: 2 }}>
                <Box sx={{ flex: 1, textAlign: 'center' }}>
                  <Typography variant="caption">Chữ ký khách hàng</Typography>
                  <Box sx={{ height: 60, border: 1, borderColor: 'divider', mt: 1 }} />
                </Box>
                <Box sx={{ flex: 1, textAlign: 'center' }}>
                  <Typography variant="caption">Chữ ký NV giao hàng</Typography>
                  <Box sx={{ height: 60, border: 1, borderColor: 'divider', mt: 1 }} />
                </Box>
              </Stack>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );

  // Render template based on type
  const renderTemplate = () => {
    switch (templateType) {
      case 'compact':
        return <CompactTemplate />;
      case 'detailed':
        return <DetailedTemplate />;
      default:
        return <StandardTemplate />;
    }
  };

  return (
    <Box ref={ref} sx={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
      {renderTemplate()}
    </Box>
  );
});

DeliveryPrintTemplate.displayName = 'DeliveryPrintTemplate';

export default DeliveryPrintTemplate;
