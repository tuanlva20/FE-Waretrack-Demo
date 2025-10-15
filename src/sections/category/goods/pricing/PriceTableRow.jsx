import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// third-party
import { NumericFormat } from 'react-number-format';

// assets
import { Edit2 } from 'iconsax-reactjs';

// ==============================|| PRICE TABLE ROW ||============================== //

export default function PriceTableRow({ 
  row, 
  onEditPrice, 
  editedPrices, 
  getEditedPrice 
}) {
  const theme = useTheme();

  const handleEditPrice = (priceType = null) => {
    if (onEditPrice) {
      onEditPrice(row.original, priceType);
    }
  };

  // Check if this row has any edited prices
  const hasEditedPrices = editedPrices && editedPrices[row.original.id] && 
    Object.keys(editedPrices[row.original.id]).length > 0;
  
  // Debug log
  if (hasEditedPrices) {
    console.log('Row has edited prices:', { 
      goodsId: row.original.id, 
      goodsName: row.original.name,
      editedPrices: editedPrices[row.original.id],
      hasEditedPrices 
    });
  }

  // Render price cell with edit indicator
  const renderPriceCell = (priceType, originalPrice, isHighlighted = false) => {
    const editedPrice = getEditedPrice(row.original.id, priceType);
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
        onClick={() => handleEditPrice(priceType)}
      >
        <NumericFormat
          value={currentPrice}
          displayType="text"
          thousandSeparator=","
          style={{ 
            fontWeight: isHighlighted ? 600 : 500,
            color: isEdited 
              ? theme.palette.warning.main 
              : isHighlighted 
                ? theme.palette.primary.main 
                : 'inherit'
          }}
        />
        <Typography 
          variant="body2" 
          sx={{ 
            fontWeight: isHighlighted ? 600 : 500,
            color: isEdited 
              ? theme.palette.warning.main 
              : isHighlighted 
                ? theme.palette.primary.main 
                : 'inherit'
          }}
        >
          ₫
        </Typography>
      </Box>
    );
  };

  return (
    <TableRow
      hover
      sx={{
        '&:nth-of-type(odd)': {
          bgcolor: hasEditedPrices ? 'warning.lighter' : 'grey.50'
        },
        '&:nth-of-type(even)': {
          bgcolor: hasEditedPrices ? 'warning.lighter' : 'transparent'
        },
        '&:hover': {
          bgcolor: hasEditedPrices ? 'warning.light' : 'action.hover'
        },
        borderLeft: hasEditedPrices ? `4px solid ${theme.palette.warning.main}` : 'none'
      }}
    >
      {row.getVisibleCells().map((cell) => {
        const columnId = cell.column.id;
        
        return (
          <TableCell
            key={cell.id}
            sx={{
              textAlign: cell.column.columnDef.meta?.align || 'left',
              ...cell.column.columnDef.meta?.style
            }}
          >
            {columnId === 'costPrice' && renderPriceCell('costPrice', cell.getValue())}
            {columnId === 'salePrice' && renderPriceCell('salePrice', cell.getValue(), true)}
            {columnId === 'exportPrice' && renderPriceCell('exportPrice', cell.getValue())}
            {columnId === 'actions' && (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Tooltip title="Chỉnh sửa giá">
                  <IconButton
                    color="primary"
                    size="small"
                    onClick={handleEditPrice}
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
                    <Edit2 size={16} />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
            {!['costPrice', 'salePrice', 'exportPrice', 'actions'].includes(columnId) && (
              <div>
                {typeof cell.column.columnDef.cell === 'function'
                  ? cell.column.columnDef.cell(cell.getContext())
                  : cell.getValue()}
              </div>
            )}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

PriceTableRow.propTypes = {
  row: PropTypes.object.isRequired,
  onEditPrice: PropTypes.func,
  editedPrices: PropTypes.object,
  getEditedPrice: PropTypes.func
};
