import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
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
import MainCard from 'components/MainCard';
import {
  TablePagination
} from 'components/third-party/react-table';
import { getFirstGoodsImageUrl } from 'utils/getGoodsImageUrl';
import PriceEditDialog from './PriceEditDialog';
import PriceFilter from './PriceFilter';
import PriceTableHead from './PriceTableHead';
import PriceTableRow from './PriceTableRow';
import { usePriceEdit } from './hooks/usePriceEdit';

// assets
import { RotateLeft, Save2 } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta(itemRank);
  return itemRank.passed;
};

// ==============================|| PRICE TABLE ||============================== //

export default function PriceTable({
  data,
  pagination,
  loading,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  onBulkPriceUpdate,
  filters,
  onFiltersChange
}) {
  const theme = useTheme();
  const [sorting, setSorting] = useState([{ id: 'name', desc: false }]);
  const [globalFilter, setGlobalFilter] = useState('');
  
  // Price edit state management
  const {
    editedPrices,
    hasChanges,
    updatePrice,
    resetChanges,
    getEditedPrice,
    applyBulkUpdate,
    getChangesCount
  } = usePriceEdit(data);

  // Function to calculate STT based on pagination
  const calculateSTT = useCallback((rowIndex) => {
    const currentPage = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 10;
    return (currentPage - 1) * pageSize + rowIndex + 1;
  }, [pagination?.page, pagination?.pageSize]);

  // Columns config cho bảng giá
  const columns = useMemo(() => {
    return [
      { 
        header: 'STT', 
        accessorKey: 'id', 
        meta: { align: 'center' },
        cell: ({ row }) => calculateSTT(row.index)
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
                {!imageUrl && (
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    SP
                  </Typography>
                )}
              </Avatar>
              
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
        header: 'Giá vốn',
        accessorKey: 'costPrice',
        meta: { align: 'right' },
        cell: ({ getValue, row }) => {
          const originalPrice = getValue();
          const editedPrice = getEditedPrice(row.original.id, 'costPrice');
          const currentPrice = editedPrice !== null ? editedPrice : originalPrice;
          const isEdited = editedPrice !== null;

          return (
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-end', 
                gap: 0.5,
                cursor: 'pointer',
                '&:hover': {
                  bgcolor: 'action.hover',
                  borderRadius: 1
                }
              }}
              onClick={() => handleEditPrice(row.original)}
            >
              <NumericFormat
                value={currentPrice}
                displayType="text"
                thousandSeparator=","
                style={{ 
                  fontWeight: 500,
                  color: isEdited ? theme.palette.warning.main : 'inherit'
                }}
              />
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 500,
                  color: isEdited ? theme.palette.warning.main : 'inherit'
                }}
              >
                ₫
              </Typography>
            </Box>
          );
        }
      },
      {
        header: 'Giá bán',
        accessorKey: 'salePrice',
        meta: { align: 'right' },
        cell: ({ getValue, row }) => {
          const originalPrice = getValue();
          const editedPrice = getEditedPrice(row.original.id, 'salePrice');
          const currentPrice = editedPrice !== null ? editedPrice : originalPrice;
          const isEdited = editedPrice !== null;

          return (
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-end', 
                gap: 0.5,
                cursor: 'pointer',
                '&:hover': {
                  bgcolor: 'action.hover',
                  borderRadius: 1
                }
              }}
              onClick={() => handleEditPrice(row.original)}
            >
              <NumericFormat
                value={currentPrice}
                displayType="text"
                thousandSeparator=","
                style={{ 
                  fontWeight: 600, 
                  color: isEdited ? theme.palette.warning.main : theme.palette.primary.main
                }}
              />
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 600, 
                  color: isEdited ? theme.palette.warning.main : theme.palette.primary.main
                }}
              >
                ₫
              </Typography>
            </Box>
          );
        }
      },
      {
        header: 'Giá xuất',
        accessorKey: 'exportPrice',
        meta: { align: 'right' },
        cell: ({ getValue, row }) => {
          const originalPrice = getValue() || 0;
          const editedPrice = getEditedPrice(row.original.id, 'exportPrice');
          const currentPrice = editedPrice !== null ? editedPrice : originalPrice;
          const isEdited = editedPrice !== null;

          return (
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-end', 
                gap: 0.5,
                cursor: 'pointer',
                '&:hover': {
                  bgcolor: 'action.hover',
                  borderRadius: 1
                }
              }}
              onClick={() => handleEditPrice(row.original)}
            >
              <NumericFormat
                value={currentPrice}
                displayType="text"
                thousandSeparator=","
                style={{ 
                  fontWeight: 500,
                  color: isEdited ? theme.palette.warning.main : 'inherit'
                }}
              />
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 500,
                  color: isEdited ? theme.palette.warning.main : 'inherit'
                }}
              >
                ₫
              </Typography>
            </Box>
          );
        }
      },
      {
        header: 'Hành động',
        id: 'actions',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <Stack direction="row" spacing={0.5} justifyContent="center">
            <Tooltip title="Chỉnh sửa giá">
              <IconButton
                color="primary"
                size="small"
                onClick={() => handleEditPrice(row.original)}
              >
                <Edit2 size={16} />
              </IconButton>
            </Tooltip>
          </Stack>
        )
      }
    ];
  }, [theme, calculateSTT, getEditedPrice]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: fuzzyFilter,
    debugTable: true,
    manualPagination: true,
    pageCount: pagination?.totalPages || 0,
    enableGlobalFilter: false,
    enableSorting: false
  });

  // Dialog states
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editData, setEditData] = useState(null);
  const [selectedPriceType, setSelectedPriceType] = useState('all');

  const handleEditPrice = (goods, priceType = null) => {
    setEditData(goods);
    // Always set to 'all' as default, but allow override for specific column clicks
    const newPriceType = priceType || 'all';
    console.log('handleEditPrice:', { priceType, newPriceType }); // Debug
    setSelectedPriceType(newPriceType);
    setShowEditDialog(true);
  };

  const handleEditClose = (shouldRefresh) => {
    setShowEditDialog(false);
    setEditData(null);
    setSelectedPriceType('all'); // Reset to default
    console.log('handleEditClose: reset selectedPriceType to all'); // Debug
    if (shouldRefresh && onRefresh) {
      onRefresh();
    }
  };

  const handleSaveChanges = async () => {
    try {
      if (onBulkPriceUpdate) {
        await onBulkPriceUpdate(editedPrices);
        resetChanges();
      }
    } catch (error) {
      console.error('Error saving price changes:', error);
    }
  };

  const handleResetChanges = () => {
    resetChanges();
  };


  return (
    <>
      {/* Filter Component */}
      <PriceFilter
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
          <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
            {hasChanges && (
              <Chip 
                label={`${getChangesCount()} hàng hóa đã thay đổi`}
                color="info"
              />
            )}
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
            {hasChanges && (
              <>
                <Button
                  variant="contained"
                  startIcon={<Save2 />}
                  onClick={handleSaveChanges}
                >
                  Cập nhật
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleResetChanges}
                  color="secondary"
                  startIcon={<RotateLeft />}
                >
                  Hủy thay đổi
                </Button>
              </>
            )}
          </Stack>
        </Stack>

        {/* Table */}
        <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
              <CircularProgress />
            </Box>
          ) : data.length === 0 ? (
            <Box sx={{ p: 4 }}>
              <Alert severity="info">
                Không có dữ liệu hàng hóa để hiển thị
              </Alert>
            </Box>
          ) : (
            <Table stickyHeader>
              <TableHead>
                <PriceTableHead table={table} />
              </TableHead>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <PriceTableRow 
                    key={row.id}
                    row={row}
                    onEditPrice={handleEditPrice}
                    editedPrices={editedPrices}
                    getEditedPrice={getEditedPrice}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        {/* Pagination - only show when not loading and has data */}
        {!loading && data.length > 0 && (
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
                        pageIndex: (pagination?.page || 1) - 1,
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
        )}
      </MainCard>

      {/* Price Edit Dialog */}
      <PriceEditDialog
        open={showEditDialog}
        onClose={handleEditClose}
        goods={editData}
        onPriceUpdate={updatePrice}
        onBulkUpdate={applyBulkUpdate}
        totalItems={data.length}
        initialPriceType={selectedPriceType}
      />
    </>
  );
}

PriceTable.propTypes = {
  data: PropTypes.array.isRequired,
  pagination: PropTypes.object,
  loading: PropTypes.bool,
  onRefresh: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func,
  onBulkPriceUpdate: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired
};
