import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project-imports
import { formatCurrency } from 'api/fund';
import MainCard from 'components/MainCard';
import { TRANSACTION_TYPE_LABELS } from 'types/fund';

// assets
import { Edit2, Eye, Star, Trash } from 'iconsax-reactjs';

// utils
import { format } from 'date-fns';

// ==============================|| FUND TABLE ||============================== //

export default function FundTable({
  data = [],
  pagination,
  loading,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onView,
  onDelete,
  onFavorite
}) {
  const [selectedRows, setSelectedRows] = useState([]);

  // Calculate STT
  const calculateSTT = useCallback(
    (rowIndex) => {
      const currentPage = pagination?.page || 1;
      const pageSize = pagination?.pageSize || 20;
      return (currentPage - 1) * pageSize + rowIndex + 1;
    },
    [pagination]
  );

  // Handle select all
  const handleSelectAll = useCallback(
    (event) => {
      if (event.target.checked) {
        const allIds = data.map((row) => row.id);
        setSelectedRows(allIds);
      } else {
        setSelectedRows([]);
      }
    },
    [data]
  );

  // Handle select row
  const handleSelectRow = useCallback((id) => {
    setSelectedRows((prev) => {
      if (prev.includes(id)) {
        return prev.filter((rowId) => rowId !== id);
      }
      return [...prev, id];
    });
  }, []);

  // Check if all rows selected
  const isAllSelected = useMemo(() => {
    return data.length > 0 && selectedRows.length === data.length;
  }, [data.length, selectedRows.length]);

  // Check if some rows selected
  const isSomeSelected = useMemo(() => {
    return selectedRows.length > 0 && selectedRows.length < data.length;
  }, [data.length, selectedRows.length]);

  // Handle page change
  const handleChangePage = useCallback(
    (event, newPage) => {
      onPageChange(newPage + 1); // Convert 0-based to 1-based
      setSelectedRows([]);
    },
    [onPageChange]
  );

  // Handle rows per page change
  const handleChangeRowsPerPage = useCallback(
    (event) => {
      onPageSizeChange(parseInt(event.target.value, 10));
      setSelectedRows([]);
    },
    [onPageSizeChange]
  );

  // Format date
  const formatDate = useCallback((dateString) => {
    if (!dateString) return '';
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm');
    } catch (error) {
      return dateString;
    }
  }, []);

  // Get transaction type color
  const getTransactionTypeColor = useCallback((type) => {
    return type === 'receipt' ? 'success' : 'error';
  }, []);

  return (
    <MainCard content={false}>
      <TableContainer>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" sx={{ pl: 3 }}>
                <Checkbox
                  checked={isAllSelected}
                  indeterminate={isSomeSelected}
                  onChange={handleSelectAll}
                  disabled={loading}
                />
              </TableCell>
              <TableCell>
                <IconButton size="small" disabled>
                  <Star size={18} />
                </IconButton>
              </TableCell>
              <TableCell>STT</TableCell>
              <TableCell>Mã phiếu</TableCell>
              <TableCell>Thời gian</TableCell>
              <TableCell>Loại thu chi</TableCell>
              <TableCell align="right">Giá trị</TableCell>
              <TableCell>Người nộp/nhận</TableCell>
              <TableCell>Nhân viên</TableCell>
              <TableCell align="center">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 3 }}>
                  <Typography variant="body2">Đang tải dữ liệu...</Typography>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Không có dữ liệu
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, index) => (
                <TableRow
                  key={row.id}
                  hover
                  selected={selectedRows.includes(row.id)}
                  sx={{
                    '&:hover': { cursor: 'pointer' },
                    '& .action-buttons': {
                      opacity: 0,
                      transition: 'opacity 0.2s'
                    },
                    '&:hover .action-buttons': {
                      opacity: 1
                    }
                  }}
                >
                  <TableCell padding="checkbox" sx={{ pl: 3 }}>
                    <Checkbox
                      checked={selectedRows.includes(row.id)}
                      onChange={() => handleSelectRow(row.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => onFavorite && onFavorite(row.id)}
                      sx={{ color: 'warning.main' }}
                    >
                      <Star size={18} variant={row.isFavorite ? 'Bold' : 'Linear'} />
                    </IconButton>
                  </TableCell>
                  <TableCell>{calculateSTT(index)}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {row.code}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatDate(row.transactionDate)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Stack spacing={0.5}>
                      <Chip
                        label={TRANSACTION_TYPE_LABELS[row.type]}
                        size="small"
                        color={getTransactionTypeColor(row.type)}
                        variant="light"
                        sx={{ width: 'fit-content' }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {row.category?.name || '-'}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={500}>
                      {formatCurrency(row.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{row.person?.name || '-'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{row.employee?.name || '-'}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={0.5} justifyContent="center" className="action-buttons">
                      <Tooltip title="Xem chi tiết">
                        <IconButton size="small" onClick={() => onView && onView(row)}>
                          <Eye size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Sửa">
                        <IconButton size="small" color="primary" onClick={() => onEdit && onEdit(row)}>
                          <Edit2 size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa">
                        <IconButton size="small" color="error" onClick={() => onDelete && onDelete(row.id)}>
                          <Trash size={18} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {pagination && (
        <TablePagination
          component="div"
          count={pagination.totalItems || 0}
          page={(pagination.page || 1) - 1} // Convert 1-based to 0-based
          onPageChange={handleChangePage}
          rowsPerPage={pagination.pageSize || 20}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 20, 50, 100]}
          labelRowsPerPage="Số dòng mỗi trang:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} trong tổng ${count}`}
        />
      )}
    </MainCard>
  );
}

FundTable.propTypes = {
  data: PropTypes.array,
  pagination: PropTypes.shape({
    page: PropTypes.number,
    pageSize: PropTypes.number,
    totalItems: PropTypes.number,
    totalPages: PropTypes.number
  }),
  loading: PropTypes.bool,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onEdit: PropTypes.func,
  onView: PropTypes.func,
  onDelete: PropTypes.func,
  onFavorite: PropTypes.func
};
