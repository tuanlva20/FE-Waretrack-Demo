import { Box, Button } from '@mui/material';
import { useState } from 'react';
import ReturnDialog from '../sections/transaction/return/ReturnDialog';

function ReturnDialogDemo() {
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [isQuickReturnOpen, setIsQuickReturnOpen] = useState(false);

  // Mock invoice data
  const mockInvoice = {
    id: 123,
    code: "HD240001",
    employeeId: 1,
    supplierId: null,
    customer: {
      id: 456,
      name: "Nguyễn Văn A",
      storeDebt: 1000000,
      employeeDebt: 500000,
      storeDebtLimit: 10000000,
      employeeDebtLimit: 5000000
    },
    items: [
      {
        goodsId: 111,
        goodsCode: "O-N150",
        goodsName: "Bánh gạo One ngọt 150g (20g/Th)",
        quantity: 5,
        salePrice: 300000,
        totalPrice: 1500000,
        unitName: "Thùng",
        isPromotion: false,
        promotionType: null,
        isReturnable: true
      },
      {
        goodsId: 112,
        goodsCode: "O-N150L",
        goodsName: "Bánh gạo One ngọt 150g (20g/Th)",
        quantity: 3,
        salePrice: 15000,
        totalPrice: 45000,
        unitName: "Gói",
        isPromotion: false,
        promotionType: null,
        isReturnable: true
      }
    ]
  };

  const handleReturnSuccess = (returnData) => {
    console.log('Return success:', returnData);
    alert('Trả hàng thành công!');
  };

  return (
    <Box sx={{ p: 4 }}>
      <h1>Return Dialog Demo</h1>
      
      <Box sx={{ mb: 2 }}>
        <Button 
          variant="contained" 
          onClick={() => setIsReturnOpen(true)}
          sx={{ mr: 2 }}
        >
          Trả hàng từ hóa đơn
        </Button>
        
        <Button 
          variant="outlined"
          onClick={() => setIsQuickReturnOpen(true)}
        >
          Trả hàng nhanh
        </Button>
      </Box>

      {/* Return from Invoice */}
      <ReturnDialog
        open={isReturnOpen}
        onClose={() => setIsReturnOpen(false)}
        invoice={mockInvoice}
        onSuccess={handleReturnSuccess}
      />

      {/* Quick Return */}
      <ReturnDialog
        open={isQuickReturnOpen}
        onClose={() => setIsQuickReturnOpen(false)}
        invoice={null}
        onSuccess={handleReturnSuccess}
      />
    </Box>
  );
}

export default ReturnDialogDemo;