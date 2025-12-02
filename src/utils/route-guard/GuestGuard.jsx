import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// project-imports
import Loader from 'components/Loader';
import { APP_DEFAULT_PATH } from 'config';
import useAuth from 'hooks/useAuth';

// ==============================|| GUEST GUARD ||============================== //

export default function GuestGuard({ children }) {
  const { isLoggedIn, isInitialized } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isInitialized && isLoggedIn) {
      // Redirect về dashboard khi đã đăng nhập
      const redirectTo = location?.state?.from || APP_DEFAULT_PATH;
      navigate(redirectTo, {
        state: { from: '' },
        replace: true
      });
    }
  }, [isLoggedIn, isInitialized, navigate, location]);

  // Hiển thị loader khi đang kiểm tra authentication
  if (!isInitialized) {
    return <Loader />;
  }

  // Nếu đã đăng nhập, không render children (sẽ redirect về dashboard)
  if (isLoggedIn) {
    return <Loader />;
  }

  // Nếu chưa đăng nhập, render children (login page)
  return children;
}

GuestGuard.propTypes = { children: PropTypes.any };
