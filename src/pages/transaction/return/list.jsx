import { useState } from 'react';

// material-ui
import { useSnackbar } from 'notistack';

// project-imports
import MainCard from 'components/MainCard';
import ReturnDialog from 'sections/transaction/return/ReturnDialog';
import ReturnInvoiceDialog from 'sections/transaction/return/ReturnInvoiceDialog';
import ReturnTable from 'sections/transaction/return/returntable/ReturnTable';

// ==============================|| RETURN LIST PAGE ||============================== //

export default function ReturnListPage() {
  // Dialog states
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const [showReturnDialog, setShowReturnDialog] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Handle create new return
  const handleCreateReturn = () => {
    setShowInvoiceDialog(true);
  };

  // Handle quick return (without invoice)
  const handleQuickReturn = () => {
    setSelectedInvoice(null);
    setShowInvoiceDialog(false);
    setShowReturnDialog(true);
  };

  // Handle invoice selected
  const handleInvoiceSelect = (invoice) => {
    setSelectedInvoice(invoice);
    setSelectedOrder(null);
    setShowInvoiceDialog(false);
    setShowReturnDialog(true);
  };

  // Handle return dialog close
  const handleReturnDialogClose = () => {
    setShowReturnDialog(false);
    setSelectedInvoice(null);
    setSelectedOrder(null);
  };

  // Handle return created/updated successfully
  const handleReturnSuccess = () => {
    setShowReturnDialog(false);
    setSelectedInvoice(null);
    setSelectedOrder(null);
    // enqueueSnackbar('Lưu phiếu trả hàng thành công', { variant: 'success' });
    // ReturnTable will automatically refresh its data
  };

  return (
    <MainCard content={false}>
      {/* Return Table */}
      <ReturnTable
        onCreateReturn={handleCreateReturn}
      />

      {/* Invoice Selection Dialog */}
      <ReturnInvoiceDialog
        open={showInvoiceDialog}
        onClose={() => setShowInvoiceDialog(false)}
        onQuickReturn={handleQuickReturn}
        onInvoiceSelect={handleInvoiceSelect}
      />

      {/* Return Dialog */}
      <ReturnDialog
        open={showReturnDialog}
        onClose={handleReturnDialogClose}
        onSuccess={handleReturnSuccess}
        invoice={selectedInvoice}
        order={selectedOrder}
      />
    </MainCard>
  );
}
