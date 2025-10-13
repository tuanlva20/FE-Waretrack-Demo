/**
 * @fileoverview Type definitions for goods (hàng hóa) management
 */

/**
 * @typedef {Object} Goods
 * @property {number} id - Unique identifier
 * @property {string} code - Mã hàng (product code)
 * @property {string} barcode - Mã vạch (barcode)
 * @property {string} name - Tên hàng (product name)
 * @property {number} categoryId - ID nhóm hàng
 * @property {string} categoryName - Tên nhóm hàng
 * @property {number} brandId - ID thương hiệu
 * @property {string} brandName - Tên thương hiệu
 * @property {number} unitId - ID đơn vị tính
 * @property {string} unitName - Tên đơn vị tính
 * @property {number} costPrice - Giá vốn
 * @property {number} salePrice - Giá bán
 * @property {number} stock - Tồn kho
 * @property {string} description - Mô tả sản phẩm
 * @property {string[]} images - Danh sách hình ảnh
 * @property {boolean} isActive - Trạng thái hoạt động
 * @property {string} createdAt - Ngày tạo
 * @property {string} updatedAt - Ngày cập nhật
 */

/**
 * @typedef {Object} GoodsFormData
 * @property {string} code - Mã hàng
 * @property {string} barcode - Mã vạch
 * @property {string} name - Tên hàng
 * @property {number|string} categoryId - ID nhóm hàng
 * @property {number|string} brandId - ID thương hiệu
 * @property {number|string} unitId - ID đơn vị tính
 * @property {number|string} costPrice - Giá vốn
 * @property {number|string} salePrice - Giá bán
 * @property {number|string} stock - Tồn kho
 * @property {string} description - Mô tả sản phẩm
 * @property {File[]} images - Danh sách file hình ảnh
 * @property {boolean} isActive - Trạng thái hoạt động
 */

/**
 * @typedef {Object} GoodsListFilters
 * @property {string} search - Từ khóa tìm kiếm
 * @property {number|string} categoryId - ID nhóm hàng
 * @property {number|string} brandId - ID thương hiệu
 * @property {number} page - Trang hiện tại
 * @property {number} pageSize - Số item trên trang
 * @property {string} sort - Sắp xếp (field:direction)
 */

/**
 * @typedef {Object} Category
 * @property {number} id - ID nhóm hàng
 * @property {string} name - Tên nhóm hàng
 * @property {string} description - Mô tả nhóm hàng
 * @property {boolean} isActive - Trạng thái hoạt động
 */

/**
 * @typedef {Object} Brand
 * @property {number} id - ID thương hiệu
 * @property {string} name - Tên thương hiệu
 * @property {string} description - Mô tả thương hiệu
 * @property {boolean} isActive - Trạng thái hoạt động
 */

/**
 * @typedef {Object} Unit
 * @property {number} id - ID đơn vị tính
 * @property {string} name - Tên đơn vị tính
 * @property {string} description - Mô tả đơn vị tính
 * @property {boolean} isActive - Trạng thái hoạt động
 * @property {string} createdAt - Ngày tạo
 * @property {string} updatedAt - Ngày cập nhật
 */

/**
 * @typedef {Object} UnitFormData
 * @property {string} name - Tên đơn vị tính
 * @property {string} description - Mô tả đơn vị tính
 */

/**
 * @typedef {Object} GoodsListResponse
 * @property {Goods[]} goods - Danh sách hàng hóa
 * @property {Object} pagination - Thông tin phân trang
 * @property {number} pagination.page - Trang hiện tại
 * @property {number} pagination.pageSize - Số item trên trang
 * @property {number} pagination.total - Tổng số item
 * @property {number} pagination.totalPages - Tổng số trang
 */

/**
 * @typedef {Object} ImportResult
 * @property {number} imported - Số lượng import thành công
 * @property {number} failed - Số lượng import thất bại
 * @property {ImportError[]} errors - Danh sách lỗi
 */

/**
 * @typedef {Object} ImportError
 * @property {number} row - Số dòng lỗi
 * @property {string} field - Trường bị lỗi
 * @property {string} message - Thông báo lỗi
 */

export {};
