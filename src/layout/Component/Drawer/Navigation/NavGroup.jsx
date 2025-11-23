import PropTypes from 'prop-types';
// material-ui
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';

// project-imports
import NavItem from './NavItem';

// Vietnamese translations
const vietnameseTranslations = {
  'home': 'Trang chủ',
  'category': 'Danh mục',
  'goods': 'Hàng hóa',
  'list': 'Danh sách',
  'pricing': 'Bảng giá',
  'inventory': 'Kiểm kho',
  'Giao dịch': 'Giao dịch',
  'Đặt hàng': 'Đặt hàng',
  'Hóa đơn': 'Hóa đơn',
  'Lịch sử': 'Lịch sử',
  'Đối tác': 'Đối tác',
  'Danh sách nhân viên': 'Danh sách nhân viên',
  'Khách hàng': 'Khách hàng',
  'Nhà cung cấp': 'Nhà cung cấp',
  'dashboard': 'Bảng điều khiển',
  'loading': 'Đang tải',
  'applications': 'Ứng dụng',
  'pages': 'Trang',
  'components': 'Thành phần',
  'authentication': 'Xác thực',
  'login': 'Đăng nhập',
  'register': 'Đăng ký',
  'forgot-password': 'Quên mật khẩu',
  'reset-password': 'Đặt lại mật khẩu',
  'check-mail': 'Kiểm tra email',
  'code-verification': 'Xác minh mã',
  'maintenance': 'Bảo trì',
  'error-404': 'Lỗi 404',
  'error-500': 'Lỗi 500',
  'coming-soon': 'Sắp ra mắt',
  'under-construction': 'Đang xây dựng',
  'price': 'Giá',
  'contact-us': 'Liên hệ',
  'landing': 'Trang chủ',
  'more-items': 'Thêm mục'
};

const getVietnameseText = (key) => {
  return vietnameseTranslations[key] || key;
};

// ==============================|| NAVIGATION - GROUP ||============================== //

export default function NavGroup({ item }) {
  const navCollapse = item.children?.map((menu) => {
    switch (menu.type) {
      case 'item':
        return <NavItem key={menu.id} item={menu} />;
      default:
        return (
          <Typography key={menu.id} variant="h6" color="error" align="center">
            Fix - Group Collapse or Items
          </Typography>
        );
    }
  });

  return (
    <List
      subheader={
        item.title && (
          <Typography variant="h5" sx={{ color: 'text.primary', mb: 1.5 }}>
            {getVietnameseText(item.title)}
          </Typography>
        )
      }
      sx={{ mb: 1 }}
    >
      {navCollapse}
    </List>
  );
}

NavGroup.propTypes = { item: PropTypes.any };
