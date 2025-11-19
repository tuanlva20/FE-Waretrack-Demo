import { useEffect, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';

// Material-UI
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    IconButton,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip
} from '@mui/material';
import { CloseCircle, DocumentDownload, Eye, Printer } from 'iconsax-react';

// Project Imports
import { getDeliveryPrintData } from 'api/delivery';
import { useSnackbar } from 'notistack';
import DeliveryPrintTemplate from './DeliveryPrintTemplate';

// ==============================|| DELIVERY PRINT DIALOG ||============================== //

const DeliveryPrintDialog = ({ open, onClose, deliveryId }) => {
  const [loading, setLoading] = useState(false);
  const [printData, setPrintData] = useState(null);
  const [error, setError] = useState(null);
  const [templateType, setTemplateType] = useState('standard'); // 'standard' | 'compact' | 'detailed'
  const { enqueueSnackbar } = useSnackbar();
  const printRef = useRef();

  // Fetch print data
  useEffect(() => {
    if (open && deliveryId) {
      fetchPrintData();
    }
  }, [open, deliveryId]);

  const fetchPrintData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDeliveryPrintData(deliveryId);
      setPrintData(response.data);
    } catch (err) {
      console.error('Error fetching print data:', err);
      setError(err.message || 'Không thể tải dữ liệu in');
      enqueueSnackbar('Không thể tải dữ liệu in', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Handle print using react-to-print
  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Phieu_giao_hang_${printData?.delivery.code || deliveryId}`,
    onAfterPrint: () => {
      enqueueSnackbar('In thành công', { variant: 'success' });
      // Optional: Log print action
      logPrintAction('print');
    },
    onPrintError: (error) => {
      console.error('Print error:', error);
      enqueueSnackbar('Lỗi khi in', { variant: 'error' });
    },
    pageStyle: `
      @page {
        size: A4;
        margin: 10mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .no-print {
          display: none !important;
        }
      }
    `
  });

  // Handle download as PDF (using browser's print to PDF)
  const handleDownloadPDF = () => {
    if (!printRef.current) return;

    // Trigger browser print dialog with suggestion to save as PDF
    enqueueSnackbar('Vui lòng chọn "Lưu dưới dạng PDF" trong hộp thoại in', { 
      variant: 'info',
      autoHideDuration: 5000
    });
    handlePrint();
    logPrintAction('pdf');
  };

  // Log print action (optional)
  const logPrintAction = async (printType) => {
    try {
      // Uncomment khi có API
      // await logDeliveryPrint(deliveryId, {
      //   printType,
      //   templateType,
      //   printedAt: new Date().toISOString()
      // });
      console.log('Print logged:', { deliveryId, printType, templateType });
    } catch (err) {
      console.error('Error logging print:', err);
    }
  };

  const handleTemplateChange = (event, newTemplate) => {
    if (newTemplate !== null) {
      setTemplateType(newTemplate);
    }
  };

  const handleClose = () => {
    setPrintData(null);
    setError(null);
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { height: '90vh' }
      }}
    >
      <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Toolbar */}
        <Box 
          className="no-print"
          sx={{ 
            p: 2, 
            borderBottom: 1, 
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            bgcolor: 'background.paper'
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Eye size={24} />
            <Box sx={{ typography: 'h5' }}>
              Preview - Phiếu giao hàng
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            {/* Template Type Selector */}
            <ToggleButtonGroup
              value={templateType}
              exclusive
              onChange={handleTemplateChange}
              size="small"
              aria-label="template type"
            >
              <ToggleButton value="standard" aria-label="standard">
                <Tooltip title="Template chuẩn">
                  <span>Chuẩn</span>
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="compact" aria-label="compact">
                <Tooltip title="Template gọn">
                  <span>Gọn</span>
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="detailed" aria-label="detailed">
                <Tooltip title="Template chi tiết">
                  <span>Chi tiết</span>
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>

            <Tooltip title="In">
              <IconButton 
                onClick={handlePrint} 
                disabled={!printData || loading}
                color="primary"
              >
                <Printer />
              </IconButton>
            </Tooltip>

            <Tooltip title="Tải PDF">
              <IconButton 
                onClick={handleDownloadPDF} 
                disabled={!printData || loading}
                color="secondary"
              >
                <DocumentDownload />
              </IconButton>
            </Tooltip>

            <Tooltip title="Đóng">
              <IconButton onClick={handleClose}>
                <CloseCircle />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', bgcolor: 'grey.100', p: 2 }}>
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <CircularProgress />
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {printData && !loading && (
            <Box 
              sx={{ 
                bgcolor: 'white',
                boxShadow: 3,
                minHeight: '297mm', // A4 height
                maxWidth: '210mm',  // A4 width
                mx: 'auto',
                p: 3
              }}
            >
              <DeliveryPrintTemplate 
                ref={printRef}
                data={printData}
                templateType={templateType}
              />
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions className="no-print" sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} variant="outlined" color="secondary">
          Đóng
        </Button>
        <Button 
          onClick={handlePrint} 
          variant="contained" 
          startIcon={<Printer />}
          disabled={!printData || loading}
        >
          In ngay
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeliveryPrintDialog;
