import PropTypes from 'prop-types';

// material-ui
import CardMedia from '@mui/material/CardMedia';

// third-party
import { useGoogleLogin } from '@react-oauth/google';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router-dom';

// project-imports
import useAuth from 'hooks/useAuth';
import AuthSocButton from 'sections/auth/AuthSocButton';
import { getErrorMessage } from 'utils/errorHandler';

// assets
import imgGoogle from 'assets/images/auth/google.svg';

// ==============================|| GOOGLE OAUTH BUTTON ||============================== //

/**
 * Google OAuth Button Component
 * Uses @react-oauth/google library for authentication
 * 
 * Props:
 * - mode: 'login' | 'register' - Button text variant
 * - onSuccess: callback when login is successful
 * - onError: callback when login fails
 */
export default function GoogleOAuthButton({ mode = 'login', onSuccess, onError }) {
  const { googleLogin } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  
  // Safe navigation hook usage with fallback
  let navigate;
  try {
    navigate = useNavigate();
  } catch (error) {
    console.warn('useNavigate hook not available, falling back to window.location');
    navigate = null;
  }
  
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_APP_GOOGLE_CLIENT_ID || '';

  // If client id missing, render a button with same layout and warn on click
  if (!GOOGLE_CLIENT_ID) {
    const handleWarning = () => {
      const message = 'Google OAuth chưa được cấu hình: thiếu VITE_APP_GOOGLE_CLIENT_ID';
      enqueueSnackbar(message, { variant: 'warning' });
      onError?.(message);
    };

    return (
      <AuthSocButton onClick={handleWarning}>
        <CardMedia component="img" src={imgGoogle} alt="Google" sx={{ my: 0, mx: 1.25, width: 'auto' }} />
        {mode === 'login' ? 'Đăng nhập với Google' : 'Đăng ký với Google'}
      </AuthSocButton>
    );
  }

  const login = useGoogleLogin({
    onSuccess: async (codeResponse) => {
      try {
        // Authorization code flow - lấy code từ response
        const code = codeResponse?.code;
        
        if (!code) {
          throw new Error('Không nhận được authorization code từ Google');
        }

        // Call googleLogin from JWTContext to save code and redirect
        // Backend sẽ xử lý code: trao đổi lấy token, verify, v.v.
        if (googleLogin) {
          await googleLogin(code);
        }

        enqueueSnackbar('Đăng nhập Google thành công!', { variant: 'success' });
        
        // Handle navigation using React Router with fallback
        const redirectUrl = localStorage.getItem('redirectUrl') || '/dashboard/default';
        localStorage.removeItem('redirectUrl');
        
        if (navigate) {
          // Use React Router navigation if available
          navigate(redirectUrl, { replace: true });
        } else {
          // Fallback to window.location if Router context not available
          window.location.href = redirectUrl;
        }
        
        onSuccess?.();
      } catch (error) {
        // Sử dụng getErrorMessage để xử lý ErrorCode object từ axios interceptor
        const errorMessage = getErrorMessage(error) || 'Đăng nhập Google thất bại. Vui lòng thử lại.';
        enqueueSnackbar(errorMessage, { variant: 'error' });
        onError?.(errorMessage);
      }
    },
    onError: (error) => {
      console.error('Google OAuth error:', error);
      const errorMessage = error?.error_description || 'Đăng nhập Google bị hủy hoặc thất bại.';
      enqueueSnackbar(errorMessage, { variant: 'warning' });
      onError?.(errorMessage);
    },
    flow: 'auth-code',
    ux_mode: 'popup'
  });

  const handleClick = () => {
    if (!GOOGLE_CLIENT_ID) {
      const message = 'Google OAuth chưa được cấu hình: thiếu VITE_APP_GOOGLE_CLIENT_ID';
      enqueueSnackbar(message, { variant: 'warning' });
      onError?.(message);
      return;
    }
    login();
  };

  return (
    <AuthSocButton onClick={handleClick}>
      <CardMedia component="img" src={imgGoogle} alt="Google" sx={{ my: 0, mx: 1.25, width: 'auto' }} />
      {mode === 'login' ? 'Đăng nhập với Google' : 'Đăng ký với Google'}
    </AuthSocButton>
  );
}

GoogleOAuthButton.propTypes = {
  mode: PropTypes.oneOf(['login', 'register']),
  onSuccess: PropTypes.func,
  onError: PropTypes.func
};