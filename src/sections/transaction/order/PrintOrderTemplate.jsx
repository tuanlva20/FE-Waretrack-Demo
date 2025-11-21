import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

// third-party
import { NumericFormat } from 'react-number-format';

// ==============================|| PRINT ORDER TEMPLATE ||============================== //

export default function PrintOrderTemplate({ order, companyInfo }) {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalQuantity = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const totalAmount = order.items?.reduce((sum, item) => sum + item.totalPrice, 0) || 0;
  const finalTotal = totalAmount - (order.discountAmount || 0);

  return (
    <Box sx={{ p: 4, bgcolor: 'white', color: 'black' }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        {/* Company Logo & Info */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {companyInfo?.name || 'CÔNG TY TNHH MTV THƯƠNG MẠI HÀ TIÊN GIA LAI'}
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>Add:</strong> {companyInfo?.address || '62/1 Lạc Long Quân, Phường An Phú, Tỉnh Gia Lai, Việt Nam'}
          </Typography>
          <Typography variant="body2">
            <strong>Tel:</strong> {companyInfo?.phone || '0905.918.515 - 090.777.4468'}
          </Typography>
        </Box>
      </Stack>

      {/* Title */}
      <Typography variant="h3" align="center" sx={{ fontWeight: 700, mb: 3 }}>
        ĐƠN ĐẶT HÀNG
      </Typography>

      {/* Order Info Grid */}
      <Box sx={{ mb: 3 }}>
        <Stack spacing={1}>
          <Stack direction="row" spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">
                <strong>Khách hàng:</strong> {order.customer?.name || 'N/A'}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" align="right">
                <strong>Ngày:</strong> {formatDate(order.createdAt)}
              </Typography>
            </Box>
          </Stack>
          
          <Stack direction="row" spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">
                <strong>Địa chỉ:</strong> {order.customer?.address || order.deliveryAddress || 'N/A'}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" align="right">
                <strong>Số:</strong> {order.code}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">
                <strong>SĐT:</strong> {order.customer?.phone || 'N/A'}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" align="right">
                <strong>CCCD:</strong> {order.customer?.idNumber || ''}
              </Typography>
            </Box>
          </Stack>

          <Typography variant="body2">
            <strong>NV Order:</strong> {order.creator?.name || 'N/A'}
          </Typography>

          {order.notes && (
            <Typography variant="body2">
              <strong>Ghi Chú:</strong> {order.notes}
            </Typography>
          )}
        </Stack>
      </Box>

      {/* Delivery Note */}
      {order.deliveryNotes && (
        <Box sx={{ mb: 2, p: 1, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'grey.50' }}>
          <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
            {order.deliveryNotes}
          </Typography>
        </Box>
      )}

      <Divider sx={{ mb: 2 }} />

      {/* Items Table */}
      <Table size="small" sx={{ mb: 2, '& td, & th': { border: 1, borderColor: 'black', p: 0.75 } }}>
        <TableHead>
          <TableRow>
            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'grey.100' }}>STT</TableCell>
            <TableCell sx={{ fontWeight: 700, bgcolor: 'grey.100' }}>Tên hàng</TableCell>
            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'grey.100' }}>ĐVT</TableCell>
            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'grey.100' }}>SL</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700, bgcolor: 'grey.100' }}>Đơn giá</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700, bgcolor: 'grey.100' }}>Thành tiền</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {order.items?.map((item, index) => (
            <TableRow key={index}>
              <TableCell align="center">{index + 1}</TableCell>
              <TableCell>
                {item.goodsName}
                {item.isPromotion && (
                  <Typography component="span" variant="caption" sx={{ ml: 1, color: 'warning.main', fontWeight: 600 }}>
                    (KM)
                  </Typography>
                )}
              </TableCell>
              <TableCell align="center">{item.unit || 'Thùng'}</TableCell>
              <TableCell align="center">{item.quantity}</TableCell>
              <TableCell align="right">
                <NumericFormat
                  value={item.salePrice || item.unitPrice}
                  displayType="text"
                  thousandSeparator=","
                />
              </TableCell>
              <TableCell align="right">
                <NumericFormat
                  value={item.totalPrice}
                  displayType="text"
                  thousandSeparator=","
                />
              </TableCell>
            </TableRow>
          ))}
          
          {/* Summary Rows */}
          <TableRow>
            <TableCell colSpan={5} align="right" sx={{ fontWeight: 700 }}>Tổng cộng:</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700 }}>
              <NumericFormat
                value={totalAmount}
                displayType="text"
                thousandSeparator=","
              />
            </TableCell>
          </TableRow>
          
          {order.discountAmount > 0 && (
            <TableRow>
              <TableCell colSpan={5} align="right" sx={{ fontWeight: 700 }}>Chiết khấu:</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                <NumericFormat
                  value={order.discountAmount}
                  displayType="text"
                  thousandSeparator=","
                />
              </TableCell>
            </TableRow>
          )}
          
          <TableRow>
            <TableCell colSpan={5} align="right" sx={{ fontWeight: 700 }}>Tổng đơn hàng:</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
              <NumericFormat
                value={finalTotal}
                displayType="text"
                thousandSeparator=","
              />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      {/* Promotion Notes */}
      {order.promotionNotes && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Ghi Chú:</Typography>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {order.promotionNotes}
          </Typography>
        </Box>
      )}

      {/* Signatures */}
      <Stack direction="row" justifyContent="space-between" sx={{ mt: 4, pt: 2 }}>
        <Box sx={{ textAlign: 'center', minWidth: 200 }}>
          <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
            Nhà Phân Phối
          </Typography>
          <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
            (Ký, họ tên)
          </Typography>
        </Box>
        
        <Box sx={{ textAlign: 'center', minWidth: 200 }}>
          <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
            Người nhận Hàng
          </Typography>
          <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
            (Ký, họ tên)
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

PrintOrderTemplate.propTypes = {
  order: PropTypes.object.isRequired,
  companyInfo: PropTypes.object
};
