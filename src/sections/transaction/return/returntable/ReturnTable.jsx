import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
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
import TabPanel from 'components/TabPanel';
import { a11yProps } from 'components/a11yProps';
import { TablePagination } from 'components/third-party/react-table';
import ReturnTableEmptyState from './ReturnTableEmptyState';

// api
import { getReturnList } from 'api/return';

// assets
import { Add, DocumentText, SearchNormal1, TickCircle } from 'iconsax-reactjs';

const fuzzyFilter = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta(itemRank);
  return itemRank.passed;
};


// ==============================|| RETURN TABLE ||============================== //

export default function ReturnTable({ onCreateReturn }) {
  const theme = useTheme();
  
  // Internal state management
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    status: 'all',
    sortBy: 'createdAt',
    sortDirection: 'desc'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // UI state
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRows, setExpandedRows] = useState({});
  const searchTimeoutRef = useRef(null);



  // Load data on mount and when filters change
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await getReturnList(filters);
        
        // Handle response structure from BE
        if (response && response.status === 'OK' && response.data) {
          const { content, totalElements, page, pageSize, totalPages } = response.data;
          
          setData(content || []);
          setPagination({
            total: totalElements || 0,
            page: (page || 0) + 1, // Convert from 0-based to 1-based
            pageSize: pageSize || 20,
            totalPages: totalPages || 0
          });
        } else {
          // Fallback for unexpected response structure
          setData([]);
          setPagination({
            total: 0,
            page: 1,
            pageSize: 20,
            totalPages: 0
          });
        }
      } catch (err) {
        setError(err);
        console.error('Error fetching return data:', err);
        
        // Set empty data on error
        setData([]);
        setPagination({
          total: 0,
          page: 1,
          pageSize: 20,
          totalPages: 0
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [filters]);


  // Function to calculate STT based on pagination
  const calculateSTT = useCallback((rowIndex) => {
    const currentPage = pagination?.page || 1;
    const pageSize = pagination?.pageSize || 10;
    return (currentPage - 1) * pageSize + rowIndex + 1;
  }, [pagination?.page, pagination?.pageSize]);

  // Format date
  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN');
  };

  // Format time
  const formatTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  // Handle row expansion
  const toggleRowExpansion = useCallback((rowId) => {
    setExpandedRows(prev => ({
      ...prev,
      [rowId]: !prev[rowId]
    }));
  }, []);

  // Get status color and label
  const getStatusInfo = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'hoàn thành':
        return { color: 'success', label: 'Hoàn thành' };
      case 'pending':
      case 'chờ xử lý':
        return { color: 'warning', label: 'Chờ xử lý' };
      case 'cancelled':
      case 'đã hủy':
        return { color: 'error', label: 'Đã hủy' };
      case 'draft':
      case 'nháp':
        return { color: 'default', label: 'Nháp' };
      default:
        return { color: 'default', label: status || 'N/A' };
    }
  };

  // Columns config cho bảng trả hàng
  const columns = useMemo(() => {
    return [
      { 
        header: 'STT', 
        accessorKey: 'id', 
        meta: { align: 'center' },
        cell: ({ row }) => {
          const hasItems = row.original.items && row.original.items.length > 0;
          const isExpanded = expandedRows[row.original.id];
          
          return (
            <Stack direction="row" alignItems="center" spacing={1} justifyContent="center">
              <Typography variant="body2">
                {calculateSTT(row.index)}
              </Typography>
              {/* {hasItems && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {isExpanded ? <ArrowDown2 size={14} /> : <ArrowRight2 size={14} />}
                </Box>
              )} */}
            </Stack>
          );
        }
      },
      {
        header: 'Mã trả hàng',
        accessorKey: 'code',
        meta: { 
          align: 'left',
          style: { minWidth: '120px' }
        },
        cell: ({ getValue }) => (
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
            {getValue()}
          </Typography>
        )
      },
      {
        header: 'Thời gian',
        accessorKey: 'createdAt',
        meta: { 
          align: 'center',
          style: { minWidth: '140px' }
        },
        cell: ({ getValue }) => {
          const date = getValue();
          return (
            <Stack spacing={0.5}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {formatDate(date)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {formatTime(date)}
              </Typography>
            </Stack>
          );
        }
      },
      {
        header: 'Khách hàng',
        accessorKey: 'customerName',
        meta: { 
          align: 'left',
          style: { minWidth: '180px' }
        },
        cell: ({ getValue }) => {
          const customerName = getValue();
          return (
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {customerName || 'Khách lẻ'}
            </Typography>
          );
        }
      },
      {
        header: 'Nhân viên',
        accessorKey: 'employeeName',
        meta: { 
          align: 'left',
          style: { minWidth: '150px' }
        },
        cell: ({ getValue }) => {
          const employeeName = getValue();
          return (
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {employeeName || 'N/A'}
            </Typography>
          );
        }
      },
      {
        header: 'Tổng tiền trả',
        accessorKey: 'totalReturnAmount',
        meta: { align: 'right' },
        cell: ({ getValue }) => (
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 600, 
              color: theme.palette.error.main,
              textAlign: 'right',
              fontFamily: 'monospace'
            }}
          >
            <NumericFormat
              value={getValue() || 0}
              displayType="text"
              thousandSeparator=","
              decimalScale={0}
              suffix=" đ"
            />
          </Typography>
        )
      },
      {
        header: 'Trạng thái',
        accessorKey: 'status',
        meta: { align: 'center' },
        cell: ({ getValue }) => {
          const status = getValue();
          const { color, label } = getStatusInfo(status);
          
          return (
            <Chip
              label={label}
              color={color}
              size="small"
              sx={{ fontWeight: 500 }}
            />
          );
        }
      },
      {
        header: 'Ghi chú',
        accessorKey: 'notes',
        meta: { 
          align: 'left',
          style: { minWidth: '200px' }
        },
        cell: ({ getValue }) => {
          const notes = getValue();
          return (
            <Tooltip title={notes || ''} placement="top">
              <Typography 
                variant="body2" 
                sx={{ 
                  maxWidth: '200px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {notes || '-'}
              </Typography>
            </Tooltip>
          );
        }
      }
    ];
  }, [theme, calculateSTT, expandedRows, toggleRowExpansion]);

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

  // Handle row selection
  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedRows(data.map((_, index) => index));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (index) => {
    setSelectedRows(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };


  // Handle filters change
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    
    // Map tab index to status for API
    const statuses = ['all', 'completed'];
    const status = statuses[newValue];
    
    // Update filters with new status while preserving ALL other filters
    handleFiltersChange({
      ...filters,
      status: status !== 'all' ? status : 'all',
      page: 1 // Reset to first page when changing tab
    });
  };

  // Handle search with debounce
  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout for debounce (500ms)
    searchTimeoutRef.current = setTimeout(() => {
      handleFiltersChange({
        ...filters,
        search: value,
        page: 1 // Reset to first page when searching
      });
    }, 500);
  };

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Handle refresh - reset to first tab
  const handleRefresh = () => {
    setActiveTab(0);
    setSearchTerm('');
    setFilters({
      page: 1,
      pageSize: 20,
      search: '',
      status: 'all',
      sortBy: 'createdAt',
      sortDirection: 'desc'
    });
    fetchData();
  };

  // Tab configuration
  const tabs = [
    { 
      label: 'Tất cả', 
      icon: <DocumentText size={20} />, 
      status: 'all' 
    },
    { 
      label: 'Đã duyệt', 
      icon: <TickCircle size={20} />, 
      status: 'completed' 
    }
  ];

  return (
    <>
      <MainCard content={false}>
        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="return tabs"
          >
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
                {...a11yProps(index)}
              />
            ))}
          </Tabs>
        </Box>

        {/* Tab Panels */}
        {tabs.map((tab, index) => (
          <TabPanel key={index} value={activeTab} index={index}>
            {/* Toolbar */}
            <Stack 
              direction={{ xs: 'column', sm: 'row' }} 
              sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
            >
              <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
                {/* Search Field */}
                <TextField
                  size="small"
                  placeholder="Tìm kiếm theo mã phiếu trả, khách hàng..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  sx={{ minWidth: 300 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchNormal1 size={20} />
                      </InputAdornment>
                    )
                  }}
                />
                
                {selectedRows.length > 0 && (
                  <Chip 
                    label={`${selectedRows.length} phiếu trả đã chọn`}
                    color="info"
                  />
                )}
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: 'center' }}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={onCreateReturn}
                >
                  Trả hàng
                </Button>
              </Stack>
            </Stack>

            {/* Table */}
            <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                  <CircularProgress />
                </Box>
              ) : data.length === 0 ? (
                <Box sx={{ p: 4 }}>
                  <ReturnTableEmptyState onCreateReturn={onCreateReturn} />
                </Box>
              ) : (
                <Table stickyHeader>
                  <TableHead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id} sx={{ bgcolor: 'grey.100' }}>
                        {headerGroup.headers.map((header) => (
                          <TableCell
                            key={header.id}
                            align={header.column.columnDef.meta?.align || 'left'}
                            sx={{
                              fontWeight: 600,
                              ...header.column.columnDef.meta?.style
                            }}
                          >
                            {header.isPlaceholder ? null : (
                              <Box>{header.column.columnDef.header}</Box>
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableHead>
                  <TableBody>
                    {table.getRowModel().rows.map((row) => (
                      <>
                        <TableRow 
                          key={row.id}
                          hover
                          selected={selectedRows.includes(row.index)}
                          onClick={() => {
                            const hasItems = row.original.items && row.original.items.length > 0;
                            if (hasItems) {
                              toggleRowExpansion(row.original.id);
                            }
                          }}
                          sx={{
                            bgcolor: row.index % 2 === 0 ? 'background.paper' : 'grey.50',
                            '& > *': { borderBottom: 'unset' },
                            cursor: row.original.items && row.original.items.length > 0 ? 'pointer' : 'default',
                            '&:hover': {
                              backgroundColor: row.original.items && row.original.items.length > 0 
                                ? theme.palette.action.hover 
                                : 'inherit'
                            }
                          }}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell
                              key={cell.id}
                              align={cell.column.columnDef.meta?.align || 'left'}
                            >
                              {cell.column.columnDef.cell ? cell.column.columnDef.cell(cell) : null}
                            </TableCell>
                          ))}
                        </TableRow>
                        
                        {/* Expanded row for items */}
                        {expandedRows[row.original.id] && row.original.items && row.original.items.length > 0 && (
                          <TableRow key={`${row.id}-expanded`} sx={{ bgcolor: 'grey.25', '& > *': { borderBottom: 'unset' } }}>
                            <TableCell colSpan={columns.length} sx={{ py: 0, border: 0 }}>
                              <Box sx={{ py: 2, px: 3, bgcolor: 'grey.25' }}>
                                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                                  Danh sách hàng trả: {row.original.items.length} sản phẩm
                                </Typography>
                                
                                <Table size="small">
                                  <TableHead>
                                    <TableRow sx={{ bgcolor: 'grey.100' }}>
                                      <TableCell sx={{ fontWeight: 600 }}>STT</TableCell>
                                      <TableCell sx={{ fontWeight: 600 }}>Mã hàng</TableCell>
                                      <TableCell sx={{ fontWeight: 600 }}>Tên hàng</TableCell>
                                      <TableCell sx={{ fontWeight: 600 }}>Đơn vị</TableCell>
                                      <TableCell align="right" sx={{ fontWeight: 600 }}>SL trả</TableCell>
                                      <TableCell align="right" sx={{ fontWeight: 600 }}>Đơn giá</TableCell>
                                      <TableCell align="right" sx={{ fontWeight: 600 }}>Thành tiền</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {row.original.items.map((item, index) => (
                                      <TableRow 
                                        key={item.id}
                                        sx={{
                                          bgcolor: index % 2 === 0 ? 'background.paper' : 'grey.50',
                                          '& > *': { borderBottom: 'unset' }
                                        }}
                                      >
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{item.goodsCode}</TableCell>
                                        <TableCell>{item.goodsName}</TableCell>
                                        <TableCell>{item.unitName}</TableCell>
                                        <TableCell align="right">
                                          <Typography variant="body2" sx={{ fontFamily: 'monospace', textAlign: 'right' }}>
                                            <NumericFormat
                                              value={item.returnQuantity}
                                              displayType="text"
                                              thousandSeparator=","
                                              decimalScale={0}
                                            />
                                          </Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                          <Typography variant="body2" sx={{ fontFamily: 'monospace', textAlign: 'right' }}>
                                            <NumericFormat
                                              value={item.salePrice}
                                              displayType="text"
                                              thousandSeparator=","
                                              decimalScale={0}
                                              suffix=" đ"
                                            />
                                          </Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                          <Typography variant="body2" sx={{ fontFamily: 'monospace', textAlign: 'right' }}>
                                            <NumericFormat
                                              value={item.totalPrice}
                                              displayType="text"
                                              thousandSeparator=","
                                              decimalScale={0}
                                              suffix=" đ"
                                            />
                                          </Typography>
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </Box>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TableContainer>

            {/* Pagination - only show when not loading and has data */}
            {!isLoading && data.length > 0 && (
              <>
                <Divider sx={{ mt: 2 }} />
                <Box sx={{ p: 2 }}>
                  <TablePagination
                    {...{
                      setPageSize: (pageSize) => handleFiltersChange({ ...filters, pageSize }),
                      setPageIndex: (pageIndex) => handleFiltersChange({ ...filters, page: pageIndex + 1 }),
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
          </TabPanel>
        ))}
      </MainCard>
    </>
  );
}

ReturnTable.propTypes = {
  onCreateReturn: PropTypes.func
};
