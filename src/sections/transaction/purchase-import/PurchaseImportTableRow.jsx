import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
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
import PurchaseImportStatusChip from 'components/PurchaseImportStatusChip';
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
  const [supplierDetail, setSupplierDetail] = useState(null);
  const [loadingSupplier, setLoadingSupplier] = useState(false);

  const handleToggle = () => {
    setOpen(!open);
  };

  // Fetch supplier detail when row is expanded
  useEffect(() => {
    if (open && row.supplierId && !supplierDetail) {
      const fetchSupplierDetail = async () => {
        setLoadingSupplier(true);
        try {
          const detail = await getSupplierDetail(row.supplierId);
          setSupplierDetail(detail);
        } catch (error) {
          console.error('Error fetching supplier detail:', error);
        } finally {
          setLoadingSupplier(false);
        }
      };
      
      fetchSupplierDetail();
    }
  }, [open, row.supplierId, supplierDetail]);

  return (
    <>
      {/* Main Row */}
      <TableRow
        hover
        onClick={handleToggle}
        sx={{
          bgcolor: index % 2 === 0 ? 'background.paper' : 'grey.50',
          '& > *': { borderBottom: 'unset' },
          cursor: 'pointer',
          '&:hover': {
            bgcolor: 'action.hover'
          }
        }}
      >
        {/* Expand Icon */}
        <TableCell sx={{ width: 50 }}>
          <IconButton 
            size="small" 
            onClick={(e) => {
              e.stopPropagation();
              handleToggle();
            }}
          >
            {open ? <ArrowUp2 size={18} /> : <ArrowDown2 size={18} />}
          </IconButton>
        </TableCell>

        {/* Checkbox */}
        <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={isSelected}
            onChange={(e) => onSelect(row.id, e.target.checked)}
            size="small"
          />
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
            {new Date(row.createdAt).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Typography>
        </TableCell>

        {/* CompletedAt Date */}
        <TableCell>
          <Typography variant="body2">
            {row.completedAt ? new Date(row.completedAt).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }) : ''}
          </Typography>
        </TableCell>

        {/* completedBy */}
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {row.completedBy}
          </Typography>
        </TableCell>

        {/* Supplier */}
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {row.supplierName}
          </Typography>
        </TableCell>

        {/* Total Amount */}
        <TableCell align="right">
          <NumericFormat
            value={row.totalAmount}
            displayType="text"
            thousandSeparator=","
            decimalScale={0}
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
          <PurchaseImportStatusChip status={row.status} />
        </TableCell>

        {/* Actions */}
        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
            <Tooltip title="Xem">
              <IconButton size="small" color="primary" onClick={() => onView(row)}>
                <Eye size={18} />
              </IconButton>
            </Tooltip>
            {row.status === 'Phiếu tạm' && (
              <>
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
            <Box sx={{ 
              margin: 1,
              p: 1
            }}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
                Chi tiết sản phẩm ({row.items?.length || 0} mặt hàng)
              </Typography>
              <Table size="small" sx={{ bgcolor: 'background.paper', borderRadius: 1, overflow: 'hidden' }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'primary.lighter' }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>STT</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Mã hàng</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Tên hàng</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>ĐVT</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Số lượng</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Đơn giá</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Giảm giá</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Thành tiền</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {row.items && row.items.length > 0 ? (
                    row.items.map((item, idx) => (
                      <TableRow 
                        key={item.id || idx}
                        sx={{ 
                          '&:nth-of-type(odd)': { bgcolor: 'grey.50' },
                          '&:hover': { bgcolor: 'action.hover' }
                        }}
                      >
                        <TableCell sx={{ fontSize: '0.875rem' }}>{idx + 1}</TableCell>
                        <TableCell sx={{ fontSize: '0.875rem', fontWeight: 500}}>
                          {item.goodsCode}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>{item.goodsName}</TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>{item.unitName}</TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
                          {item.quantity}
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.875rem' }}>
                          <NumericFormat
                            value={item.unitPrice}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                            suffix=" đ"
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.875rem' }}>
                          <NumericFormat
                            value={item.discount}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                            suffix=" đ"
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'primary.main' }}>
                          <NumericFormat
                            value={item.amount}
                            displayType="text"
                            thousandSeparator=","
                            decimalScale={0}
                            suffix=" đ"
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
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
