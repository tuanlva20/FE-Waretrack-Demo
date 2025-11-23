import PropTypes from 'prop-types';
import { Link, matchPath, useLocation } from 'react-router-dom';

// material-ui
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

// project-imports
import { handlerComponentDrawer } from 'api/menu';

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

// ==============================|| NAVIGATION - ITEM ||============================== //

export default function NavItem({ item }) {
  const { pathname } = useLocation();
  const downMD = useMediaQuery((theme) => theme.breakpoints.down('md'));

  let itemTarget = '_self';
  if (item.target) {
    itemTarget = '_blank';
  }

  const itemHandler = () => {
    downMD && handlerComponentDrawer(false);
  };

  const isSelectedItem = !!matchPath({ path: item.url, end: false }, pathname);

  return (
    <ListItemButton
      component={Link}
      to={item.url}
      target={itemTarget}
      disabled={item.disabled}
      onClick={() => itemHandler()}
      selected={isSelectedItem}
      sx={{ pl: 2.5, py: 1, mb: 0.5 }}
    >
      <ListItemText
        primary={
          <Typography
            variant="h6"
            sx={(theme) => ({
              fontWeight: 500,
              color: isSelectedItem ? 'primary.main' : 'secondary.main',
              ...theme.applyStyles('dark', { color: isSelectedItem ? 'text.primary' : 'secondary.400' })
            })}
          >
            {getVietnameseText(item.title)}
          </Typography>
        }
      />
      {item.chip && (
        <Chip
          color={item.chip.color}
          variant={item.chip.variant}
          size={item.chip.size}
          label={item.chip.label}
          avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
        />
      )}
    </ListItemButton>
  );
}

NavItem.propTypes = { item: PropTypes.any };
