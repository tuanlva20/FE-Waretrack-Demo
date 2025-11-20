
// assets
import { Gift, TruckFast, Wallet2 } from 'iconsax-reactjs';

// icons
const icons = {
  delivery: TruckFast,
  promotion: Gift,
  fund: Wallet2
};

// ==============================|| MENU ITEMS - MANAGER ||============================== //

const manager = {
  id: 'group-manager',
  title: 'Quản lý',
  type: 'group',
  children: [
    {
      id: 'giao-hang',
      title: 'Quản lý giao hàng',
      type: 'item',
      url: '/manager/delivery',
      breadcrumbs: false,
      icon: icons.delivery
    },
    {
        id: 'quan-ly-khuyen-mai',
        title: 'Quản lý khuyến mãi',
        type: 'item',
        url: '/manager/promotion',
        breadcrumbs: false,
        icon: icons.promotion
    },
    {
      id: 'so-quy',
      title: 'Sổ quỹ',
      type: 'item',
      url: '/manager/fund',
      breadcrumbs: false,
      icon: icons.fund
    }
  ]
};

export default manager;
