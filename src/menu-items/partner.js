// assets
import { Profile2User, Truck, User } from 'iconsax-reactjs';

// icons
const icons = {
  employees: Profile2User,
  customers: User,
  suppliers: Truck
};

// ==============================|| MENU ITEMS - PARTNER ||============================== //

const partner = {
  id: 'group-partner',
  title: 'Đối tác',
  type: 'group',
  children: [
    {
      id: 'danh-sach-nhan-vien',
      title: 'Danh sách nhân viên',
      type: 'item',
      url: '/partner/employees',
      breadcrumbs: false,
      icon: icons.employees
    },
    {
      id: 'khach-hang',
      title: 'Khách hàng',
      type: 'item',
      url: '/partner/customers',
      breadcrumbs: false,
      icon: icons.customers
    },
    {
      id: 'nha-cung-cap',
      title: 'Nhà cung cấp',
      type: 'item',
      url: '/partner/suppliers',
      breadcrumbs: false,
      icon: icons.suppliers
    }
  ]
};

export default partner;
