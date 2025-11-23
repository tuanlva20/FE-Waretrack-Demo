// assets
import { Add, Clock, Receipt, ShoppingCart } from 'iconsax-reactjs';

// icons
const icons = {
  order: ShoppingCart,
  invoice: Receipt,
  history: Clock,
  import: Add
};

// ==============================|| MENU ITEMS - TRANSACTION ||============================== //

const transaction = {
  id: 'group-transaction',
  title: 'Giao dịch',
  type: 'group',
  children: [
    {
      id: 'dat-hang',
      title: 'Đặt hàng',
      type: 'item',
      url: '/transaction/order',
      breadcrumbs: false,
      icon: icons.order
    },
    {
      id: 'tra-hang',
      title: 'Trả hàng',
      type: 'item',
      url: '/transaction/return',
      breadcrumbs: false,
      icon: icons.order
    },
    {
      id: 'nhap-hang',
      title: 'Nhập hàng',
      type: 'item',
      url: '/transaction/import',
      breadcrumbs: false,
      icon: icons.import
    },
    {
      id: 'hoa-don',
      title: 'Hóa đơn',
      type: 'item',
      url: '/transaction/invoice',
      breadcrumbs: false,
      icon: icons.invoice
    },
    {
      id: 'lich-su',
      title: 'Lịch sử',
      type: 'item',
      url: '/transaction/history',
      breadcrumbs: false,
      icon: icons.history
    }
  ]
};

export default transaction;
