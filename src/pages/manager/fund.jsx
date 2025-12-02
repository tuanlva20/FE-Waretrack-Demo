import { useCallback, useEffect, useMemo, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

// project-imports
import {
    deleteFundTransaction,
    getFundStatistics,
    getFundTransactionsList
} from 'api/fund';
import { openSnackbar } from 'api/snackbar';
import { GRID_COMMON_SPACING } from 'config';
import FundDialog from 'sections/manager/fund/FundDialog';
import FundStatisticsCard from 'sections/manager/fund/FundStatisticsCard';
import FundTable from 'sections/manager/fund/FundTable';
import { DEFAULT_FUND_FILTERS, TRANSACTION_TYPE_LABELS } from 'types/fund';
import { parseApiError } from 'utils/errorHandler';

// assets
import {
    ArrowRotateLeft,
    DocumentDownload,
    DollarCircle,
    ExportSquare,
    MoneyRecive,
    MoneySend,
    SearchNormal1,
    Setting4,
    Wallet3
} from 'iconsax-reactjs';

// ==============================|| FUND MANAGEMENT PAGE ||============================== //

export default function FundManagementPage() {
  // States for filters
  const [filters, setFilters] = useState(DEFAULT_FUND_FILTERS);
  const [searchInput, setSearchInput] = useState('');

  // States for data
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState('receipt'); // 'receipt' or 'payment'
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Fetch transactions list
  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getFundTransactionsList(filters);
      setTransactions(response.transactions || []);
      setPagination(response.pagination);
    } catch (error) {
      const parsedError = parseApiError(error);
      openSnackbar({
        open: true,
        message: parsedError.message || 'Không thể tải danh sách phiếu thu chi',
        variant: 'alert',
        alert: { color: 'error' }
      });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch statistics
  const fetchStatistics = useCallback(async () => {
    setLoadingStats(true);
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const data = await getFundStatistics(params);
      setStatistics(data);
    } catch (error) {
      const parsedError = parseApiError(error);
      console.error('Error fetching statistics:', parsedError);
      // Don't show error for statistics as it's not critical
    } finally {
      setLoadingStats(false);
    }
  }, [filters.startDate, filters.endDate]);

  // Initial load
  useEffect(() => {
    fetchTransactions();
    fetchStatistics();
  }, [fetchTransactions, fetchStatistics]);

  // Handle search
  const handleSearch = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchInput,
      page: 1
    }));
  }, [searchInput]);

  // Handle search on Enter
  const handleSearchKeyPress = useCallback(
    (event) => {
      if (event.key === 'Enter') {
        handleSearch();
      }
    },
    [handleSearch]
  );

  // Handle filter change
  const handleFilterChange = useCallback((field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: 1 // Reset to first page
    }));
  }, []);

  // Handle page change
  const handlePageChange = useCallback((newPage) => {
    setFilters((prev) => ({
      ...prev,
      page: newPage
    }));
  }, []);

  // Handle page size change
  const handlePageSizeChange = useCallback((newPageSize) => {
    setFilters((prev) => ({
      ...prev,
      pageSize: newPageSize,
      page: 1
    }));
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    fetchTransactions();
    fetchStatistics();
  }, [fetchTransactions, fetchStatistics]);

  // Handle reset filters
  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FUND_FILTERS);
    setSearchInput('');
  }, []);

  // Handle create receipt
  const handleCreateReceipt = useCallback(() => {
    setDialogType('receipt');
    setSelectedTransaction(null);
    setDialogOpen(true);
  }, []);

  // Handle create payment
  const handleCreatePayment = useCallback(() => {
    setDialogType('payment');
    setSelectedTransaction(null);
    setDialogOpen(true);
  }, []);

  // Handle edit transaction
  const handleEdit = useCallback((transaction) => {
    setDialogType(transaction.type);
    setSelectedTransaction(transaction);
    setDialogOpen(true);
  }, []);

  // Handle view transaction detail
  const handleView = useCallback((transaction) => {
    // TODO: Implement view detail dialog
    console.log('View transaction:', transaction);
  }, []);

  // Handle delete transaction
  const handleDelete = useCallback(
    async (transactionId) => {
      if (!window.confirm('Bạn có chắc chắn muốn xóa phiếu thu chi này?')) {
        return;
      }

      try {
        await deleteFundTransaction(transactionId);
        openSnackbar({
          open: true,
          message: 'Xóa phiếu thu chi thành công',
          variant: 'alert',
          alert: { color: 'success' }
        });
        fetchTransactions();
        fetchStatistics();
      } catch (error) {
        const parsedError = parseApiError(error);
        openSnackbar({
          open: true,
          message: parsedError.message || 'Không thể xóa phiếu thu chi',
          variant: 'alert',
          alert: { color: 'error' }
        });
      }
    },
    [fetchTransactions, fetchStatistics]
  );

  // Handle dialog close
  const handleDialogClose = useCallback(
    (success) => {
      setDialogOpen(false);
      setSelectedTransaction(null);
      if (success) {
        fetchTransactions();
        fetchStatistics();
      }
    },
    [fetchTransactions, fetchStatistics]
  );

  // Calculate display statistics
  const displayStatistics = useMemo(() => {
    if (!statistics) {
      return {
        openingBalance: 0,
        totalReceipt: 0,
        totalPayment: 0,
        closingBalance: 0
      };
    }

    const totalReceipts = statistics.totalReceipts || 0;
    const totalPayments = statistics.totalPayments || 0;
    const balance = statistics.balance || 0;
    
    // Calculate opening balance: current balance - receipts + payments
    const openingBalance = balance - totalReceipts + totalPayments;

    return {
      openingBalance,
      totalReceipt: totalReceipts,
      totalPayment: totalPayments,
      closingBalance: balance
    };
  }, [statistics]);

  return (
    <Box>
      {/* Statistics Cards */}
      <Grid container spacing={GRID_COMMON_SPACING} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FundStatisticsCard
            title="Quỹ đầu kỳ"
            amount={displayStatistics.openingBalance}
            color="info.main"
            icon={Wallet3}
            info="Số dư quỹ đầu kỳ"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FundStatisticsCard
            title="Tổng thu"
            amount={displayStatistics.totalReceipt}
            color="success.main"
            icon={MoneyRecive}
            info="Tổng tiền thu trong kỳ"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FundStatisticsCard
            title="Tổng chi"
            amount={displayStatistics.totalPayment}
            color="error.main"
            icon={MoneySend}
            info="Tổng tiền chi trong kỳ"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FundStatisticsCard
            title="Tồn quỹ"
            amount={displayStatistics.closingBalance}
            color="warning.main"
            icon={DollarCircle}
            info="Số dư quỹ hiện tại"
          />
        </Grid>
      </Grid>

      {/* Toolbar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 2,
          alignItems: { xs: 'stretch', sm: 'center' }
        }}
      >
        {/* Search */}
        <TextField
          placeholder="Tìm mã phiếu"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={handleSearchKeyPress}
          size="small"
          sx={{ minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchNormal1 size={20} />
              </InputAdornment>
            ),
            endAdornment: searchInput && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchInput('')}>
                  <ArrowRotateLeft size={16} />
                </IconButton>
              </InputAdornment>
            )
          }}
        />

        {/* Type Filter */}
        <Select
          value={filters.type}
          onChange={(e) => handleFilterChange('type', e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
          displayEmpty
        >
          {Object.entries(TRANSACTION_TYPE_LABELS).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </Select>

        {/* Actions */}
        <Stack direction="row" spacing={1} sx={{ ml: 'auto !important' }}>
          <Button
            variant="contained"
            color="success"
            startIcon={<DocumentDownload />}
            onClick={handleCreateReceipt}
          >
            Lập phiếu thu
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<ExportSquare />}
            onClick={handleCreatePayment}
          >
            Lập phiếu chi
          </Button>
          <IconButton color="secondary" onClick={handleRefresh}>
            <ArrowRotateLeft />
          </IconButton>
          <IconButton color="secondary">
            <Setting4 />
          </IconButton>
        </Stack>
      </Stack>

      {/* Table */}
      <FundTable
        data={transactions}
        pagination={pagination}
        loading={loading}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onEdit={handleEdit}
        onView={handleView}
        onDelete={handleDelete}
      />

      {/* Dialog */}
      {dialogOpen && (
        <FundDialog
          open={dialogOpen}
          onClose={handleDialogClose}
          type={dialogType}
          initialData={selectedTransaction}
        />
      )}
    </Box>
  );
}
