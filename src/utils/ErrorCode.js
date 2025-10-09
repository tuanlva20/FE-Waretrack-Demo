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
    return {
      code: this.code,
      errorMessage: this.errorMessage
    };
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
      return new ErrorCode(data.errorCode, data.errorMessage);
    }

    // Nếu response có cấu trúc chuẩn với code và errorMessage
    if (data?.code && data?.errorMessage) {
      return new ErrorCode(data.code, data.errorMessage);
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

    return new ErrorCode(status, errorMessage);
  }
}

export default ErrorCode;
