import { createContext, useEffect, useReducer } from 'react';

// third-party
import { Chance } from 'chance';
import { jwtDecode } from 'jwt-decode';

// reducer - state management
import { INIT, LOGIN, LOGOUT } from 'contexts/auth-reducer/actions';
import authReducer from 'contexts/auth-reducer/auth';

// project-imports
import { googleLogin as googleLoginAPI } from 'api/google';
import Loader from 'components/Loader';
import axios from 'utils/axios';

const chance = new Chance();

// constant
const initialState = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

const verifyToken = (accessToken) => {
  if (!accessToken) {
    return false;
  }
  try {
    const decoded = jwtDecode(accessToken);
    return decoded.exp > Date.now() / 1000;
  } catch (error) {
    console.error('Token verification failed:', error);
    return false;
  }
};

const setSession = (accessToken) => {
  if (accessToken) {
    localStorage.setItem('access_token', accessToken);
    axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  } else {
    localStorage.removeItem('access_token');
    delete axios.defaults.headers.common.Authorization;
  }
};

// ==============================|| JWT CONTEXT & PROVIDER ||============================== //

const JWTContext = createContext(null);

export const JWTProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const init = async () => {
      try {
        const accessToken = window.localStorage.getItem('access_token');
      
        if (accessToken) {
          setSession(accessToken);
          
          try {
            // Thử gọi /me trước với token hiện tại
            const response = await axios.get('/api/account/me');
            const { user } = response.data;
            dispatch({
              type: LOGIN,
              payload: {
                isLoggedIn: true,
                user
              }
            });
          } catch (meError) {
            // Nếu /me thất bại (401), thử refresh
            if (meError?.response?.status === 401) {
              try {
                await axios.post('/api/account/refresh');
                // Sau khi refresh thành công, gọi lại /me
                const response = await axios.get('/api/account/me');
                const { user } = response.data;
                dispatch({
                  type: LOGIN,
                  payload: {
                    isLoggedIn: true,
                    user
                  }
                });
              } catch (refreshErr) {
                console.log('Token refresh failed:', refreshErr);
                dispatch({ type: LOGOUT });
              }
            } else {
              // Nếu lỗi khác 401, logout
              dispatch({ type: LOGOUT });
            }
          }
        } else {
          // Không có token, thử gọi /me trước với cookies
          try {
            const response = await axios.get('/api/account/me');
            // API trả về {status, data, ...} nên user nằm trong response.data.data
            const user = response.data.data || response.data.user;
            dispatch({
              type: LOGIN,
              payload: {
                isLoggedIn: true,
                user
              }
            });
          } catch (meError) {
            // Nếu /me thất bại (401), thử refresh
            if (meError?.response?.status === 401) {
              try {
                await axios.post('/api/account/refresh');
                // Sau khi refresh thành công, gọi lại /me
                const response = await axios.get('/api/account/me');
                const user = response.data.data || response.data.user;
                dispatch({
                  type: LOGIN,
                  payload: {
                    isLoggedIn: true,
                    user
                  }
                });
              } catch (refreshErr) {
                console.log('Token refresh failed:', refreshErr);
                dispatch({ type: LOGOUT });
              }
            } else {
              // Nếu lỗi khác 401, logout
              dispatch({ type: LOGOUT });
            }
          }
        }
      } catch (err) {
        console.error('Auth initialization failed:', err);
        dispatch({
          type: LOGOUT
        });
      } finally {
        dispatch({
          type: INIT
        });
      }
    };

    init();
  }, []);

  const login = async (identifier, password) => {
    const response = await axios.post('/api/account/login', { identifier, password });
    const { access_token, user } = response.data;
    setSession(access_token);
    dispatch({
      type: LOGIN,
      payload: {
        isLoggedIn: true,
        user
      }
    });
    
    // Redirect về URL đã lưu trước đó hoặc dashboard
    const redirectUrl = localStorage.getItem('redirectUrl');
    if (redirectUrl && redirectUrl !== '/login') {
      localStorage.removeItem('redirectUrl');
      window.location.href = redirectUrl;
    } else {
      window.location.href = '/dashboard/default';
    }
  };

  const register = async (email, password, firstName, lastName) => {
    const response = await axios.post('/api/account/register', {
      email,
      password,
      firstName,
      lastName
    });
    return response.data;
  };

  const logout = async () => {
    try {
      // Gọi API logout để clear cookies trên server
      await axios.post('/api/account/logout');
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      // Luôn clear session và redirect
      setSession(null);
      dispatch({ type: LOGOUT });
      window.location.href = '/login';
    }
  };

  const resetPassword = async (email) => {
    console.log('email - ', email);
  };

  const updateProfile = () => {};

  const googleLogin = async (idToken) => {
    try {
      const response = await googleLoginAPI(idToken);
      const { access_token, user } = response.data;
      
      setSession(access_token);
      dispatch({
        type: LOGIN,
        payload: {
          isLoggedIn: true,
          user
        }
      });
      
      // Redirect về dashboard
      window.location.href = '/dashboard/default';
    } catch (error) {
      console.error('Google login failed:', error);
      throw error;
    }
  };

  if (state.isInitialized === false) {
    return <Loader />;
  }

  return <JWTContext.Provider value={{ ...state, login, logout, register, resetPassword, updateProfile, googleLogin }}>{children}</JWTContext.Provider>;
};

export default JWTContext;
