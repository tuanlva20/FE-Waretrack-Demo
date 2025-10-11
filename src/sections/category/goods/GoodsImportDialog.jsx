import PropTypes from 'prop-types';
import { useCallback, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

// third-party
import { useDropzone } from 'react-dropzone';
import * as XLSX from 'xlsx';

// project-imports
import { downloadTemplate, importGoods } from 'api/goods';
import { openSnackbar } from 'api/snackbar';
import { getFriendlyErrorMessage, parseApiError } from 'utils/errorHandler';
import { goodsImportRowSchema } from './GoodsFormSchema';

// assets
import { CloseCircle, DocumentDownload, DocumentUpload } from 'iconsax-reactjs';

// ==============================|| GOODS - IMPORT DIALOG ||============================== //

export default function GoodsImportDialog({ open, onClose }) {
  const theme = useTheme();
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  // Reset state when dialog closes
  const handleClose = () => {
    setFile(null);
    setPreviewData([]);
    setValidationErrors([]);
    setIsImporting(false);
    setImportProgress(0);
    onClose();
  };

  // Handle file drop
  const onDrop = useCallback((acceptedFiles) => {
    const uploadedFile = acceptedFiles[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    parseExcelFile(uploadedFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    maxFiles: 1
  });

  // Parse Excel/CSV file
  const parseExcelFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Map Excel columns to our data structure
        const mappedData = jsonData.map((row, index) => ({
          rowIndex: index + 2, // +2 because Excel starts from 1 and we have header
          code: row['Mã hàng'] || '',
          barcode: row['Mã vạch'] || '',
          name: row['Tên hàng'] || '',
          categoryId: parseInt(row['Nhóm hàng ID']) || '',
          brandId: parseInt(row['Thương hiệu ID']) || '',
          costPrice: parseFloat(row['Giá vốn']) || '',
          salePrice: parseFloat(row['Giá bán']) || '',
          stock: parseInt(row['Tồn kho']) || '',
          unit: row['Đơn vị'] || '',
          description: row['Mô tả'] || ''
        }));

        setPreviewData(mappedData);
        validateImportData(mappedData);
      } catch (error) {
        console.error('Error parsing file:', error);
        openSnackbar({
          open: true,
          message: 'Lỗi khi đọc file. Vui lòng kiểm tra định dạng file.',
          variant: 'alert',
          alert: { color: 'error' }
        });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Validate import data
  const validateImportData = async (data) => {
    const errors = [];
    
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        await goodsImportRowSchema.validate(row, { abortEarly: false });
      } catch (validationError) {
        validationError.errors.forEach(errorMessage => {
          errors.push({
            row: row.rowIndex,
            field: validationError.path || 'unknown',
            message: errorMessage
          });
        });
      }
    }
    
    setValidationErrors(errors);
  };

  // Download template
  const handleDownloadTemplate = async () => {
    try {
      const blob = await downloadTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'goods_import_template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      openSnackbar({
        open: true,
        message: 'Đã tải xuống file mẫu thành công',
        variant: 'alert',
        alert: { color: 'success' }
      });
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi tải file mẫu: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
    }
  };

  // Handle import
  const handleImport = async () => {
    if (!file || validationErrors.length > 0) return;

    setIsImporting(true);
    setImportProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setImportProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const result = await importGoods(file);
      
      clearInterval(progressInterval);
      setImportProgress(100);

      // Show result
      const successMessage = `Import thành công ${result.imported} hàng hóa`;
      const failMessage = result.failed > 0 ? `, ${result.failed} hàng hóa bị lỗi` : '';
      
      openSnackbar({
        open: true,
        message: successMessage + failMessage,
        variant: 'alert',
        alert: { color: result.failed > 0 ? 'warning' : 'success' }
      });

      // Close dialog after successful import
      setTimeout(() => {
        handleClose();
        // Refresh parent data
        if (onClose) onClose(true);
      }, 1500);
      
    } catch (error) {
      const parsedError = parseApiError(error);
      const friendlyMessage = getFriendlyErrorMessage(parsedError);
      
      openSnackbar({
        open: true,
        message: `Lỗi khi import: ${friendlyMessage}`,
        variant: 'alert',
        alert: { color: 'error' }
      });
      
      setIsImporting(false);
      setImportProgress(0);
    }
  };

  const hasErrors = validationErrors.length > 0;
  const canImport = file && previewData.length > 0 && !hasErrors && !isImporting;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      aria-labelledby="import-dialog-title"
    >
      <DialogTitle id="import-dialog-title">
        <Grid container spacing={2} justifyContent="space-between" alignItems="center">
          <Grid>
            <Typography variant="h6">Import Hàng Hóa</Typography>
          </Grid>
          <Grid>
          <IconButton color="secondary" onClick={handleClose}>
            <CloseCircle />
          </IconButton>
          </Grid>
        </Grid>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3}>
          {/* Download template section */}
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Bước 1: Tải xuống file mẫu
            </Typography>
            <Button
              variant="outlined"
              startIcon={<DocumentDownload />}
              onClick={handleDownloadTemplate}
            >
              Tải xuống file mẫu
            </Button>
          </Box>

          {/* File upload section */}
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Bước 2: Chọn file để import
            </Typography>
            <Box
              {...getRootProps()}
              sx={{
                border: '2px dashed',
                borderColor: isDragActive ? 'primary.main' : 'grey.300',
                borderRadius: 1,
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: isDragActive ? 'primary.lighter' : 'background.paper',
                '&:hover': {
                  borderColor: 'primary.main',
                  backgroundColor: 'primary.lighter'
                }
              }}
            >
              <input {...getInputProps()} />
              <DocumentUpload size={48} style={{ color: theme.palette.primary.main }} />
              <Typography variant="h6" sx={{ mt: 1 }}>
                {isDragActive ? 'Thả file vào đây...' : 'Kéo thả file hoặc click để chọn'}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Hỗ trợ file Excel (.xlsx, .xls) và CSV (.csv)
              </Typography>
              {file && (
                <Chip
                  label={file.name}
                  color="primary"
                  sx={{ mt: 1 }}
                  onDelete={() => {
                    setFile(null);
                    setPreviewData([]);
                    setValidationErrors([]);
                  }}
                />
              )}
            </Box>
          </Box>

          {/* Validation errors */}
          {hasErrors && (
            <Alert severity="error">
              <Typography variant="subtitle2" gutterBottom>
                Phát hiện {validationErrors.length} lỗi trong dữ liệu:
              </Typography>
              <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                {validationErrors.slice(0, 10).map((error, index) => (
                  <Typography key={index} variant="body2">
                    • Dòng {error.row}: {error.message}
                  </Typography>
                ))}
                {validationErrors.length > 10 && (
                  <Typography variant="body2" color="textSecondary">
                    ... và {validationErrors.length - 10} lỗi khác
                  </Typography>
                )}
              </Box>
            </Alert>
          )}

          {/* Preview data */}
          {previewData.length > 0 && (
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Bước 3: Xem trước dữ liệu ({previewData.length} hàng)
              </Typography>
              <TableContainer sx={{ maxHeight: 400 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Dòng</TableCell>
                      <TableCell>Mã hàng</TableCell>
                      <TableCell>Tên hàng</TableCell>
                      <TableCell>Nhóm hàng</TableCell>
                      <TableCell>Giá bán</TableCell>
                      <TableCell>Tồn kho</TableCell>
                      <TableCell>Trạng thái</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {previewData.slice(0, 20).map((row, index) => {
                      const rowErrors = validationErrors.filter(e => e.row === row.rowIndex);
                      const hasRowError = rowErrors.length > 0;
                      
                      return (
                        <TableRow key={index} sx={{ backgroundColor: hasRowError ? 'error.lighter' : 'inherit' }}>
                          <TableCell>{row.rowIndex}</TableCell>
                          <TableCell>{row.code}</TableCell>
                          <TableCell>{row.name}</TableCell>
                          <TableCell>{row.categoryId}</TableCell>
                          <TableCell>{row.salePrice?.toLocaleString()}</TableCell>
                          <TableCell>{row.stock}</TableCell>
                          <TableCell>
                            <Chip
                              label={hasRowError ? 'Lỗi' : 'OK'}
                              color={hasRowError ? 'error' : 'success'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              {previewData.length > 20 && (
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                  Hiển thị 20/{previewData.length} hàng đầu tiên
                </Typography>
              )}
            </Box>
          )}

          {/* Import progress */}
          {isImporting && (
            <Box>
              <Typography variant="body2" gutterBottom>
                Đang import dữ liệu... {importProgress}%
              </Typography>
              <LinearProgress variant="determinate" value={importProgress} />
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={isImporting}>
          Hủy bỏ
        </Button>
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={!canImport}
          startIcon={<DocumentUpload />}
        >
          {isImporting ? 'Đang import...' : 'Import dữ liệu'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

GoodsImportDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired
};
