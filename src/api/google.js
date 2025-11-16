import axios from 'utils/axios';

/**
 * Google Login API Service
 * Gửi Authorization Code từ Google OAuth đến backend
 * Backend sẽ trao đổi code lấy ID Token và verify
 */

export const googleLogin = async (code) => {
  try {
    const response = await axios.post('/api/account/google-login', {
      code
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {
  googleLogin
};
