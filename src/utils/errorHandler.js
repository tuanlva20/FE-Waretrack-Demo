import ErrorCode from './ErrorCode';

/**
 * Xử lý lỗi từ API response và trả về ErrorCode
 * @param {Object} error - Lỗi từ axios hoặc API
 * @returns {ErrorCode} ErrorCode object
 */
export const parseApiError = (error) => {
  // Nếu error đã là ErrorCode
  if (error instanceof ErrorCode) {
    return error;
  }

  // Nếu error có response từ axios
  if (error?.response) {
    return ErrorCode.fromApiResponse(error.response);
  }

  // Nếu error có cấu trúc chuẩn
  if (error?.code && error?.errorMessage) {
    return new ErrorCode(error.code, error.errorMessage);
  }

  // Nếu error có cấu trúc với errorCode (từ BE)
  if (error?.errorCode && error?.errorMessage) {
    return new ErrorCode(error.errorCode, error.errorMessage);
  }

  // Nếu error có status và message
  if (error?.status && error?.message) {
    return new ErrorCode(error.status, error.message);
  }

  // Nếu error có statusCode và message
  if (error?.statusCode && error?.message) {
    return new ErrorCode(error.statusCode, error.message);
  }

  // Fallback cho các trường hợp khác
  const message = error?.message || error?.error || 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.';
  return new ErrorCode('UNKNOWN', message);
};

/**
 * Xác định mức độ nghiêm trọng của lỗi để set màu snackbar
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {string} Mức độ nghiêm trọng: 'error', 'warning', 'info'
 */
export const severityFromParsedError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return 'error';
  }

  const code = errorCode.getCode();

  // HTTP Status Codes
  if (code === 401 || code === '401') {
    return 'warning';
  }

  if (code === 403 || code === '403') {
    return 'error';
  }

  if (code === 404 || code === '404') {
    return 'info';
  }

  if (code === 500 || code === '500') {
    return 'error';
  }

  if (code === 400 || code === '400' || code === 422 || code === '422') {
    return 'warning';
  }

  // Authentication & Authorization Errors
  if (code === 'AUTH_001' || code === 'AUTH_005') {
    return 'error'; // Không được phép truy cập, Truy cập bị từ chối
  }

  if (code === 'AUTH_002') {
    return 'warning'; // Email hoặc mật khẩu không chính xác
  }

  if (code === 'AUTH_003' || code === 'AUTH_004') {
    return 'warning'; // Token hết hạn, Token không hợp lệ
  }

  // Validation Errors
  if (typeof code === 'string' && code.startsWith('VAL_')) {
    return 'warning';
  }

  // Resource Errors
  if (typeof code === 'string' && code.startsWith('RES_')) {
    return 'info';
  }

  // System Errors
  if (typeof code === 'string' && code.startsWith('SYS_')) {
    return 'error';
  }

  // Mặc định là error
  return 'error';
};

/**
 * Kết hợp lỗi form và lỗi submit để hiển thị trong Formik
 * @param {ErrorCode} errorCode - ErrorCode object
 * @param {Object} formErrors - Lỗi của các field trong form
 * @returns {Object} Object chứa errors cho Formik
 */
export const combineFormikErrors = (errorCode, formErrors = {}) => {
  if (!(errorCode instanceof ErrorCode)) {
    return {
      ...formErrors,
      submit: errorCode?.message || 'Đã xảy ra lỗi. Vui lòng thử lại.'
    };
  }

  return {
    ...formErrors,
    submit: errorCode.getErrorMessage()
  };
};

/**
 * Tạo thông báo lỗi thân thiện cho người dùng
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {string} Thông báo lỗi thân thiện
 */
export const getFriendlyErrorMessage = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return 'Đã xảy ra lỗi. Vui lòng thử lại.';
  }

  const code = errorCode.getCode();
  const message = errorCode.getErrorMessage();

  // Tạo thông báo thân thiện dựa trên mã lỗi
  const friendlyMessages = {
    // HTTP Status Codes
    401: 'Thông tin đăng nhập không chính xác. Vui lòng kiểm tra lại email và mật khẩu.',
    403: 'Bạn không có quyền thực hiện hành động này.',
    404: 'Không tìm thấy thông tin yêu cầu.',
    500: 'Hệ thống đang gặp sự cố. Vui lòng thử lại sau ít phút.',
    400: 'Thông tin không hợp lệ. Vui lòng kiểm tra lại.',
    422: 'Dữ liệu không đúng định dạng. Vui lòng kiểm tra lại thông tin.',

    // Authentication & Authorization Errors
    AUTH_001: 'Không được phép truy cập',
    AUTH_002: 'Email hoặc mật khẩu không chính xác',
    AUTH_003: 'Token đã hết hạn',
    AUTH_004: 'Token không hợp lệ',
    AUTH_005: 'Truy cập bị từ chối',

    // Validation Errors
    VAL_001: 'Dữ liệu không hợp lệ',
    VAL_002: 'Email đã tồn tại',
    VAL_003: 'Định dạng email không hợp lệ',
    VAL_004: 'Mật khẩu phải có ít nhất 6 ký tự',
    VAL_005: 'Trường bắt buộc không được để trống',
    VAL_006: 'Tên hàng hóa đã tồn tại.',

    // Resource Errors
    RES_001: 'Không tìm thấy tài nguyên',
    RES_002: 'Không tìm thấy người dùng',
    RES_003: 'Không tìm thấy vai trò',

    // System Errors
    SYS_001: 'Lỗi hệ thống',
    SYS_002: 'Yêu cầu không hợp lệ',
    SYS_003: 'Lỗi cơ sở dữ liệu',
    SYS_004: 'Lỗi dịch vụ bên ngoài',
    SYS_005: 'Lỗi cấu hình hệ thống'
  };

  // Ưu tiên friendly message từ mapping nếu có
  if (friendlyMessages[code]) {
    return friendlyMessages[code];
  }

  // Nếu đã có thông báo thân thiện từ BE, sử dụng nó
  if (message && !message.includes('Error') && !message.includes('Exception')) {
    return message;
  }

  return message || 'Đã xảy ra lỗi. Vui lòng thử lại.';
};

/**
 * Kiểm tra xem lỗi có phải là lỗi xác thực không
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {boolean}
 */
export const isAuthError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return false;
  }

  return errorCode.isUnauthorized();
};

/**
 * Kiểm tra xem lỗi có phải là AUTH_002 (thông tin đăng nhập không chính xác) không
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {boolean}
 */
export const isAccountNotFoundError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return false;
  }

  return errorCode.getCode() === 'AUTH_002';
};

/**
 * Kiểm tra xem lỗi có phải là lỗi xác thực (AUTH_*) không
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {boolean}
 */
export const isAuthenticationError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return false;
  }

  const code = errorCode.getCode();
  return typeof code === 'string' && code.startsWith('AUTH_');
};

/**
 * Kiểm tra xem lỗi có phải là lỗi validation (VAL_*) không
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {boolean}
 */
export const isValidationError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return false;
  }

  const code = errorCode.getCode();
  return typeof code === 'string' && code.startsWith('VAL_');
};

/**
 * Kiểm tra xem lỗi có phải là lỗi resource (RES_*) không
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {boolean}
 */
export const isResourceError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return false;
  }

  const code = errorCode.getCode();
  return typeof code === 'string' && code.startsWith('RES_');
};

/**
 * Kiểm tra xem lỗi có phải là lỗi hệ thống (SYS_*) không
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {boolean}
 */
export const isSystemError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return false;
  }

  const code = errorCode.getCode();
  return typeof code === 'string' && code.startsWith('SYS_');
};

/**
 * Kiểm tra xem lỗi có phải là lỗi máy chủ không
 * @param {ErrorCode} errorCode - ErrorCode object
 * @returns {boolean}
 */
export const isServerError = (errorCode) => {
  if (!(errorCode instanceof ErrorCode)) {
    return false;
  }

  return errorCode.isServerError();
};

/**
 * Log lỗi chi tiết cho development
 * @param {ErrorCode} errorCode - ErrorCode object
 * @param {string} context - Ngữ cảnh xảy ra lỗi
 */
export const logError = (errorCode, context = '') => {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🚨 Error in ${context}`);
    console.error('Error Code:', errorCode.getCode());
    console.error('Error Message:', errorCode.getErrorMessage());
    console.error('Full Error Object:', errorCode.toObject());
    console.groupEnd();
  }
};

/**
 * Lấy error message từ parsed error để hiển thị cho người dùng
 * Bao gồm cả validationErrors nếu có
 * 
 * @param {ErrorCode|Object} parsedError - Parsed error object
 * @returns {string} Error message
 * 
 * @example
 * // API response với validationErrors dạng object
 * {
 *   errorCode: "VAL_001",
 *   errorMessage: "Dữ liệu không hợp lệ",
 *   validationErrors: {
 *     name: ["Tên không được để trống", "Tên phải có ít nhất 3 ký tự"],
 *     email: "Email không đúng định dạng"
 *   }
 * }
 * // Output: "Dữ liệu không hợp lệ. name: Tên không được để trống; name: Tên phải có ít nhất 3 ký tự; email: Email không đúng định dạng"
 * 
 * @example
 * // API response với validationErrors dạng array
 * {
 *   errorCode: "VAL_001",
 *   errorMessage: "Dữ liệu không hợp lệ",
 *   validationErrors: [
 *     { field: "name", message: "Tên không được để trống" },
 *     { field: "email", message: "Email không đúng định dạng" }
 *   ]
 * }
 * // Output: "Dữ liệu không hợp lệ. name: Tên không được để trống; email: Email không đúng định dạng"
 * 
 * @example
 * // API response với errors array
 * {
 *   errorCode: "ORD_001",
 *   errorMessage: "Không thể tạo đơn hàng",
 *   errors: ["Sản phẩm không đủ tồn kho", "Khách hàng đã vượt hạn mức công nợ"]
 * }
 * // Output: "Không thể tạo đơn hàng. Sản phẩm không đủ tồn kho; Khách hàng đã vượt hạn mức công nợ"
 */
export const getErrorMessage = (parsedError) => {
  if (!parsedError) {
    return 'Đã xảy ra lỗi';
  }

  let mainMessage = '';

  // Lấy main error message
  if (typeof parsedError.getErrorMessage === 'function') {
    mainMessage = parsedError.getErrorMessage();
  } else if (parsedError.errorMessage) {
    mainMessage = parsedError.errorMessage;
  } else if (parsedError.message) {
    mainMessage = parsedError.message;
  } else {
    mainMessage = 'Đã xảy ra lỗi';
  }

  // Thêm validationErrors nếu có
  const validationMessages = [];
  
  if (parsedError.validationErrors) {
    // Nếu validationErrors là object (key-value pairs)
    if (typeof parsedError.validationErrors === 'object' && !Array.isArray(parsedError.validationErrors)) {
      Object.entries(parsedError.validationErrors).forEach(([field, errors]) => {
        if (Array.isArray(errors)) {
          errors.forEach(error => {
            validationMessages.push(`${field}: ${error}`);
          });
        } else if (typeof errors === 'string') {
          validationMessages.push(`${field}: ${errors}`);
        }
      });
    }
    // Nếu validationErrors là array
    else if (Array.isArray(parsedError.validationErrors)) {
      parsedError.validationErrors.forEach(error => {
        if (typeof error === 'string') {
          validationMessages.push(error);
        } else if (error.field && error.message) {
          validationMessages.push(`${error.field}: ${error.message}`);
        } else if (error.message) {
          validationMessages.push(error.message);
        }
      });
    }
  }

  // Thêm errors array nếu có
  if (parsedError.errors && Array.isArray(parsedError.errors)) {
    parsedError.errors.forEach(error => {
      if (typeof error === 'string') {
        validationMessages.push(error);
      } else if (error.message) {
        validationMessages.push(error.message);
      }
    });
  }

  // Kết hợp main message với validation messages
  if (validationMessages.length > 0) {
    return `${mainMessage}. ${validationMessages.join('; ')}`;
  }

  return mainMessage;
};
