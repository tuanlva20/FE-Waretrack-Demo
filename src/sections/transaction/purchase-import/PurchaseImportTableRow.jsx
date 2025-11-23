import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// third-party
import { NumericFormat } from 'react-number-format';

// project-imports
import { PurchaseImportStatusColors } from 'types/purchaseImport';

// assets
import { ArrowDown2, ArrowUp2, Edit2, Eye, Trash } from 'iconsax-reactjs';

// ==============================|| PURCHASE IMPORT TABLE ROW ||============================== //

export default function PurchaseImportTableRow({ 
  row, 
  index, 
  isSelected, 
  onSelect, 
  onView, 
  onEdit, 
  onDelete 
}) {
  const [open, setOpen] = useState(false);

  const handleToggle = () => {
    setOpen(!open);
  };

  return (
    <>
      {/* Main Row */}
      <TableRow
        hover
        sx={{
          bgcolor: index % 2 === 0 ? 'background.paper' : 'grey.50',
          '& > *': { borderBottom: 'unset' }
        }}
      >
        {/* Expand Icon */}
        <TableCell sx={{ width: 50 }}>
          <IconButton size="small" onClick={handleToggle}>
            {open ? <ArrowUp2 size={18} /> : <ArrowDown2 size={18} />}
          </IconButton>
        </TableCell>

        {/* Checkbox */}
        <TableCell padding="checkbox">
          <Checkbox
            checked={isSelected}
            onChange={(e) => onSelect(row.id, e.target.checked)}
          />
        </TableCell>

        {/* Favorite */}
        <TableCell sx={{ width: 50 }}>
          {/* Star icon placeholder */}
        </TableCell>

        {/* Code */}
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {row.code}
          </Typography>
        </TableCell>

        {/* Import Date */}
        <TableCell>
          <Typography variant="body2">
            {new Date(row.importDate).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Typography>
        </TableCell>

        {/* Created Date */}
        <TableCell>
          <Typography variant="body2">
            {new Date(row.createdAt).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Typography>
        </TableCell>

        {/* Supplier */}
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {row.supplierName}
          </Typography>
        </TableCell>

        {/* Imported By */}
        <TableCell>
          <Typography variant="body2">
            {row.importedBy || 'N/A'}
          </Typography>
        </TableCell>

        {/* Total Amount */}
        <TableCell align="right">
          <NumericFormat
            value={row.totalAmount}
            displayType="text"
            thousandSeparator=","
            decimalScale={2}
            fixedDecimalScale
            style={{ fontWeight: 600 }}
          />
        </TableCell>

        {/* Total Items */}
        <TableCell align="right">
          <Typography variant="body2">{row.totalItems}</Typography>
        </TableCell>

        {/* Status */}
        <TableCell>
          <Chip
            label={row.status}
            color={PurchaseImportStatusColors[row.status]}
            size="small"
            variant="outlined"
          />
        </TableCell>

        {/* Actions */}
        <TableCell align="right">
          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
            <Tooltip title="Xem">
              <IconButton size="small" color="primary" onClick={() => onView(row)}>
                <Eye size={18} />
              </IconButton>
            </Tooltip>
            {row.status === 'Phiếu tạm' && (
              <>
                <Tooltip title="Chỉnh sửa">
                  <IconButton size="small" color="info" onClick={() => onEdit(row)}>
                    <Edit2 size={18} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Xóa">
                  <IconButton size="small" color="error" onClick={() => onDelete(row)}>
                    <Trash size={18} />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Stack>
        </TableCell>
      </TableRow>

      {/* Expandable Row - Items Detail */}
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={12}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <Typography variant="h6" gutterBottom>
                Chi tiết sản phẩm
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.100' }}>
                    <TableCell>STT</TableCell>
                    <TableCell>Mã hàng</TableCell>
                    <TableCell>Tên hàng</TableCell>
                    <TableCell>ĐVT</TableCell>
                    <TableCell align="right">Số lượng</TableCell>
                    <TableCell align="right">Đơn giá</TableCell>
                    <TableCell align="right">Giảm giá</TableCell>
                    <TableCell align="right">Thành tiền</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {row.items && row.items.length > 0 ? (
                    row.items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{item.goodsCode}</TableCell>
                        <TableCell>{item.goodsName}</TableCell>
                        <TableCell>{item.unitName}</TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">
                          <NumericFormat
                            value={item.unitPrice}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <NumericFormat
                            value={item.discount}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <NumericFormat
                            value={item.amount}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                            style={{ fontWeight: 600 }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Typography variant="body2" color="text.secondary">
                          Không có sản phẩm
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

PurchaseImportTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  isSelected: PropTypes.bool,
  onSelect: PropTypes.func,
  onView: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func
};
