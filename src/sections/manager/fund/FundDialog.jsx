import PropTypes from 'prop-types';
import { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';

// material-ui
import AppBar from '@mui/material/AppBar';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Slide from '@mui/material/Slide';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// third-party
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// project-imports
import {
  createPayment,
  createReceipt,
  formatTransactionForAPI,
  getPaymentCategories,
  getReceiptCategories,
  searchPersons,
  validateFundTransaction
} from 'api/fund';
import { getOrderList, getUsersList } from 'api/order';
import { openSnackbar } from 'api/snackbar';
import { PAYMENT_METHOD, PAYMENT_METHOD_LABELS, PERSON_TYPE } from 'types/fund';
import { parseApiError } from 'utils/errorHandler';

// assets
import { Add, CloseCircle, Eye, Printer, Save2 } from 'iconsax-reactjs';

// ==============================|| TRANSITION ||============================== //

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

// ==============================|| VALIDATION SCHEMA ||============================== //

const transactionSchema = yup.object().shape({
  code: yup.string().max(50, 'Mã phiếu không được vượt quá 50 ký tự'),
  transactionDate: yup.date().required('Thời gian là bắt buộc'),
  // categoryId: yup.number().required('Loại thu/chi là bắt buộc'), // Commented out - field removed from UI
  amount: yup.number().min(1, 'Số tiền phải lớn hơn 0').required('Số tiền là bắt buộc'),
  personType: yup.string().required('Đối tượng là bắt buộc'),
  personId: yup.number().required('Tên người nộp/nhận là bắt buộc').nullable(),
  employeeId: yup.number().required('Nhân viên là bắt buộc'),
  notes: yup.string().max(500, 'Ghi chú không được vượt quá 500 ký tự'),
  isAccountingConfirmed: yup.boolean()
});

// ==============================|| FUND DIALOG ||============================== //

export default function FundDialog({ open, onClose, type = 'receipt', initialData = null, orderData = null }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // States
  const [categories, setCategories] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [persons, setPersons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [loadingPersons, setLoadingPersons] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);

  // Form
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(transactionSchema),
    defaultValues: {
      code: '',
      transactionDate: new Date(),
      categoryId: '',
      amount: 0,
      personType: PERSON_TYPE.CUSTOMER,
      personId: null,
      employeeId: '',
      paymentMethod: PAYMENT_METHOD.CASH,
      bankAccountId: null,
      notes: '',
      isAccountingConfirmed: false
    }
  });

  const personType = watch('personType');
  const amount = watch('amount');
  const employeeId = watch('employeeId');
  const personId = watch('personId');
  const paymentMethod = watch('paymentMethod');
  const bankAccountId = watch('bankAccountId');

  // Check if form is valid for submission
  const isFormValid = useMemo(() => {
    return amount > 0 && employeeId && personId;
  }, [amount, employeeId, personId]);

  // Dialog title
  const dialogTitle = useMemo(() => {
    const typeLabel = type === 'receipt' ? 'thu' : 'chi';
    return initialData ? `Sửa phiếu ${typeLabel}` : `Lập phiếu ${typeLabel}`;
  }, [type, initialData]);

  // Load categories
  const loadCategories = useCallback(async () => {
    setLoadingCategories(true);
    try {
      const fetchFunc = type === 'receipt' ? getReceiptCategories : getPaymentCategories;
      const data = await fetchFunc();
      setCategories(data);
      
      // Set default category if available
      if (data.length > 0 && !initialData) {
        const defaultCategory = data.find((cat) => cat.isDefault);
        if (defaultCategory) {
          setValue('categoryId', defaultCategory.id);
        }
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      openSnackbar({
        open: true,
        message: 'Không thể tải danh sách loại thu/chi',
        variant: 'alert',
        alert: { color: 'error' }
      });
    } finally {
      setLoadingCategories(false);
    }
  }, [type, initialData, setValue]);

  // Load employees
  const loadEmployees = useCallback(async () => {
    setLoadingEmployees(true);
    try {
      const data = await getUsersList();
      setEmployees(data);
    } catch (error) {
      console.error('Error loading employees:', error);
      openSnackbar({
        open: true,
        message: 'Không thể tải danh sách nhân viên',
        variant: 'alert',
        alert: { color: 'error' }
      });
    } finally {
      setLoadingEmployees(false);
    }
  }, []);

  // Load bank accounts
  const loadBankAccounts = useCallback(async () => {
    try {
      // Mock data - replace with actual API call
      const mockBankAccounts = [
        {
          id: 1,
          bankName: 'BIDV',
          accountNumber: '6200979999',
          accountName: 'Lương Vũ Hoàng My',
          branch: 'Chi nhánh Pleiku',
          qrCode: 'https://api.vietqr.io/image/970436-0123456789-compact.jpg'
        },
        {
          id: 2,
          bankName: 'Vietinbank',
          accountNumber: '62029999',
          accountName: 'Vũ Thị Bích Hà',
          branch: 'Chi nhánh Pleiku',
          qrCode: 'https://api.vietqr.io/image/970407-9876543210-compact.jpg'
        }
      ];
      setBankAccounts(mockBankAccounts);
    } catch (error) {
      console.error('Error loading bank accounts:', error);
    }
  }, []);

  // Search persons
  const handleSearchPersons = useCallback(
    async (searchTerm) => {
      if (!searchTerm || searchTerm.length < 2) {
        setPersons([]);
        return;
      }

      setLoadingPersons(true);
      try {
        const data = await searchPersons(searchTerm, personType, 20);
        setPersons(data);
      } catch (error) {
        console.error('Error searching persons:', error);
      } finally {
        setLoadingPersons(false);
      }
    },
    [personType]
  );

  // Search orders (only for receipt type)
  const handleSearchOrders = useCallback(async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setOrders([]);
      return;
    }

    setLoadingOrders(true);
    try {
      const response = await getOrderList({
        search: searchTerm,
        page: 1,
        pageSize: 20,
        sortBy: 'createdAt',
        sortDirection: 'desc'
      });
      setOrders(response.orders || []);
    } catch (error) {
      console.error('Error searching orders:', error);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // Calculate total amount from selected orders
  useEffect(() => {
    if (selectedOrders.length > 0) {
      const total = selectedOrders.reduce((sum, order) => {
        // Calculate from items if totalAmount not available
        const orderTotal = order.totalAmount || 
          ((order.items?.reduce((itemSum, item) => itemSum + item.totalPrice, 0) || 0) - (order.discountAmount || 0));
        return sum + orderTotal;
      }, 0);
      setValue('amount', total);
    }
  }, [selectedOrders, setValue]);

  // Initialize with orderData if provided
  useEffect(() => {
    if (orderData && open) {
      // Set selected orders with the provided order
      setSelectedOrders([orderData]);
      
      // Set amount from order
      const finalTotal = (orderData.items?.reduce((sum, item) => sum + item.totalPrice, 0) || 0) - (orderData.discountAmount || 0);
      setValue('amount', finalTotal);
      
      // Set person from order (customer or receiver)
      if (orderData.customer) {
        const customerPerson = {
          id: orderData.customer.id,
          name: orderData.customer.name,
          phone: orderData.customer.phone,
dd
        };
        setPersons([customerPerson]);
        setValue('personId', customerPerson.id);
        setValue('personType', PERSON_TYPE.CUSTOMER);
      } else if (orderData.receiver) {
        const receiverPerson = {
          id: orderData.receiver.id,
          name: orderData.receiver.name,
          phone: orderData.receiver.phone,
          type: PERSON_TYPE.EMPLOYEE
        };
        setPersons([receiverPerson]);
        setValue('personId', receiverPerson.id);
        setValue('personType', PERSON_TYPE.EMPLOYEE);
      }
    }
  }, [orderData, open, setValue]);

  // Initialize form with data
  useEffect(() => {
    if (initialData) {
      reset({
        code: initialData.code || '',
        transactionDate: initialData.transactionDate ? new Date(initialData.transactionDate) : new Date(),
        categoryId: initialData.category?.id || '',
        amount: initialData.amount || 0,
        personType: initialData.person?.type || PERSON_TYPE.CUSTOMER,
        personId: initialData.person?.id || null,
        employeeId: initialData.employee?.id || '',
        notes: initialData.notes || '',
        isAccountingConfirmed: initialData.isAccountingConfirmed || false
      });

      // Set person for autocomplete
      if (initialData.person) {
        setPersons([initialData.person]);
      }
    } else if (!orderData) {
      // Only reset if no orderData (orderData will be handled by its own useEffect)
      reset({
        code: '',
        transactionDate: new Date(),
        categoryId: '',
        amount: 0,
        personType: PERSON_TYPE.CUSTOMER,
        personId: null,
        employeeId: '',
        paymentMethod: PAYMENT_METHOD.CASH,
        bankAccountId: null,
        notes: '',
        isAccountingConfirmed: false
      });
      setPersons([]);
      setSelectedOrders([]);
    }
  }, [initialData, orderData, reset]);

  // Load data on open
  useEffect(() => {
    if (open) {
      loadCategories();
      loadEmployees();
      loadBankAccounts();
    }
  }, [open, loadCategories, loadEmployees, loadBankAccounts]);

  // Handle submit
  const onSubmit = async (data, saveAndPrint = false) => {
    setSubmitting(true);

    try {
      // Validate
      const validation = validateFundTransaction(data, type);
      if (!validation.isValid) {
        openSnackbar({
          open: true,
          message: validation.errors[0],
          variant: 'alert',
          alert: { color: 'error' }
        });
        setSubmitting(false);
        return;
      }

      // Format data - include selectedOrders for receipt type
      const orderIds = selectedOrders.map(order => order.id).filter(id => id);
      
      const dataWithOrders = {
        ...data,
        ...(type === 'receipt' && {
          orderIds
        })
      };
      
      const formattedData = formatTransactionForAPI(dataWithOrders, type);

      // Submit
      const createFunc = type === 'receipt' ? createReceipt : createPayment;
      await createFunc(formattedData);

      openSnackbar({
        open: true,
        message: `${type === 'receipt' ? 'Lập phiếu thu' : 'Lập phiếu chi'} thành công`,
        variant: 'alert',
        alert: { color: 'success' }
      });

      // TODO: Handle print if saveAndPrint is true

      onClose(true); // Pass true to indicate success
    } catch (error) {
      // Handle different error formats
      let errorMessage = 'Có lỗi xảy ra';
      let validationErrors = null;
      
      // Case 1: Custom ErrorCode object (from API wrapper)
      if (error?.errorMessage) {
        errorMessage = error.errorMessage;
        validationErrors = error.validationErrors;
      }
      // Case 2: Axios error with response.data
      else if (error?.response?.data) {
        errorMessage = error.response.data.errorMessage || error.response.data.message;
        validationErrors = error.response.data.validationErrors;
      }
      // Case 3: Use parseApiError as fallback
      else {
        const parsedError = parseApiError(error);
        errorMessage = parsedError.message;
      }
      
      // Display validation errors if available
      if (validationErrors && Object.keys(validationErrors).length > 0) {
        const errorMessages = Object.entries(validationErrors)
          .map(([field, message]) => `• ${message}`)
          .join('\n');
        
        openSnackbar({
          open: true,
          message: `${errorMessage}:\n${errorMessages}`,
          variant: 'alert',
          alert: { color: 'error' }
        });
      } else {
        // Display general error message
        openSnackbar({
          open: true,
          message: errorMessage,
          variant: 'alert',
          alert: { color: 'error' }
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle close
  const handleClose = useCallback(() => {
    if (!submitting) {
      onClose(false);
    }
  }, [submitting, onClose]);

  return (
    <Dialog
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      open={open}
      onClose={handleClose}
      TransitionComponent={Transition}
      keepMounted={false}
    >
      <AppBar sx={{ position: 'relative', boxShadow: 'none' }}>
        <Toolbar>
          <Typography variant="h5" sx={{ flex: 1, color: 'white' }}>
            {dialogTitle}
          </Typography>
          <IconButton edge="end" color="inherit" onClick={handleClose} disabled={submitting}>
            <CloseCircle />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 3 }}>
        <form onSubmit={handleSubmit((data) => onSubmit(data, false))}>
          <Grid container spacing={3}>
            {/* Column 1 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={2.5}>
                {/* Code */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Mã phiếu
                  </Typography>
                  <Controller
                    name="code"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        placeholder="Tự động"
                        fullWidth
                        size="small"
                        error={!!errors.code}
                        helperText={errors.code?.message || ''}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            height: '43px'
                          }
                        }}
                      />
                    )}
                  />
                </Box>

                {/* Transaction Date */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Thời gian
                  </Typography>
                  <Controller
                    name="transactionDate"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DateTimePicker
                          {...field}
                          disabled
                          format="dd/MM/yyyy HH:mm"
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              size: 'small',
                              error: !!errors.transactionDate,
                              helperText: errors.transactionDate?.message,
                              sx: {
                                '& .MuiOutlinedInput-root': {
                                  height: '40px'
                                }
                              }
                            }
                          }}
                        />
                      </LocalizationProvider>
                    )}
                  />
                </Box>

                {/* Category */}
                {/* <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Loại {type === 'receipt' ? 'thu' : 'chi'} <span style={{ color: 'red' }}>*</span>
                  </Typography>
                  <Controller
                    name="categoryId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        displayEmpty
                        fullWidth
                        size="small"
                        disabled={loadingCategories}
                        error={!!errors.categoryId}
                        sx={{ height: '43px' }}
                      >
                        <MenuItem value="" disabled>
                          --Chọn loại {type === 'receipt' ? 'thu' : 'chi'}--
                        </MenuItem>
                        {categories.map((cat) => (
                          <MenuItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                  {errors.categoryId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                      {errors.categoryId.message}
                    </Typography>
                  )}
                </Box> */}

                {/* Payment Method */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Phương thức thanh toán <span style={{ color: 'red' }}>*</span>
                  </Typography>
                  <Controller
                    name="paymentMethod"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        displayEmpty
                        fullWidth
                        size="small"
                        sx={{ height: '43px' }}
                      >
                        {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                          <MenuItem key={value} value={value}>
                            {label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>

                {/* Bank Account - Show only when Transfer is selected */}
                {paymentMethod === PAYMENT_METHOD.TRANSFER && (
                  <Box>
                    <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                      Tài khoản nộp <span style={{ color: 'red' }}>*</span>
                    </Typography>
                    <Stack direction="row" spacing={1}>
                      <Controller
                        name="bankAccountId"
                        control={control}
                        render={({ field }) => (
                          <Select
                            {...field}
                            displayEmpty
                            fullWidth
                            size="small"
                            sx={{ height: '43px'}}
                          >
                            <MenuItem value="" disabled>
                              --Chọn tài khoản--
                            </MenuItem>
                            {bankAccounts.map((account) => (
                              <MenuItem key={account.id} value={account.id}>
                                <Stack>
                                  <Typography variant="body2" fontWeight={600}>
                                    {account.bankName} - {account.accountNumber}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {account.accountName}
                                  </Typography>
                                </Stack>
                              </MenuItem>
                            ))}
                          </Select>
                        )}
                      />
                      {bankAccountId && (
                        <Tooltip title="Xem QR Code" placement="top" arrow>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => setShowQRCode(true)}
                            sx={{
                              border: 1,
                              borderColor: 'primary.main',
                              borderRadius: 1,
                              height: '43px',
                              width: '43px'
                            }}
                          >
                            <Eye size={20} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </Box>
                )}

                {/* Amount */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Tổng tiền {type === 'receipt' ? 'thu' : 'chi'} <span style={{ color: 'red' }}>*</span>
                  </Typography>
                  <Controller
                    name="amount"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="0"
                        error={!!errors.amount}
                        helperText={errors.amount?.message}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            height: '43px'
                          }
                        }}
                        value={field.value !== null && field.value !== undefined ? field.value.toLocaleString('vi-VN') : ''}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^\d]/g, '');
                          if (value === '' || value === '0') {
                            field.onChange(0);
                          } else {
                            const numericValue = parseInt(value);
                            field.onChange(isNaN(numericValue) ? 0 : numericValue);
                          }
                        }}
                        onFocus={(e) => {
                          if (field.value === 0) {
                            setTimeout(() => e.target.select(), 0);
                          }
                        }}
                        onBlur={(e) => {
                          if (e.target.value === '' || e.target.value === '0') {
                            field.onChange(0);
                          }
                        }}
                      />
                    )}
                  />
                </Box>

              </Stack>
            </Grid>

            {/* Column 2 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={2.5}>
                {/* Orders - Only for receipt type */}
                {type === 'receipt' && (
                  <Box>
                    <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                      Thanh toán cho các hóa đơn
                    </Typography>
                    <Tooltip title="Tìm kiếm theo mã hóa đơn, khách hàng, nhân viên,..." placement="top" arrow>
                      <Autocomplete
                        multiple
                        size="small"
                        options={orders}
                        getOptionLabel={(option) => option.code || ''}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        loading={loadingOrders}
                        value={selectedOrders}
                        onChange={(event, newValue) => {
                          setSelectedOrders(newValue);
                        }}
                        onInputChange={(event, newInputValue) => {
                          handleSearchOrders(newInputValue);
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            height: '43px'
                          }
                        }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          placeholder="Tìm kiếm theo mã hóa đơn, khách hàng, nhân viên"
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loadingOrders && <CircularProgress size={20} />}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }}
                        />
                      )}
                      renderOption={(props, option) => (
                        <li {...props}>
                          <Stack spacing={0.5} sx={{ width: '100%' }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Typography variant="body2" fontWeight={600}>
                                {option.code}
                              </Typography>
                              <Chip label={option.status} size="small" color="primary" />
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              Khách: {option.customer?.name || 'N/A'} | NV: {option.employee?.name || 'N/A'}
                            </Typography>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography variant="caption" color="text.secondary">
                                Ngày: {option.orderDate ? new Date(option.orderDate).toLocaleDateString('vi-VN') : 'N/A'}
                              </Typography>
                              <Typography variant="caption" fontWeight={600} color="primary.main">
                                {(option.totalAmount || 0).toLocaleString('vi-VN')} VNĐ
                              </Typography>
                            </Stack>
                          </Stack>
                        </li>
                      )}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            {...getTagProps({ index })}
                            key={option.id}
                            label={option.code}
                            size="small"
                          />
                        ))
                      }
                      />
                    </Tooltip>
                  </Box>
                )}

                {/* Person Search */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Tên người {type === 'receipt' ? 'nộp' : 'nhận'} <span style={{ color: 'red' }}>*</span>
                  </Typography>
                  <Controller
                    name="personId"
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        size="small"
                        options={persons}
                        getOptionLabel={(option) => option.name || ''}
                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                        value={persons.find(p => p.id === field.value) || null}
                        loading={loadingPersons}
                        onChange={(event, newValue) => {
                          field.onChange(newValue?.id || null);
                        }}
                        onInputChange={(event, newInputValue) => {
                          handleSearchPersons(newInputValue);
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            height: '43px'
                          },
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            placeholder="Tìm kiếm"
                            error={!!errors.personId}
                            helperText={errors.personId?.message}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {loadingPersons && <CircularProgress size={20} />}
                                  <Tooltip title={`Thêm người ${type === 'receipt' ? 'nộp' : 'nhận'}`} placement="top" arrow>
                                    <IconButton size="small" sx={{ mr: 0.5 }}>
                                      <Add size={16} />
                                    </IconButton>
                                  </Tooltip>
                                  {params.InputProps.endAdornment}
                                </>
                              )
                            }}
                          />
                        )}
                        renderOption={(props, option) => (
                          <li {...props}>
                            <Stack>
                              <Typography variant="body2">{option.name}</Typography>
                              {option.phone && (
                                <Typography variant="caption" color="text.secondary">
                                  {option.phone}
                                </Typography>
                              )}
                            </Stack>
                          </li>
                        )}
                        disabled={personType === PERSON_TYPE.OTHER}
                      />
                    )}
                  />
                </Box>

                {/* Employee */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Nhân viên {type === 'receipt' ? 'thu' : 'chi'} <span style={{ color: 'red' }}>*</span>
                  </Typography>
                  <Controller
                    name="employeeId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        displayEmpty
                        fullWidth
                        size="small"
                        disabled={loadingEmployees}
                        error={!!errors.employeeId}
                        sx={{
                          height: '43px'
                        }}
                      >
                        <MenuItem value="" disabled>
                          --Chọn nhân viên--
                        </MenuItem>
                        {employees.map((emp) => (
                          <MenuItem key={emp.id} value={emp.id}>
                            {emp.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                  {errors.employeeId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                      {errors.employeeId.message}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </Grid>

            {/* Column 3 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={2.5}>
                {/* Notes */}
                <Box>
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                    Ghi chú
                  </Typography>
                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        placeholder="Nhập ghi chú"
                        multiline
                        rows={4}
                        fullWidth
                        size="small"
                        error={!!errors.notes}
                        helperText={errors.notes?.message}
                      />
                    )}
                  />
                </Box>
              </Stack>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* Actions */}
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button
              variant="outlined"
              color="secondary"
              onClick={handleClose}
              disabled={submitting}
              startIcon={<CloseCircle />}
            >
              Bỏ qua
            </Button>
            <Button
              variant="outlined"
              color="primary"
              onClick={handleSubmit((data) => onSubmit(data, true))}
              disabled={submitting || !isFormValid}
              startIcon={<Printer />}
            >
              Lưu & In
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={submitting || !isFormValid}
              startIcon={submitting ? <CircularProgress size={20} /> : <Save2 />}
            >
              Lưu
            </Button>
          </Stack>
        </form>
      </Box>

      {/* QR Code Dialog */}
      <Dialog
        open={showQRCode}
        onClose={() => setShowQRCode(false)}
        maxWidth="xs"
        fullWidth
      >
        <AppBar sx={{ position: 'relative', boxShadow: 'none' }}>
          <Toolbar>
            <Typography variant="h6" sx={{ flex: 1, color: 'white' }}>
              QR Code Chuyển Khoản
            </Typography>
            <IconButton edge="end" color="inherit" onClick={() => setShowQRCode(false)}>
              <CloseCircle />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 3 }}>
          {bankAccountId && (
            <Stack spacing={2} alignItems="center">
              {/* Bank Account Info */}
              {(() => {
                const selectedAccount = bankAccounts.find(acc => acc.id === bankAccountId);
                if (!selectedAccount) return null;
                
                return (
                  <>
                    <Box sx={{ textAlign: 'center', width: '100%' }}>
                      <Typography variant="h6" fontWeight={600} color="primary.main">
                        {selectedAccount.bankName}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        Số TK: <strong>{selectedAccount.accountNumber}</strong>
                      </Typography>
                      <Typography variant="body2">
                        Chủ TK: <strong>{selectedAccount.accountName}</strong>
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {selectedAccount.branch}
                      </Typography>
                    </Box>

                    <Divider sx={{ width: '100%' }} />

                    {/* QR Code Image */}
                    <Box
                      sx={{
                        width: '100%',
                        maxWidth: 300,
                        aspectRatio: '1/1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'background.paper',
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 2,
                        p: 2
                      }}
                    >
                      <img
                        src={selectedAccount.qrCode}
                        alt="QR Code"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain'
                        }}
                      />
                    </Box>

                    <Typography variant="caption" color="text.secondary" textAlign="center">
                      Quét mã QR để chuyển khoản
                    </Typography>
                  </>
                );
              })()}
            </Stack>
          )}
        </Box>
      </Dialog>
    </Dialog>
  );
}

FundDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  type: PropTypes.oneOf(['receipt', 'payment']).isRequired,
  initialData: PropTypes.object,
  orderData: PropTypes.object
};
