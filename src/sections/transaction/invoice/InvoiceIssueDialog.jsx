import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import viLocale from 'date-fns/locale/vi';

// assets
import { CloseCircle, TickCircle } from 'iconsax-reactjs';

// ==============================|| INVOICE ISSUE DIALOG ||============================== //

export default function InvoiceIssueDialog({ open, onClose, selectedOrders = [], onConfirm }) {
  const [invoiceDate, setInvoiceDate] = useState(new Date());
  const [invoiceSymbol, setInvoiceSymbol] = useState('1C25MTH');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [autoIssue, setAutoIssue] = useState(true);
  const [sendEmail, setSendEmail] = useState(false);
  const [sendToTaxAuthority, setSendToTaxAuthority] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');
  const [emailToInvoiceLink, setEmailToInvoiceLink] = useState(false);

  // Get unique customers from selected orders
  const customers = selectedOrders.reduce((acc, order) => {
    if (order.customer && !acc.find((c) => c.id === order.customer.id)) {
      acc.push(order.customer);
    }
    return acc;
  }, []);

  // Set first customer as default if not selected
  if (customers.length > 0 && !selectedCustomer) {
    setSelectedCustomer(customers[0].name);
    if (customers[0].email) {
      setCustomerEmail(customers[0].email);
    }
  }

  const handleConfirm = () => {
    const data = {
      orderIds: selectedOrders.map((order) => order.id),
      invoiceDate: invoiceDate.toISOString(),
      invoiceSymbol,
      autoIssue,
      sendEmail,
      sendToTaxAuthority,
      customerEmail: sendEmail ? customerEmail : undefined
    };
    onConfirm(data);
  };

  const handleCustomerChange = (event) => {
    const customerName = event.target.value;
    setSelectedCustomer(customerName);
    
    const customer = customers.find((c) => c.name === customerName);
    if (customer && customer.email) {
      setCustomerEmail(customer.email);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">Phát hành hóa đơn</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseCircle />
          </IconButton>
        </Stack>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
              Hóa đơn cho đơn hàng: {selectedOrders.map((o) => o.code).join(', ')}
            </Typography>
          </Grid>

          <Grid item xs={6}>
            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={viLocale}>
              <DatePicker
                label="Ngày hóa đơn"
                value={invoiceDate}
                onChange={(newValue) => setInvoiceDate(newValue)}
                format="dd/MM/yyyy"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: 'small'
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Ký hiệu"
              value={invoiceSymbol}
              onChange={(e) => setInvoiceSymbol(e.target.value)}
              placeholder="Nhập ký hiệu hóa đơn"
            />
          </Grid>

          {customers.length > 0 && (
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                select
                label="Khách hàng"
                value={selectedCustomer}
                onChange={handleCustomerChange}
              >
                {customers.map((customer) => (
                  <MenuItem key={customer.id} value={customer.name}>
                    <Box>
                      <Typography variant="body2" fontWeight={500}>
                        {customer.name}
                      </Typography>
                      {customer.phone && (
                        <Typography variant="caption" color="textSecondary">
                          {customer.phone}
                        </Typography>
                      )}
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          <Grid item xs={12}>
            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                Kỹ thuật phát hành hóa đơn
              </Typography>
              
              <FormControlLabel
                control={<Checkbox checked={autoIssue} onChange={(e) => setAutoIssue(e.target.checked)} />}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={500}>
                      Cả ba bước
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Phát hành hóa đơn tự động
                    </Typography>
                  </Box>
                }
              />

              <FormControlLabel
                control={<Checkbox checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={500}>
                      Gửi hóa đơn cho khách hàng
                    </Typography>
                  </Box>
                }
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={sendToTaxAuthority}
                    onChange={(e) => setSendToTaxAuthority(e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={500}>
                      Chọn hóa đơn chờ gửi bộ nhớ
                    </Typography>
                  </Box>
                }
              />
            </Stack>
          </Grid>

          {sendEmail && (
            <>
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Tên người nhận
                </Typography>
                <Typography variant="body2">{selectedCustomer}</Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  label="Email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Nhập email nhận hóa đơn..."
                  helperText="Email sẽ nhận hóa đơn điện tử"
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={emailToInvoiceLink}
                      onChange={(e) => setEmailToInvoiceLink(e.target.checked)}
                    />
                  }
                  label={
                    <Typography variant="body2">Gửi kiểm tra/dùng cho khách hàng</Typography>
                  }
                />
              </Grid>
            </>
          )}
        </Grid>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} color="secondary" variant="outlined">
          Hủy
        </Button>
        <Button onClick={handleConfirm} variant="contained" startIcon={<TickCircle />}>
          Phát hành
        </Button>
      </DialogActions>
    </Dialog>
  );
}

InvoiceIssueDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  selectedOrders: PropTypes.array,
  onConfirm: PropTypes.func.isRequired
};
