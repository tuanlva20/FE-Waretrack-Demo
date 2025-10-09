import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// project-imports
import Loader from 'components/Loader';
import useAuth from 'hooks/useAuth';

// ==============================|| AUTH GUARD ||============================== //

const AuthGuard = ({ children }) => {
  const { isLoggedIn, isInitialized } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isInitialized && !isLoggedIn) {
      // Lưu URL hiện tại để redirect sau khi đăng nhập
      const redirectUrl = location.pathname + location.search;
      localStorage.setItem('redirectUrl', redirectUrl);
      
      // Redirect về auth/login
      navigate('/auth/login', { replace: true });
    }
  }, [isLoggedIn, isInitialized, navigate, location]);

  // Hiển thị loader khi đang kiểm tra authentication
  if (!isInitialized) {
    return <Loader />;
  }

  // Nếu chưa đăng nhập, không render children (sẽ redirect về login)
  if (!isLoggedIn) {
    return null;
  }

  // Nếu đã đăng nhập, render children
  return children;
};

export default AuthGuard;