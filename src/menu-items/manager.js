
// ==============================|| MENU ITEMS - TRANSACTION ||============================== //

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
      breadcrumbs: false
    }
  ]
};

export default manager;
