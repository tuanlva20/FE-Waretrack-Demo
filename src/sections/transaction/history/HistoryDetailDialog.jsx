import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// project-imports
import { formatActionType, getActionTypeColor, getHistoryDetail } from 'api/history';
import { parseApiError } from 'utils/errorHandler';

// assets
import { ArrowRight, CloseCircle, User } from 'iconsax-reactjs';

// ==============================|| HISTORY DETAIL DIALOG ||============================== //

export default function HistoryDetailDialog({ open, onClose, historyRecord, onRefresh }) {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [detailData, setDetailData] = useState(null);

  // Fetch detail data when dialog opens
  useEffect(() => {
    if (open && historyRecord?.id) {
      fetchDetailData();
    }
  }, [open, historyRecord?.id]);

  const fetchDetailData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getHistoryDetail(historyRecord.id);
      setDetailData(data);
    } catch (err) {
      const parsedError = parseApiError(err);
      setError(parsedError);
      console.error('Error fetching history detail:', parsedError);
      
      // Fallback to mock data
      const mockDetail = {
        id: historyRecord.id,
        orderId: historyRecord.orderId,
        orderCode: historyRecord.orderCode,
        actionType: historyRecord.actionType,
        changedAt: historyRecord.changedAt,
        changedBy: historyRecord.changedBy,
        changesSummary: historyRecord.changesSummary,
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        changes: [
          {
            field: 'status',
            fieldLabel: 'Trạng thái',
            oldValue: 'Phiếu tạm',
            newValue: 'Đã xử lý',
            changeType: 'MODIFIED'
          },
          {
            field: 'processedAt',
            fieldLabel: 'Thời gian xử lý',
            oldValue: null,
            newValue: '2025-11-23T10:30:00Z',
            changeType: 'ADDED'
          },
          {
            field: 'items[0].quantity',
            fieldLabel: 'Số lượng sản phẩm AG-S240',
            oldValue: 5,
            newValue: 10,
            changeType: 'MODIFIED'
          }
        ],
        snapshotBefore: {
          id: historyRecord.orderId,
          code: historyRecord.orderCode,
          status: 'Phiếu tạm',
          totalAmount: 2100000,
          notes: 'Ghi chú cũ'
        },
        snapshotAfter: {
          id: historyRecord.orderId,
          code: historyRecord.orderCode,
          status: 'Đã xử lý',
          processedAt: '2025-11-23T10:30:00Z',
          totalAmount: 4200000,
          notes: 'Ghi chú cũ'
        }
      };
      setDetailData(mockDetail);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setDetailData(null);
    setError(null);
    onClose();
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) {
      return <Typography variant="body2" color="text.secondary">-</Typography>;
    }
    
    if (typeof value === 'boolean') {
      return value ? 'Có' : 'Không';
    }
    
    if (typeof value === 'number') {
      return new Intl.NumberFormat('vi-VN').format(value);
    }
    
    if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}T/)) {
      return new Date(value).toLocaleString('vi-VN');
    }
    
    return String(value);
  };

  const getChangeTypeColor = (changeType) => {
    switch (changeType) {
      case 'ADDED':
        return 'success';
      case 'MODIFIED':
        return 'warning';
      case 'REMOVED':
        return 'error';
      default:
        return 'default';
    }
  };

  const getChangeTypeLabel = (changeType) => {
    switch (changeType) {
      case 'ADDED':
        return 'Thêm mới';
      case 'MODIFIED':
        return 'Thay đổi';
      case 'REMOVED':
        return 'Xóa';
      default:
        return changeType;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          minHeight: '60vh',
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">Chi tiết lịch sử thay đổi</Typography>
          <IconButton onClick={handleClose} size="small">
            <CloseCircle />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
            <CircularProgress />
          </Box>
        ) : error && !detailData ? (
          <Alert severity="error">
            {error.message || 'Có lỗi xảy ra khi tải chi tiết lịch sử'}
          </Alert>
        ) : detailData ? (
          <Stack spacing={3}>
            {/* Warning if using mock data */}
            {error && (
              <Alert severity="warning">
                <strong>API chưa sẵn sàng:</strong> Đang hiển thị dữ liệu mẫu
              </Alert>
            )}

            {/* Basic Info */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Thông tin cơ bản</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Mã đơn hàng</Typography>
                  <Typography variant="body1" fontWeight={600}>{detailData.orderCode}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Loại thay đổi</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={formatActionType(detailData.actionType)}
                      color={getActionTypeColor(detailData.actionType)}
                      size="small"
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Thời gian</Typography>
                  <Typography variant="body1">
                    {new Date(detailData.changedAt).toLocaleString('vi-VN')}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Người thay đổi</Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <User size={16} />
                    <Typography variant="body1">{detailData.changedBy?.name}</Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    {detailData.changedBy?.email}
                  </Typography>
                </Grid>
                {detailData.ipAddress && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">IP Address</Typography>
                    <Typography variant="body2">{detailData.ipAddress}</Typography>
                  </Grid>
                )}
              </Grid>
            </Paper>

            {/* Changes Summary */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Tóm tắt thay đổi</Typography>
              <Typography variant="body1" color="text.secondary">
                {detailData.changesSummary}
              </Typography>
            </Paper>

            {/* Detailed Changes */}
            {detailData.changes && detailData.changes.length > 0 && (
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>Chi tiết thay đổi</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Trường dữ liệu</TableCell>
                        <TableCell>Loại</TableCell>
                        <TableCell>Giá trị cũ</TableCell>
                        <TableCell align="center" sx={{ width: 50 }}></TableCell>
                        <TableCell>Giá trị mới</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {detailData.changes.map((change, index) => (
                        <TableRow key={index} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight={500}>
                              {change.fieldLabel}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {change.field}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={getChangeTypeLabel(change.changeType)}
                              color={getChangeTypeColor(change.changeType)}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                p: 1,
                                bgcolor: 'error.lighter',
                                borderRadius: 1,
                                border: 1,
                                borderColor: 'error.light'
                              }}
                            >
                              {formatValue(change.oldValue)}
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <ArrowRight size={20} color={theme.palette.primary.main} />
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                p: 1,
                                bgcolor: 'success.lighter',
                                borderRadius: 1,
                                border: 1,
                                borderColor: 'success.light'
                              }}
                            >
                              {formatValue(change.newValue)}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            )}

            {/* Snapshots - Optional, can be expanded to show full order data */}
            {detailData.snapshotBefore && detailData.snapshotAfter && (
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>Snapshot dữ liệu</Typography>
                <Typography variant="caption" color="text.secondary" gutterBottom>
                  Dữ liệu đầy đủ của đơn hàng trước và sau khi thay đổi
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle2" gutterBottom>Trước khi thay đổi</Typography>
                    <Box
                      sx={{
                        p: 2,
                        bgcolor: 'grey.50',
                        borderRadius: 1,
                        maxHeight: 300,
                        overflow: 'auto'
                      }}
                    >
                      <pre style={{ margin: 0, fontSize: '0.75rem' }}>
                        {JSON.stringify(detailData.snapshotBefore, null, 2)}
                      </pre>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle2" gutterBottom>Sau khi thay đổi</Typography>
                    <Box
                      sx={{
                        p: 2,
                        bgcolor: 'grey.50',
                        borderRadius: 1,
                        maxHeight: 300,
                        overflow: 'auto'
                      }}
                    >
                      <pre style={{ margin: 0, fontSize: '0.75rem' }}>
                        {JSON.stringify(detailData.snapshotAfter, null, 2)}
                      </pre>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            )}
          </Stack>
        ) : null}
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} variant="outlined">
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
}

HistoryDetailDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  historyRecord: PropTypes.object,
  onRefresh: PropTypes.func
};
