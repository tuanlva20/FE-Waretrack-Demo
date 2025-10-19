import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { rankItem } from '@tanstack/match-sorter-utils';
import { getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';

// project-imports
import MainCard from 'components/MainCard';
import { IndeterminateCheckbox, TablePagination } from 'components/third-party/react-table';
import AlertEmployeeDelete from './AlertEmployeeDelete';
import EmployeeFormDialog from './EmployeeFormDialog';
import EmployeeTableHead from './EmployeeTableHead';
import EmployeeTableRow from './EmployeeTableRow';

// assets
import { Add, ArrowDown2, Refresh, Trash } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  // rank the item
  const itemRank = rankItem(row.getValue(columnId), value);

  // store the ranking info
  addMeta(itemRank);

  // return if the item should be filtered in/out
  return itemRank.passed;
};

// ==============================|| EMPLOYEE - TABLE ||============================== //

export default function EmployeeTable({ data, pagination, loading, onRefresh, onAdd, onPageChange, onPageSizeChange, onBulkDelete }) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'fullName', desc: false }]);
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');

  // Dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteData, setDeleteData] = useState(null);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editData, setEditData] = useState(null);

  // Menu states
  const [actionsMenuAnchor, setActionsMenuAnchor] = useState(null);

  // Action handlers
  const handleAdd = () => {
    setEditData(null);
    setShowFormDialog(true);
  };

  const handleEdit = (employee) => {
    setEditData(employee);
    setShowFormDialog(true);
  };

  const handleDelete = (employee) => {
    setDeleteData(employee);
    setShowDeleteDialog(true);
  };

  const handleFormClose = () => {
    setShowFormDialog(false);
    setEditData(null);
  };

  const handleFormSuccess = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  // Columns config
  const columns = useMemo(() => {
    return [
      {
        id: 'Row Selection',
        header: ({ table }) => (
          <IndeterminateCheckbox
            {...{
              checked: table.getIsAllRowsSelected(),
              indeterminate: table.getIsSomeRowsSelected(),
              onChange: table.getToggleAllRowsSelectedHandler()
            }}
          />
        ),
        cell: ({ row }) => (
          <IndeterminateCheckbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler()
            }}
          />
        )
      },
      {
        header: 'STT',
        accessorKey: 'id',
        meta: { align: 'center' },
        cell: ({ row }) => row.index + 1
      },
      {
        header: 'Mã nhân viên',
        accessorKey: 'code',
        cell: ({ getValue }) => (
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Tên nhân viên',
        accessorKey: 'fullName',
        meta: {
          align: 'left',
          style: { minWidth: '200px', width: '250px' }
        }
      },
      {
        header: 'Email',
        accessorKey: 'email',
        meta: {
          align: 'left',
          style: { minWidth: '180px', width: '200px' }
        }
      },
      {
        header: 'Số điện thoại',
        accessorKey: 'phone',
        meta: {
          align: 'left',
          style: { minWidth: '120px', width: '140px' }
        }
      },
      {
        header: 'Trạng thái',
        accessorKey: 'status',
        meta: { align: 'center' }
      },
      {
        header: 'Phòng ban',
        accessorKey: 'departmentName',
        meta: {
          align: 'left',
          style: { minWidth: '120px', width: '140px' }
        }
      },
      {
        header: 'Chức danh',
        accessorKey: 'positionName',
        meta: {
          align: 'left',
          style: { minWidth: '120px', width: '140px' }
        }
      },
      {
        header: 'Nợ',
        accessorKey: 'debtAmount',
        meta: { align: 'right' }
      },
      {
        header: 'Tạm ứng',
        accessorKey: 'advanceAmount',
        meta: { align: 'right' }
      },
      {
        header: 'Hành động',
        id: 'actions',
        meta: { align: 'center' }
      }
    ];
  }, []);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      rowSelection,
      globalFilter
    },
    enableRowSelection: true,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: fuzzyFilter,
    debugTable: true,
    // Server-side pagination
    manualPagination: true,
    pageCount: pagination?.totalPages || 0,
    // Disable client-side filtering and sorting since we're using server-side
    enableGlobalFilter: false,
    enableSorting: false
  });

  const handleDeleteClose = (shouldRefresh) => {
    setShowDeleteDialog(false);
    setDeleteData(null);
    if (shouldRefresh && onRefresh) {
      onRefresh();
    }
  };

  const handleActionsMenuOpen = (event) => {
    setActionsMenuAnchor(event.currentTarget);
  };

  const handleActionsMenuClose = () => {
    setActionsMenuAnchor(null);
  };

  const handleBulkDelete = () => {
    setActionsMenuAnchor(null);
    const selectedIds = table.getFilteredSelectedRowModel().rows.map((row) => row.original.id);
    if (onBulkDelete) {
      onBulkDelete(selectedIds);
    }
  };

  // Get selected rows data
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedIds = selectedRows.map((row) => row.original.id);
  const selectedCount = selectedIds.length;

  return (
    <>
      <MainCard content={false}>
        {/* Toolbar */}
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
          <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
            <Typography variant="body2" color="textSecondary">
              Hiển thị {data.length} / {pagination?.total || 0} nhân viên
            </Typography>

            {/* Row Selection Info */}
            {selectedCount > 0 && (
              <Box
                sx={{
                  px: 2,
                  py: 0.5,
                  borderRadius: 1,
                  bgcolor: 'primary.lighter',
                  border: 1,
                  borderColor: 'primary.200'
                }}
              >
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 500 }}>
                  {selectedCount} nhân viên được chọn
                </Typography>
              </Box>
            )}
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
            {/* Bulk Actions Button */}
            {selectedCount > 0 && (
              <Button variant="outlined" color="primary" endIcon={<ArrowDown2 size={16} />} onClick={handleActionsMenuOpen} sx={{ mr: 1 }}>
                Hành động ({selectedCount})
              </Button>
            )}

            {/* Actions Menu */}
            <Menu
              anchorEl={actionsMenuAnchor}
              open={Boolean(actionsMenuAnchor)}
              onClose={handleActionsMenuClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left'
              }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1,
                    minWidth: 200,
                    '& .MuiMenuItem-root': {
                      px: 2,
                      py: 1
                    }
                  }
                }
              }}
            >
              <MenuItem onClick={handleBulkDelete} sx={{ color: 'error.main' }}>
                <ListItemIcon>
                  <Trash size={18} color="currentColor" />
                </ListItemIcon>
                <ListItemText primary="Xóa hàng loạt" />
              </MenuItem>
            </Menu>

            <Button variant="contained" startIcon={<Add />} onClick={handleAdd}>
              Thêm nhân viên
            </Button>
            <Button variant="outlined" startIcon={<Refresh />} onClick={onRefresh} disabled={loading}>
              Làm mới
            </Button>
          </Stack>
        </Stack>

        {/* Table */}
        <TableContainer sx={{ maxHeight: 'calc(100vh - 250px)' }}>
          <Table stickyHeader size="small" sx={{ '& .MuiTableCell-root': { py: 1 } }}>
            <TableHead>
              <EmployeeTableHead table={table} />
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <EmployeeTableRow key={row.id} row={row} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <>
          <Divider />
          <Box sx={{ p: 2 }}>
            <TablePagination
              {...{
                setPageSize: onPageSizeChange ? (pageSize) => onPageSizeChange(pageSize) : table.setPageSize,
                setPageIndex: onPageChange ? (pageIndex) => onPageChange(pageIndex) : table.setPageIndex,
                getState: () => {
                  const state = {
                    pagination: {
                      pageIndex: (pagination?.page || 1) - 1, // Convert 1-based to 0-based
                      pageSize: pagination?.pageSize || 10
                    }
                  };
                  return state;
                },
                getPageCount: () => pagination?.totalPages || 0,
                initialPageSize: pagination?.pageSize || 10
              }}
            />
          </Box>
        </>
      </MainCard>

      {/* Form Dialog */}
      <EmployeeFormDialog open={showFormDialog} onClose={handleFormClose} employee={editData} onSuccess={handleFormSuccess} />

      {/* Delete Confirmation Dialog */}
      {deleteData && (
        <AlertEmployeeDelete id={deleteData.id} title={deleteData.fullName} open={showDeleteDialog} handleClose={handleDeleteClose} />
      )}
    </>
  );
}

EmployeeTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onAdd: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onBulkDelete: PropTypes.func
};
