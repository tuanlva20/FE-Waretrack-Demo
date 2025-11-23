import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

// third-party
import { NumericFormat } from 'react-number-format';

// project-imports
import MainCard from 'components/MainCard';
import TabPanel from 'components/TabPanel';
import TablePagination from 'components/third-party/react-table/TablePagination';
import { PurchaseImportStatus } from 'types/purchaseImport';
import PurchaseImportTableRow from './PurchaseImportTableRow';

// assets
import { Add } from 'iconsax-reactjs';

// ==============================|| PURCHASE IMPORT TABLE ||============================== //

export default function PurchaseImportTable({
  data = [],
  loading = false,
  pagination = {},
  selectedIds = [],
  onSelect,
  onSelectAll,
  onView,
  onEdit,
  onDelete,
  onPageChange,
  onPageSizeChange,
  onCreate
}) {
  const [tabValue, setTabValue] = useState(0);

  // Tab configuration
  const tabs = [
    { label: 'Tất cả', status: 'all' },
    { label: 'Phiếu tạm', status: PurchaseImportStatus.TEMPORARY },
    { label: 'Đã nhập hàng', status: PurchaseImportStatus.COMPLETED }
  ];

  // Filter data by tab
  const filteredData = useMemo(() => {
    const currentTab = tabs[tabValue];
    if (currentTab.status === 'all') {
      return data;
    }
    return data.filter(item => item.status === currentTab.status);
  }, [data, tabValue]);

  // Calculate summary
  const summary = useMemo(() => {
    const totalAmount = filteredData.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
    const totalSupplierPayable = filteredData.reduce((sum, item) => sum + (item.supplierPayable || 0), 0);
    return { totalAmount, totalSupplierPayable };
  }, [filteredData]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      const allIds = filteredData.map(item => item.id);
      onSelectAll(allIds);
    } else {
      onSelectAll([]);
    }
  };

  const isAllSelected = filteredData.length > 0 && filteredData.every(item => selectedIds.includes(item.id));
  const isSomeSelected = selectedIds.length > 0 && !isAllSelected;

  return (
    <MainCard content={false}>
      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          {tabs.map((tab, index) => (
            <Tab key={index} label={tab.label} />
          ))}
        </Tabs>
      </Box>

      {/* Create Button */}
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" startIcon={<Add />} onClick={onCreate}>
          Tạo phiếu nhập hàng
        </Button>
      </Box>

      {/* Summary Header */}
      {filteredData.length > 0 && !loading && (
        <Box sx={{ p: 2, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}>
          <Stack direction="row" spacing={4} justifyContent="center">
            <Box>
              <Typography variant="subtitle2" color="text.secondary" align="center">
                Tổng số mặt hàng
              </Typography>
              <Typography variant="h6" align="center">
                {filteredData.length}
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="subtitle2" color="text.secondary" align="center">
                Tổng tiền hàng
              </Typography>
              <Typography variant="h6" align="center">
                <NumericFormat
                  value={summary.totalAmount}
                  displayType="text"
                  thousandSeparator=","
                  decimalScale={0}
                />
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="subtitle2" color="text.secondary" align="center">
                Cần trả NCC
              </Typography>
              <Typography variant="h6" align="center">
                <NumericFormat
                  value={summary.totalSupplierPayable}
                  displayType="text"
                  thousandSeparator=","
                  decimalScale={0}
                />
              </Typography>
            </Box>
          </Stack>
        </Box>
      )}

      {/* Table */}
      {tabs.map((tab, index) => (
        <TabPanel key={index} value={tabValue} index={index}>
          <TableContainer>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <CircularProgress />
              </Box>
            ) : filteredData.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <Typography variant="h6" color="text.secondary">
                  Không có dữ liệu
                </Typography>
              </Box>
            ) : (
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.100' }}>
                    <TableCell sx={{ width: 50 }} />
                    <TableCell padding="checkbox">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        indeterminate={isSomeSelected}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                      />
                    </TableCell>
                    <TableCell sx={{ width: 50 }} />
                    <TableCell>Mã nhập hàng</TableCell>
                    <TableCell>Mã đặt hàng nhập</TableCell>
                    <TableCell>Thời gian</TableCell>
                    <TableCell>Thời gian tạo</TableCell>
                    <TableCell>Nhà cung cấp</TableCell>
                    <TableCell>Người nhập</TableCell>
                    <TableCell align="right">Tổng số lượng</TableCell>
                    <TableCell align="right">Tổng số mặt hàng</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell align="right">Hành động</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredData.map((row, index) => (
                    <PurchaseImportTableRow
                      key={row.id}
                      row={row}
                      index={index}
                      isSelected={selectedIds.includes(row.id)}
                      onSelect={onSelect}
                      onView={onView}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))}
                </TableBody>
              </Table>
            )}
          </TableContainer>

          {/* Pagination */}
          {!loading && filteredData.length > 0 && (
            <>
              <Divider sx={{ mt: 2 }} />
              <Box sx={{ p: 2 }}>
                <TablePagination
                  {...{
                    setPageSize: onPageSizeChange || (() => {}),
                    setPageIndex: onPageChange || (() => {}),
                    getState: () => ({
                      pagination: {
                        pageIndex: (pagination?.page || 1) - 1,
                        pageSize: pagination?.pageSize || 20
                      }
                    }),
                    getPageCount: () => pagination?.totalPages || 0,
                    initialPageSize: pagination?.pageSize || 20
                  }}
                />
              </Box>
            </>
          )}
        </TabPanel>
      ))}
    </MainCard>
  );
}

PurchaseImportTable.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
  pagination: PropTypes.object,
  selectedIds: PropTypes.array,
  onSelect: PropTypes.func,
  onSelectAll: PropTypes.func,
  onView: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onCreate: PropTypes.func
};
