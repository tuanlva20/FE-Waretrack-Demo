import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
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

// project-imports
import MainCard from 'components/MainCard';
import TabPanel from 'components/TabPanel';
import TablePagination from 'components/third-party/react-table/TablePagination';
import { PurchaseImportStatus } from 'types/purchaseImport';
import AlertPurchaseImportDelete from './AlertPurchaseImportDelete';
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

  // Delete dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteData, setDeleteData] = useState(null);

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

  // Handle delete button click - show confirm dialog
  const handleDeleteClick = useCallback((row) => {
    setDeleteData(row);
    setShowDeleteDialog(true);
  }, []);

  // Handle delete dialog close
  const handleDeleteClose = useCallback((shouldRefresh) => {
    setShowDeleteDialog(false);
    setDeleteData(null);
    if (shouldRefresh && onDelete) {
      onDelete(deleteData, true); // Pass true to indicate successful deletion
    }
  }, [onDelete, deleteData]);

  const isAllSelected = filteredData.length > 0 && filteredData.every(item => selectedIds.includes(item.id));
  const isSomeSelected = selectedIds.length > 0 && !isAllSelected;

  return (
    <>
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
                  <TableRow>
                    <TableCell sx={{ width: 50, fontWeight: 600, fontSize: '0.8125rem' }} />
                    <TableCell padding="checkbox" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                      <Checkbox
                        checked={isAllSelected}
                        indeterminate={isSomeSelected}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Mã nhập hàng</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Thời gian tạo</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Thời gian duyệt</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Người duyệt</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Nhà cung cấp</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Tổng số lượng</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Tổng số mặt hàng</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Trạng thái</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>Hành động</TableCell>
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
                      onDelete={handleDeleteClick}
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

      {/* Delete Confirmation Dialog */}
      {deleteData && (
        <AlertPurchaseImportDelete
          id={deleteData.id}
          code={deleteData.code}
          open={showDeleteDialog}
          handleClose={handleDeleteClose}
        />
      )}
    </>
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
