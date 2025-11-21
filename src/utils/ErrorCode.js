/**
 * Lớp ErrorCode để quản lý mã lỗi và thông báo lỗi cho người dùng
 */
class ErrorCode {
  constructor(code, errorMessage) {
    this.code = code;
    this.errorMessage = errorMessage;
  }

  /**
   * Lấy mã lỗi
   * @returns {string} Mã lỗi
   */
  getCode() {
    return this.code;
  }

  /**
   * Lấy thông báo lỗi cho người dùng
   * @returns {string} Thông báo lỗi
   */
  getErrorMessage() {
    return this.errorMessage;
  }

  /**
   * Lấy validation errors
   * @returns {Object|Array|null} Validation errors
   */
  getValidationErrors() {
    return this.validationErrors || null;
  }

  /**
   * Lấy errors array
   * @returns {Array|null} Errors array
   */
  getErrors() {
    return this.errors || null;
  }

  /**
   * Kiểm tra xem có validation errors không
   * @returns {boolean}
   */
  hasValidationErrors() {
    return !!(this.validationErrors && 
      ((Array.isArray(this.validationErrors) && this.validationErrors.length > 0) ||
       (typeof this.validationErrors === 'object' && Object.keys(this.validationErrors).length > 0)));
  }

  /**
   * Kiểm tra xem có phải lỗi 401 (Unauthorized) không
   * @returns {boolean}
   */
  isUnauthorized() {
    return this.code === '401' || this.code === 401;
  }

  /**
   * Kiểm tra xem có phải lỗi 403 (Forbidden) không
   * @returns {boolean}
   */
  isForbidden() {
    return this.code === '403' || this.code === 403;
  }

  /**
   * Kiểm tra xem có phải lỗi 404 (Not Found) không
   * @returns {boolean}
   */
  isNotFound() {
    return this.code === '404' || this.code === 404;
  }

  /**
   * Kiểm tra xem có phải lỗi 500 (Internal Server Error) không
   * @returns {boolean}
   */
  isServerError() {
    return this.code === '500' || this.code === 500;
  }

  /**
   * Chuyển đổi thành object để serialize
   * @returns {Object}
   */
  toObject() {
    const obj = {
      code: this.code,
      errorMessage: this.errorMessage
    };

    if (this.validationErrors) {
      obj.validationErrors = this.validationErrors;
    }

    if (this.errors) {
      obj.errors = this.errors;
    }

    if (this.details) {
      obj.details = this.details;
    }

    return obj;
  }

  /**
   * Tạo ErrorCode từ object
   * @param {Object} obj - Object chứa code và errorMessage
   * @returns {ErrorCode}
   */
  static fromObject(obj) {
    return new ErrorCode(obj.code, obj.errorMessage);
  }

  /**
   * Tạo ErrorCode từ response của API
   * @param {Object} response - Response từ API
   * @returns {ErrorCode}
   */
  static fromApiResponse(response) {
    const status = response?.status || response?.statusCode;
    const data = response?.data || response;

    // Nếu response có cấu trúc chuẩn với errorCode và errorMessage từ BE
    if (data?.errorCode && data?.errorMessage) {
      const errorCode = new ErrorCode(data.errorCode, data.errorMessage);

      // Thêm thông tin errors array nếu có
      if (data?.errors && Array.isArray(data.errors)) {
        errorCode.errors = data.errors;
      }

      // Thêm thông tin validationErrors nếu có (array hoặc object)
      if (data?.validationErrors) {
        errorCode.validationErrors = data.validationErrors;
      }

      // Thêm thông tin details nếu có
      if (data?.details && Array.isArray(data.details)) {
        errorCode.details = data.details;
      }

      return errorCode;
    }

    // Nếu response có cấu trúc chuẩn với code và errorMessage
    if (data?.code && data?.errorMessage) {
      const errorCode = new ErrorCode(data.code, data.errorMessage);

      // Thêm thông tin errors array nếu có
      if (data?.errors && Array.isArray(data.errors)) {
        errorCode.errors = data.errors;
      }

      return errorCode;
    }

    // Nếu chỉ có status code, tạo thông báo mặc định
    const defaultMessages = {
      401: 'Bạn không có quyền truy cập. Vui lòng đăng nhập lại.',
      403: 'Bạn không có quyền thực hiện hành động này.',
      404: 'Không tìm thấy dữ liệu yêu cầu.',
      500: 'Lỗi máy chủ. Vui lòng thử lại sau.',
      400: 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.',
      422: 'Dữ liệu không đúng định dạng yêu cầu.'
    };

    const errorMessage = data?.message || data?.error || defaultMessages[status] || 'Đã xảy ra lỗi. Vui lòng thử lại.';
    const errorCode = new ErrorCode(status, errorMessage);

    // Thêm thông tin errors array nếu có
    if (data?.errors && Array.isArray(data.errors)) {
      errorCode.errors = data.errors;
    }

    return errorCode;
  }
}

export default ErrorCode;
