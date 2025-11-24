import { useCallback, useEffect, useState } from 'react';

// material-ui
import Grid from '@mui/material/Grid';

// project-imports
import { bulkCreateInvoicesFromOrders, issueInvoices, sendInvoiceToCustomer, sendInvoiceToTaxAuthority } from 'api/invoice';
import { openSnackbar } from 'api/snackbar';
import InvoiceCreateDialog from 'sections/transaction/invoice/InvoiceCreateDialog';
import InvoiceTable from 'sections/transaction/invoice/InvoiceTable';
import { parseApiError, severityFromParsedError } from 'utils/errorHandler';
import { filterMockInvoices, generateMockInvoices } from 'utils/mock-invoice-data';

// ==============================|| INVOICE LIST PAGE ||============================== //

export default function InvoiceListPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 10,
    search: '',
    status: 'all',
    paymentStatus: 'all',
    isIssued: 'all',
    startDate: '',
    endDate: '',
    sortBy: 'createdAt',
    sortDirection: 'desc'
  });

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // Generate mock data once on mount
  const [allMockInvoices] = useState(() => generateMockInvoices(100));

  // Fetch invoices
  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      // USE MOCK DATA FOR DEVELOPMENT
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 300));
      
      const response = filterMockInvoices(allMockInvoices, filters);
      
      // Transform backend response to frontend format
      const transformedInvoices = (response.content || []).map((invoice) => ({
        ...invoice,
        // Ensure all required fields are present
        status: invoice.status || 'Hóa đơn nháp',
        paymentStatus: invoice.paymentStatus || 'Chưa thanh toán',
        isIssued: invoice.isIssued || false,
        isSentToTax: invoice.isSentToTax || false,
        taxCode: invoice.taxCode || null,
        finalAmount: invoice.finalAmount || 0,
        taxAmount: invoice.taxAmount || 0
      }));

      setInvoices(transformedInvoices);
      setPagination({
        page: (response.page || 0) + 1, // Convert 0-based to 1-based
        pageSize: response.pageSize || 10,
        total: response.totalElements || 0,
        totalPages: response.totalPages || 0
      });

      // FOR PRODUCTION: Use real API
      // const response = await getInvoiceList(filters);
      // ... existing code
    } catch (error) {
      const parsedError = parseApiError(error);
      const severity = severityFromParsedError(parsedError);

      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể tải danh sách hóa đơn',
        variant: 'alert',
        alert: { color: severity },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });

      setInvoices([]);
      setPagination({
        page: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
      });
    } finally {
      setLoading(false);
    }
  }, [filters, allMockInvoices]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  // Handle page change
  const handlePageChange = (pageIndex) => {
    setFilters((prev) => ({ ...prev, page: pageIndex + 1 }));
  };

  // Handle page size change
  const handlePageSizeChange = (pageSize) => {
    setFilters((prev) => ({ ...prev, pageSize, page: 1 }));
  };

  // Handle issue invoices
  const handleIssueInvoices = async (data) => {
    try {
      setLoading(true);

      // If autoIssue is true, create and issue invoices from orders
      if (data.autoIssue) {
        const response = await bulkCreateInvoicesFromOrders({
          orderIds: data.orderIds,
          invoiceDate: data.invoiceDate,
          invoiceSymbol: data.invoiceSymbol,
          autoIssue: true
        });

        openSnackbar({
          open: true,
          message: `Đã tạo và phát hành ${response.successCount} hóa đơn thành công`,
          variant: 'alert',
          alert: { color: 'success' },
          anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
        });

        // Handle send email and tax authority if needed
        if (data.sendEmail && response.invoices && response.invoices.length > 0) {
          const invoiceIds = response.invoices.map((inv) => inv.id);
          await sendInvoiceToCustomer({
            invoiceIds,
            customerEmail: data.customerEmail
          });
        }

        if (data.sendToTaxAuthority && response.invoices && response.invoices.length > 0) {
          const invoiceIds = response.invoices.map((inv) => inv.id);
          await sendInvoiceToTaxAuthority({ invoiceIds });
        }
      } else {
        // Just issue existing draft invoices
        const response = await issueInvoices(data);

        openSnackbar({
          open: true,
          message: `Đã phát hành ${response.successCount} hóa đơn thành công`,
          variant: 'alert',
          alert: { color: 'success' },
          anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
        });
      }

      fetchInvoices();
    } catch (error) {
      const parsedError = parseApiError(error);
      const severity = severityFromParsedError(parsedError);

      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể phát hành hóa đơn',
        variant: 'alert',
        alert: { color: severity },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle send to customer
  const handleSendToCustomer = async (data) => {
    try {
      setLoading(true);
      const response = await sendInvoiceToCustomer(data);

      openSnackbar({
        open: true,
        message: `Đã gửi ${response.successCount} hóa đơn cho khách hàng`,
        variant: 'alert',
        alert: { color: 'success' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });

      fetchInvoices();
    } catch (error) {
      const parsedError = parseApiError(error);
      const severity = severityFromParsedError(parsedError);

      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể gửi hóa đơn cho khách hàng',
        variant: 'alert',
        alert: { color: severity },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle send to tax authority
  const handleSendToTaxAuthority = async (data) => {
    try {
      setLoading(true);
      const response = await sendInvoiceToTaxAuthority(data);

      openSnackbar({
        open: true,
        message: `Đã gửi ${response.successCount} hóa đơn đến CQT cấp mã`,
        variant: 'alert',
        alert: { color: 'success' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });

      fetchInvoices();
    } catch (error) {
      const parsedError = parseApiError(error);
      const severity = severityFromParsedError(parsedError);

      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể gửi hóa đơn đến CQT',
        variant: 'alert',
        alert: { color: severity },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle create invoice
  const handleCreateInvoice = () => {
    setCreateDialogOpen(true);
  };

  const handleCloseCreateDialog = () => {
    setCreateDialogOpen(false);
  };

  const handleConfirmCreateInvoice = async (data) => {
    try {
      setLoading(true);
      const response = await bulkCreateInvoicesFromOrders({
        orderIds: [data.orderId],
        invoiceDate: data.invoiceDate,
        invoiceSymbol: data.invoiceSymbol,
        autoIssue: data.autoIssue,
        items: data.items
      });

      openSnackbar({
        open: true,
        message: `Đã tạo hóa đơn thành công`,
        variant: 'alert',
        alert: { color: 'success' },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });

      // Send email if requested
      if (data.sendEmail && response.invoices && response.invoices.length > 0) {
        const invoiceIds = response.invoices.map((inv) => inv.id);
        await sendInvoiceToCustomer({
          invoiceIds,
          customerEmail: data.customerEmail
        });

        openSnackbar({
          open: true,
          message: 'Đã gửi email hóa đơn cho khách hàng',
          variant: 'alert',
          alert: { color: 'success' },
          anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
        });
      }

      setCreateDialogOpen(false);
      fetchInvoices();
    } catch (error) {
      const parsedError = parseApiError(error);
      const severity = severityFromParsedError(parsedError);

      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể tạo hóa đơn',
        variant: 'alert',
        alert: { color: severity },
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <InvoiceTable
            data={invoices}
            pagination={pagination}
            loading={loading}
            onRefresh={fetchInvoices}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onIssueInvoices={handleIssueInvoices}
            onSendToCustomer={handleSendToCustomer}
            onSendToTaxAuthority={handleSendToTaxAuthority}
            onCreateInvoice={handleCreateInvoice}
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />
        </Grid>
      </Grid>

      {/* Create Invoice Dialog */}
      <InvoiceCreateDialog
        open={createDialogOpen}
        onClose={handleCloseCreateDialog}
        onConfirm={handleConfirmCreateInvoice}
      />
    </>
  );
}
