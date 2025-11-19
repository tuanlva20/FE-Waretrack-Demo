import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    useReactTable
} from '@tanstack/react-table';

// project-imports
import ConfirmDeleteDialog from 'components/ConfirmDeleteDialog';
import MainCard from 'components/MainCard';
import { HeaderSort, TablePagination } from 'components/third-party/react-table';
import PromotionFilter from './PromotionFilter';

// assets
import { Add, Edit, Gift, Trash } from 'iconsax-reactjs';

// ==============================|| PROMOTION TABLE ||============================== //

export default function PromotionTable({
  data,
  pagination,
  loading,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  filters,
  onFiltersChange,
  onCreatePromotion,
  onEditPromotion,
  onDeletePromotion
}) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'startDate', desc: true }]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [promotionToDelete, setPromotionToDelete] = useState(null);

  // Calculate STT based on pagination
  const calculateSTT = (rowIndex) => {
    const currentPage = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 10;
    return (currentPage - 1) * pageSize + rowIndex + 1;
  };

  // Status colors
  const getStatusColor = (status) => {
    const statusColors = {
      'Kích hoạt': 'success',
      'Chưa áp dụng': 'warning',
      'Hết hạn': 'error'
    };
    return statusColors[status] || 'default';
  };

  // Handle delete click
  const handleDeleteClick = (promotion) => {
    setPromotionToDelete(promotion);
    setDeleteDialogOpen(true);
  };

  // Handle delete confirm
  const handleDeleteConfirm = () => {
    if (promotionToDelete) {
      onDeletePromotion(promotionToDelete.id);
    }
    setDeleteDialogOpen(false);
    setPromotionToDelete(null);
  };

  // Columns config
  const columns = useMemo(() => {
    return [
      {
        header: 'STT',
        accessorKey: 'id',
        meta: { align: 'center' },
        cell: ({ row }) => calculateSTT(row.index)
      },
      {
        header: 'Tên chương trình',
        accessorKey: 'name',
        meta: { 
          align: 'left',
          style: { minWidth: '150px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Mã chương trình',
        accessorKey: 'code',
        meta: { 
          align: 'left',
          style: { minWidth: '180px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="body2" color="primary.main" sx={{ fontWeight: 500 }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Từ ngày',
        accessorKey: 'startDate',
        meta: { 
          align: 'center',
          style: { minWidth: '140px' }
        },
        cell: ({ getValue }) => {
          const date = new Date(getValue());
          return (
            <Stack spacing={0.5}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {date.toLocaleDateString('vi-VN')}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Đến ngày',
        accessorKey: 'endDate',
        meta: { 
          align: 'center',
          style: { minWidth: '140px' }
        },
        cell: ({ getValue }) => {
          const date = new Date(getValue());
          return (
            <Stack spacing={0.5}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {date.toLocaleDateString('vi-VN')}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Hình thức',
        accessorKey: 'promotionType',
        meta: { 
          align: 'center',
          style: { minWidth: '180px' }
        },
        cell: ({ getValue }) => {
          const type = getValue();
          const isGift = type === 'Mua hàng tặng hàng';
          
          return (
            <Chip
              label={type}
              color={isGift ? 'primary' : 'secondary'}
              size="small"
              variant="outlined"
              sx={{ fontWeight: 500 }}
            />
          );
        }
      },
      {
        header: 'Trạng thái',
        accessorKey: 'status',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const status = getValue();
          const color = getStatusColor(status);
          
          return (
            <Chip
              label={status}
              color={color}
              size="small"
              sx={{ fontWeight: 500 }}
            />
          );
        }
      },
      {
        header: 'Hành động',
        meta: { 
          align: 'center',
          style: { minWidth: '120px' }
        },
        cell: ({ row }) => (
          <Stack direction="row" spacing={0} justifyContent="center">
            <Tooltip title="Chỉnh sửa">
              <IconButton 
                color="primary" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditPromotion(row.original);
                }}
              >
                <Edit size={18} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xóa">
              <IconButton 
                color="error" 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteClick(row.original);
                }}
              >
                <Trash size={18} />
              </IconButton>
            </Tooltip>
          </Stack>
        )
      }
    ];
  }, [theme, calculateSTT, onEditPromotion]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting
    },
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: pagination?.totalPages || 0
  });

  return (
    <>
      {/* Filter Component */}
      <PromotionFilter
        filters={filters}
        onFiltersChange={onFiltersChange}
        onRefresh={onRefresh}
        loading={loading}
        totalItems={pagination?.total || 0}
        displayedItems={data.length}
      />

      <MainCard content={false}>
        {/* Toolbar */}
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', p: 3 }}
        >
          <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Gift size={24} variant="Bold" />
            Quản lý khuyến mãi
          </Typography>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={onCreatePromotion}
          >
            Thêm chương trình khuyến mãi
          </Button>
        </Stack>

        <Divider />

        {/* Table */}
        <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
              <CircularProgress />
            </Box>
          ) : data.length === 0 ? (
            <Box sx={{ p: 4 }}>
              <Alert severity="info">
                Không có dữ liệu khuyến mãi để hiển thị
              </Alert>
            </Box>
          ) : (
            <Table stickyHeader>
              <TableHead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableCell 
                        key={header.id} 
                        {...header.column.columnDef.meta}
                      >
                        {header.isPlaceholder ? null : (
                          <Stack direction="row" spacing={1} alignItems="center">
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {header.column.getCanSort() && (
                              <HeaderSort column={header.column} sort />
                            )}
                          </Stack>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow 
                    key={row.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => onEditPromotion(row.original)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell 
                        key={cell.id} 
                        {...cell.column.columnDef.meta}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        {/* Pagination */}
        {!loading && data.length > 0 && (
          <>
            <Divider />
            <Box sx={{ p: 2 }}>
              <TablePagination
                {...{
                  setPageSize: onPageSizeChange || (() => {}),
                  setPageIndex: onPageChange || (() => {}),
                  getState: () => ({
                    pagination: {
                      pageIndex: (pagination?.page || 1) - 1,
                      pageSize: pagination?.pageSize || 10
                    }
                  }),
                  getPageCount: () => pagination?.totalPages || 0,
                  initialPageSize: pagination?.pageSize || 10
                }}
              />
            </Box>
          </>
        )}
      </MainCard>

      {/* Delete Confirmation Dialog */}
      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setPromotionToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Xóa chương trình khuyến mãi"
        content={`Bạn có chắc chắn muốn xóa chương trình khuyến mãi "${promotionToDelete?.name}" không? Hành động này không thể hoàn tác.`}
      />
    </>
  );
}

PromotionTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  onCreatePromotion: PropTypes.func,
  onEditPromotion: PropTypes.func,
  onDeletePromotion: PropTypes.func
};
