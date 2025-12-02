import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { rankItem } from '@tanstack/match-sorter-utils';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { NumericFormat } from 'react-number-format';

// project-imports
import { getGoodsDetail } from 'api/goods';
import MainCard from 'components/MainCard';
import {
  IndeterminateCheckbox,
  TablePagination
} from 'components/third-party/react-table';
import { getFirstGoodsImageUrl } from 'utils/getGoodsImageUrl';
import AlertBulkDelete from './AlertBulkDelete';
import AlertGoodsDelete from './AlertGoodsDelete';
import GoodsFormDialog from './GoodsFormDialog';
import GoodsFormTableHead from './GoodsFormTable/GoodsFormTableHead';
import GoodsFormTableRow from './GoodsFormTable/GoodsFormTableRow';

// assets
import { Add, ArrowDown2, DocumentUpload, Edit, Refresh, Trash } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  // rank the item
  const itemRank = rankItem(row.getValue(columnId), value);

  // store the ranking info
  addMeta(itemRank);

  // return if the item should be filtered in/out
  return itemRank.passed;
};

// ==============================|| GOODS - TABLE ||============================== //

export default function GoodsTable({ data, pagination, categories, brands, units, loading, onRefresh, onImport, onPageChange, onPageSizeChange }) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'name', desc: false }]);
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  
  // Dialog states
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteData, setDeleteData] = useState(null);
  
  // Menu states
  const [actionsMenuAnchor, setActionsMenuAnchor] = useState(null);

  // Action handlers
  const handleAdd = () => {
    setEditData(null);
    setShowFormDialog(true);
  };

  const handleEdit = async (goods) => {
    try {
      // Load full goods detail including images
      const fullGoodsData = await getGoodsDetail(goods.id);
      
      // Ensure images field is preserved from original data if not in detail response
      if (!fullGoodsData.images && goods.images) {
        fullGoodsData.images = goods.images;
      }
      
      setEditData(fullGoodsData);
      setShowFormDialog(true);
    } catch (error) {
      console.error('Error loading goods detail:', error);
      // Fallback to using goods data from list
      setEditData(goods);
      setShowFormDialog(true);
    }
  };

  const handleDelete = (goods) => {
    setDeleteData(goods);
    setShowDeleteDialog(true);
  };

  // Columns config đầy đủ cho table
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
        header: 'Hành động',
        id: 'actions',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <Stack direction="row" spacing={0.5} justifyContent="center">
            <Tooltip title="Sửa">
              <IconButton
                color="primary"
                size="small"
                onClick={() => handleEdit(row.original)}
                sx={{
                  '& svg': {
                    shapeRendering: 'geometricPrecision',
                    textRendering: 'geometricPrecision',
                    imageRendering: 'crisp-edges',
                    WebkitFontSmoothing: 'antialiased',
                    MozOsxFontSmoothing: 'grayscale'
                  }
                }}
              >
                <Edit size={16} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xóa">
              <IconButton
                color="error"
                size="small"
                onClick={() => handleDelete(row.original)}
                sx={{
                  '& svg': {
                    shapeRendering: 'geometricPrecision',
                    textRendering: 'geometricPrecision',
                    imageRendering: 'crisp-edges',
                    WebkitFontSmoothing: 'antialiased',
                    MozOsxFontSmoothing: 'grayscale'
                  }
                }}
              >
                <Trash size={16} />
              </IconButton>
            </Tooltip>
          </Stack>
        )
      },
      { 
        header: 'STT', 
        accessorKey: 'id', 
        meta: { align: 'center' },
        cell: ({ row }) => row.index + 1
      },
      {
        header: 'Mã hàng',
        accessorKey: 'code',
        cell: ({ getValue }) => (
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Tên hàng',
        accessorKey: 'name',
        meta: { 
          align: 'left',
          style: { minWidth: '300px', width: '350px' }
        },
        cell: ({ getValue, row }) => {
          const imageUrl = getFirstGoodsImageUrl(row.original.images);
          
          return (
            <Stack direction="row" spacing={2} alignItems="center">
              {/* Hình ảnh sản phẩm */}
              <Avatar
                src={imageUrl}
                alt={getValue()}
                variant="rounded"
                sx={{ 
                  width: 48, 
                  height: 48,
                  bgcolor: 'grey.100',
                  flexShrink: 0
                }}
              >
                {/* Fallback icon nếu không có hình */}
                {!imageUrl && (
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    SP
                  </Typography>
                )}
              </Avatar>
              
              {/* Thông tin sản phẩm */}
              <Stack sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                  {getValue()}
                </Typography>
                {row.original.description && (
                  <Typography variant="caption" color="textSecondary" noWrap>
                    {row.original.description}
                  </Typography>
                )}
              </Stack>
            </Stack>
          );
        }
      },
      {
        header: 'Nhóm hàng',
        accessorKey: 'categoryName',
        meta: { 
          align: 'left',
          style: { minWidth: '100px', width: '120px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="body2">
            {getValue() || '-'}
          </Typography>
        )
      },
      {
        header: 'Thương hiệu',
        meta: { 
          align: 'left',
          style: { minWidth: '100px', width: '120px' }
        },
        accessorKey: 'brandName',
        cell: ({ getValue }) => (
          <Typography variant="body2">
            {getValue() || '-'}
          </Typography>
        )
      },
      {
        header: 'Giá vốn',
        accessorKey: 'costPrice',
        meta: { align: 'right' },
        cell: ({ getValue }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
            <NumericFormat
              value={getValue()}
              displayType="text"
              thousandSeparator=","
              style={{ fontWeight: 500 }}
            />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              ₫
            </Typography>
          </Box>
        )
      },
      {
        header: 'Giá bán',
        accessorKey: 'salePrice',
        meta: { align: 'right' },
        cell: ({ getValue }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
            <NumericFormat
              value={getValue()}
              displayType="text"
              thousandSeparator=","
              style={{ fontWeight: 600, color: theme.palette.primary.main }}
            />
            <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
              ₫
            </Typography>
          </Box>
        )
      },
      {
        header: 'Tồn kho',
        accessorKey: 'stock',
        meta: { align: 'center'},
        cell: ({ getValue }) => {
          const stock = getValue();
          const color = stock > 0 ? 'primary' : 'error';
          return (
            <Chip 
              label={stock} 
              size="small" 
              color={color}
              variant="filled"
              sx={{ fontWeight: 600 }}
            />
          );
        }
      },
      {
        header: 'Đơn đang giao',
        accessorKey: 'totalDeliveringOrders',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const value = getValue() || 0;
          return (
            <Chip 
              label={value} 
              size="small" 
              color={value > 0 ? 'warning' : 'default'}
              variant={value > 0 ? 'filled' : 'outlined'}
              sx={{ fontWeight: 600 }}
            />
          );
        }
      },
      {
        header: 'Đơn tạm',
        accessorKey: 'totalTemporaryOrders',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const value = getValue() || 0;
          return (
            <Chip 
              label={value} 
              size="small" 
              color={value > 0 ? 'secondary' : 'default'}
              variant={value > 0 ? 'filled' : 'outlined'}
              sx={{ fontWeight: 600 }}
            />
          );
        }
      },
      {
        header: 'Đơn vị tính',
        accessorKey: 'unitName',
        meta: { 
          align: 'center',
          style: { minWidth: '150px', width: '200px' }
        },
        cell: ({ row }) => {
          const basicUnitName = row.original.basicUnitName || row.original.unitName || '-';
          const additionalUnits = row.original.additionalUnits || [];
          
          // Build unit display: basicUnitName, unitName1, unitName2, ...
          const unitNames = [basicUnitName];
          if (additionalUnits.length > 0) {
            additionalUnits.forEach(unit => {
              if (unit.unitName) {
                unitNames.push(unit.unitName);
              }
            });
          }
          
          const displayText = unitNames.join(', ');
          
          return (
            <Tooltip title={displayText} arrow>
              <Typography 
                variant="body2"
                sx={{ 
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '100%'
                }}
              >
                {displayText}
              </Typography>
            </Tooltip>
          );
        }
      },
      {
        header: 'Trạng thái',
        accessorKey: 'isActive',
        meta: { align: 'center' },
        cell: ({ getValue }) => (
          <Chip 
            label={getValue() ? 'Hoạt động' : 'Ngừng hoạt động'} 
            size="small" 
            color={getValue() ? 'success' : 'default'}
            variant={getValue() ? 'filled' : 'outlined'}
          />
        )
      }
    ];
  }, [theme, handleEdit, handleDelete]);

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

  const handleFormClose = (shouldRefresh) => {
    setShowFormDialog(false);
    setEditData(null);
    if (shouldRefresh && onRefresh) {
      onRefresh();
    }
  };

  const handleDeleteClose = (shouldRefresh) => {
    setShowDeleteDialog(false);
    setDeleteData(null);
    if (shouldRefresh && onRefresh) {
      onRefresh();
    }
  };

  const handleBulkDeleteClose = (shouldRefresh) => {
    setShowBulkDeleteDialog(false);
    setRowSelection({}); // Clear selection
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
    setActionsMenuAnchor(null); // Close menu
    setShowBulkDeleteDialog(true);
  };

  // Get selected rows data
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedIds = selectedRows.map(row => row.original.id);
  const selectedCount = selectedIds.length;

  return (
    <>
      <MainCard content={false}>
        {/* Toolbar */}
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', p: 3 }}
        >
          <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
            <Typography variant="body2" color="textSecondary">
              Hiển thị {data.length} / {pagination?.total || 0} hàng hóa
            </Typography>
            
            {/* Row Selection Info - Improved position */}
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
                  {selectedCount} hàng được chọn
                </Typography>
              </Box>
            )}
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
            {/* Bulk Actions Button */}
            {selectedCount > 0 && (
              <Button
                variant="outlined"
                color="primary"
                endIcon={<ArrowDown2 size={16} />}
                onClick={handleActionsMenuOpen}
                sx={{ mr: 1 }}
              >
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
                horizontal: 'left',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1,
                    minWidth: 200,
                    '& .MuiMenuItem-root': {
                      px: 2,
                      py: 1,
                    },
                  },
                },
              }}
            >
              <MenuItem onClick={handleBulkDelete} sx={{ color: 'error.main' }}>
                <ListItemIcon>
                  <Trash size={18} color="currentColor" />
                </ListItemIcon>
                <ListItemText primary="Xóa hàng loạt" />
              </MenuItem>
              {/* Có thể thêm các hành động khác ở đây trong tương lai */}
            </Menu>
            
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAdd}
            >
              Thêm hàng hóa
            </Button>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={onRefresh}
              disabled={loading}
            >
              Làm mới
            </Button>
            <Button
              variant="contained"
              startIcon={<DocumentUpload />}
              onClick={onImport}
              color="secondary"
            >
              Import Excel
            </Button>
          </Stack>
        </Stack>

        {/* Table */}
        <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
          <Table stickyHeader>
            <TableHead>
              <GoodsFormTableHead table={table} />
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <GoodsFormTableRow 
                  key={row.id}
                  row={row}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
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
                  console.log('TablePagination getState:', { pagination, state });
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
      <GoodsFormDialog
        open={showFormDialog}
        onClose={handleFormClose}
        editData={editData}
        categories={categories}
        brands={brands}
        units={units}
      />

      {/* Delete Confirmation Dialog */}
      {deleteData && (
        <AlertGoodsDelete
          id={deleteData.id}
          title={deleteData.name}
          open={showDeleteDialog}
          handleClose={handleDeleteClose}
        />
      )}

      {/* Bulk Delete Confirmation Dialog */}
      <AlertBulkDelete
        selectedIds={selectedIds}
        selectedCount={selectedCount}
        open={showBulkDeleteDialog}
        handleClose={handleBulkDeleteClose}
      />
    </>
  );
}

GoodsTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  categories: PropTypes.array,
  brands: PropTypes.array,
  units: PropTypes.array,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onImport: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func
};
