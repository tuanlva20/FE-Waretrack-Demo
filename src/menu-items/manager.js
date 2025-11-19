
// assets
import { Gift, TruckFast } from 'iconsax-reactjs';

// icons
const icons = {
  delivery: TruckFast,
  promotion: Gift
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
    }
  ]
};

export default manager;
