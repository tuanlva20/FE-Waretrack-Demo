import PropTypes from 'prop-types';
import { Fragment, useMemo, useState } from 'react';

// material-ui
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { alpha, useTheme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// third-party
import { rankItem } from '@tanstack/match-sorter-utils';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { NumericFormat } from 'react-number-format';

// project-imports
import MainCard from 'components/MainCard';
import {
  HeaderSort,
  IndeterminateCheckbox,
  RowSelection,
  TablePagination
} from 'components/third-party/react-table';
import { getFirstGoodsImageUrl } from 'utils/getGoodsImageUrl';
import AlertGoodsDelete from './AlertGoodsDelete';
import GoodsFormDialog from './GoodsFormDialog';

// assets
import { Add, DocumentUpload, Edit, Refresh, Trash } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  // rank the item
  const itemRank = rankItem(row.getValue(columnId), value);

  // store the ranking info
  addMeta(itemRank);

  // return if the item should be filtered in/out
  return itemRank.passed;
};

// ==============================|| GOODS - TABLE ||============================== //

export default function GoodsTable({ data, pagination, categories, brands, onRefresh, onImport, onPageChange, onPageSizeChange }) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'name', desc: false }]);
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  
  // Dialog states
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteData, setDeleteData] = useState(null);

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
          style: { minWidth: '200px', width: '250px' }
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
        cell: ({ getValue }) => (
          <Chip 
            label={getValue()} 
            size="small" 
            color="primary" 
            variant="outlined"
          />
        )
      },
      {
        header: 'Thương hiệu',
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
              style={{ fontWeight: 600, color: theme.palette.success.main }}
            />
            <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.success.main }}>
              ₫
            </Typography>
          </Box>
        )
      },
      {
        header: 'Tồn kho',
        accessorKey: 'stock',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const stock = getValue();
          const color = stock > 10 ? 'success' : stock > 0 ? 'warning' : 'error';
          return (
            <Chip 
              label={stock} 
              size="small" 
              color={color}
              variant="filled"
            />
          );
        }
      },
      {
        header: 'Đơn vị',
        accessorKey: 'unit',
        meta: { align: 'center' },
        cell: ({ getValue }) => (
          <Typography variant="body2">
            {getValue()}
          </Typography>
        )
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
              >
                <Edit size={16} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xóa">
              <IconButton
                color="error"
                size="small"
                onClick={() => handleDelete(row.original)}
              >
                <Trash size={16} />
              </IconButton>
            </Tooltip>
          </Stack>
        )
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

  // Action handlers
  const handleAdd = () => {
    setEditData(null);
    setShowFormDialog(true);
  };

  const handleEdit = (goods) => {
    setEditData(goods);
    setShowFormDialog(true);
  };

  const handleDelete = (goods) => {
    setDeleteData(goods);
    setShowDeleteDialog(true);
  };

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

  return (
    <>
      <MainCard content={false}>
        {/* Toolbar */}
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', p: 3 }}
        >
          <Typography variant="body2" color="textSecondary">
            Hiển thị {data.length} / {pagination?.total || 0} hàng hóa
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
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

        {/* Row Selection Info */}
        <RowSelection selected={Object.keys(rowSelection).length} />

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableCell 
                        key={header.id} 
                        {...header.column.columnDef.meta}
                        sx={header.column.columnDef.meta?.style}
                      >
                        {header.isPlaceholder ? null : (
                          <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {header.column.getCanSort() && <HeaderSort column={header.column} />}
                          </Stack>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <Fragment key={row.id}>
                  <TableRow
                    sx={{
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.04)
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell 
                        key={cell.id} 
                        {...cell.column.columnDef.meta}
                        sx={cell.column.columnDef.meta?.style}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                </Fragment>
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
                getState: () => ({
                  pagination: {
                    pageIndex: pagination?.page || 0,
                    pageSize: pagination?.pageSize || 10
                  }
                }),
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
    </>
  );
}

GoodsTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  categories: PropTypes.array,
  brands: PropTypes.array,
  onRefresh: PropTypes.func,
  onImport: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func
};
