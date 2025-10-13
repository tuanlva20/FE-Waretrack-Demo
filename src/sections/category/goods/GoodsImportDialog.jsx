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
import { CloseCircle, CloseSquare, DocumentDownload, DocumentUpload } from 'iconsax-reactjs';

// ==============================|| GOODS - IMPORT DIALOG ||============================== //

export default function GoodsImportDialog({ open, onClose }) {
  const theme = useTheme();
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [importErrors, setImportErrors] = useState([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  // Reset state when dialog closes
  const handleClose = () => {
    setFile(null);
    setPreviewData([]);
    setValidationErrors([]);
    setImportErrors([]);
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

  // Parse Vietnamese number format (1.000,5 -> 1000.5)
  const parseVietnameseNumber = (value) => {
    if (!value || value === '') return 0;
    
    // Convert to string and clean up
    let str = String(value).trim();
    
    // If it's already a valid number, return it
    if (!isNaN(str) && !isNaN(parseFloat(str))) {
      return parseFloat(str);
    }
    
    // Handle Vietnamese format: 1.000,5 -> 1000.5
    // Remove dots (thousands separator) and replace comma with dot (decimal separator)
    str = str.replace(/\./g, '').replace(',', '.');
    
    const parsed = parseFloat(str);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Parse Excel/CSV file
  const parseExcelFile = (file) => {
    // Clear previous import errors when parsing new file
    setImportErrors([]);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Map Excel columns to our data structure (new format)
        const mappedData = jsonData.map((row, index) => ({
          rowIndex: index + 2, // +2 because Excel starts from 1 and we have header
          code: row['Mã hàng'] || '',
          name: row['Tên hàng'] || '',
          categoryName: row['Nhóm hàng'] || '', // Text category name
          brandName: row['Thương hiệu'] || null, // Can be null
          costPrice: parseVietnameseNumber(row['Giá vốn']),
          salePrice: parseVietnameseNumber(row['Giá bán']),
          stock: Math.floor(parseVietnameseNumber(row['Tồn kho'])), // Integer for stock
          unit: row['ĐVT'] || '',
          isActive: parseInt(row['isActive']) === 1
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

  // Transform error messages to be more user-friendly
  const transformErrorMessage = (message, field) => {
    // Transform technical error messages to user-friendly ones
    if (message.includes('must be a `number` type')) {
      if (field === 'costPrice') return 'Giá vốn phải là số hợp lệ';
      if (field === 'salePrice') return 'Giá bán phải là số hợp lệ';
      if (field === 'stock') return 'Tồn kho phải là số nguyên';
      return 'Giá trị phải là số hợp lệ';
    }
    
    if (message.includes('must be a `boolean` type')) {
      return 'Trạng thái hoạt động phải là 1 (hoạt động) hoặc 0 (không hoạt động)';
    }
    
    if (message.includes('cast from the value')) {
      if (field === 'costPrice') return 'Giá vốn không được để trống';
      if (field === 'salePrice') return 'Giá bán không được để trống';
      if (field === 'stock') return 'Tồn kho không được để trống';
      return 'Giá trị không được để trống';
    }
    
    // Handle new validation messages for cost/sale price relationship
    if (message.includes('Giá vốn không được bằng 0 khi giá bán lớn hơn 0')) {
      return 'Giá vốn không được bằng 0 khi giá bán lớn hơn 0';
    }
    
    if (message.includes('Giá bán không được lớn hơn 0 khi giá vốn bằng 0')) {
      return 'Giá bán không được lớn hơn 0 khi giá vốn bằng 0';
    }
    
    // Return original message if no transformation needed
    return message;
  };

  // Validate import data
  const validateImportData = async (data) => {
    const errors = [];
    
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        await goodsImportRowSchema.validate(row, { abortEarly: false });
      } catch (validationError) {
        validationError.inner.forEach(error => {
          const friendlyMessage = transformErrorMessage(error.message, error.path);
          errors.push({
            row: row.rowIndex,
            field: error.path || 'unknown',
            message: friendlyMessage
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
      link.download = 'import-excel-hang-hoa.xlsx';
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

      // If there are import errors, save them to state and don't close dialog
      if (result.errors && result.errors.length > 0) {
        // Save import errors to state for display in dialog
        setImportErrors(result.errors);
        
        // Show summary snackbar
        openSnackbar({
          open: true,
          message: `Import hoàn thành với ${result.failed} lỗi. Xem chi tiết trong dialog.`,
          variant: 'alert',
          alert: { color: 'warning' }
        });
        
        // Don't close dialog when there are errors
        setIsImporting(false);
        setImportProgress(0);
        return;
      }

      // Close dialog after successful import (no errors)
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
            <Typography variant="h5">Import Hàng Hóa</Typography>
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
                    setImportErrors([]);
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

          {/* Import errors from server */}
          {importErrors.length > 0 && (
            <Alert severity="error">
              <Typography variant="subtitle2" gutterBottom>
                Chi tiết lỗi Import Data ({importErrors.length} lỗi)
              </Typography>
              <Box sx={{ 
                maxHeight: 400, 
                overflow: 'auto',
                '&::-webkit-scrollbar': {
                  width: '8px',
                  height: '8px'
                },
                '&::-webkit-scrollbar-track': {
                  backgroundColor: 'rgba(0,0,0,0.1)',
                  borderRadius: '4px'
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  borderRadius: '4px',
                  '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.5)'
                  }
                }
              }}>
                <Grid container spacing={1}>
                  {importErrors.map((error, index) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                      <Box sx={{ 
                        p: 1.5, 
                        backgroundColor: 'error.lighter', 
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'error.main',
                        height: '100%',
                        minHeight: '80px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}>
                        <Typography variant="body2" fontWeight="medium" sx={{ mb: 0.5 }}>
                          Dòng {error.row}
                        </Typography>
                        <Typography variant="caption" color="textSecondary" sx={{ 
                          wordBreak: 'break-word',
                          lineHeight: 1.3,
                          mb: 0.5
                        }}>
                          {error.error}
                        </Typography>
                        {error.code && (
                          <Typography variant="caption" color="error.main" fontWeight="medium">
                            Mã: {error.code}
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Alert>
          )}

          {/* Preview data - only show rows with errors */}
          {previewData.length > 0 && validationErrors.length > 0 && (
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Bước 3: Xem trước dữ liệu có lỗi ({validationErrors.length} lỗi trong {previewData.length} hàng)
              </Typography>
              <TableContainer sx={{ maxHeight: 400 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Dòng</TableCell>
                      <TableCell>Mã hàng</TableCell>
                      <TableCell>Tên hàng</TableCell>
                      <TableCell>Nhóm hàng</TableCell>
                      <TableCell>Thương hiệu</TableCell>
                      <TableCell>Giá bán</TableCell>
                      <TableCell>Giá vốn</TableCell>
                      <TableCell>Tồn kho</TableCell>
                      <TableCell>ĐVT</TableCell>
                      <TableCell>Lỗi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {previewData
                      .filter(row => {
                        const rowErrors = validationErrors.filter(e => e.row === row.rowIndex);
                        return rowErrors.length > 0;
                      })
                      .map((row, index) => {
                        const rowErrors = validationErrors.filter(e => e.row === row.rowIndex);
                        
                        return (
                          <TableRow key={index} sx={{ backgroundColor: 'error.lighter' }}>
                            <TableCell>{row.rowIndex}</TableCell>
                            <TableCell>{row.code}</TableCell>
                            <TableCell>{row.name}</TableCell>
                            <TableCell>{row.categoryName}</TableCell>
                            <TableCell>{row.brandName || '-'}</TableCell>
                            <TableCell>{row.salePrice?.toLocaleString('vi-VN')}</TableCell>
                            <TableCell>{row.costPrice?.toLocaleString('vi-VN')}</TableCell>
                            <TableCell>{row.stock}</TableCell>
                            <TableCell>{row.unit}</TableCell>
                            <TableCell>
                              <Box>
                                {rowErrors.slice(0, 2).map((error, errorIndex) => (
                                  <Typography key={errorIndex} variant="caption" display="block" color="error">
                                    • {error.message}
                                  </Typography>
                                ))}
                                {rowErrors.length > 2 && (
                                  <Typography variant="caption" color="textSecondary">
                                    ... và {rowErrors.length - 2} lỗi khác
                                  </Typography>
                                )}
                              </Box>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Show success message if no errors */}
          {previewData.length > 0 && validationErrors.length === 0 && (
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Bước 3: Xem trước dữ liệu ({previewData.length} hàng)
              </Typography>
              <Alert severity="success">
                <Typography variant="body2">
                Tất cả {previewData.length} hàng dữ liệu đều hợp lệ và sẵn sàng để import!
                </Typography>
              </Alert>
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
        <Button 
          variant="outlined" 
          onClick={handleClose} 
          disabled={isImporting}
          startIcon={<CloseSquare />}
        >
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
