import * as yup from 'yup';

/**
 * @fileoverview Validation schemas for goods form
 */

// Basic info tab validation schema
export const goodsBasicInfoSchema = yup.object({
  code: yup
    .string()
    .nullable()
    .min(3, 'Mã hàng phải có ít nhất 3 ký tự')
    .max(20, 'Mã hàng không được quá 20 ký tự')
    .matches(/^[A-Z0-9]*$/, 'Mã hàng chỉ được chứa chữ hoa và số'),

  barcode: yup
    .string()
    .nullable()
    .test('barcode-validation', 'Mã vạch phải có ít nhất 8 số', function (value) {
      if (!value || value === '') return true; // Optional field
      if (!/^\d*$/.test(value)) return this.createError({ message: 'Mã vạch chỉ được chứa số' });
      if (value.length < 8) return this.createError({ message: 'Mã vạch phải có ít nhất 8 số' });
      if (value.length > 20) return this.createError({ message: 'Mã vạch không được quá 20 số' });
      return true;
    }),

  name: yup
    .string()
    .required('Tên hàng là bắt buộc')
    .min(2, 'Tên hàng phải có ít nhất 2 ký tự')
    .max(200, 'Tên hàng không được quá 200 ký tự'),

  categoryId: yup
    .mixed()
    .required('Nhóm hàng là bắt buộc')
    .test('is-valid-category', 'Vui lòng chọn nhóm hàng', function (value) {
      if (value === null || value === undefined || value === '') return false;
      return !isNaN(Number(value)) && Number(value) > 0;
    }),

  brandId: yup
    .mixed()
    .nullable()
    .test('is-number', 'Vui lòng chọn thương hiệu hợp lệ', function (value) {
      if (value === null || value === undefined || value === '') return true; // Optional field
      return !isNaN(Number(value)) && Number(value) > 0;
    }),

  costPrice: yup
    .mixed()
    .required('Giá vốn là bắt buộc')
    .test('is-valid-cost-price', 'Giá vốn phải là số hợp lệ', function (value) {
      if (value === null || value === undefined || value === '') return false;
      const numValue = Number(value);
      if (isNaN(numValue)) return false;
      if (numValue <= 0) return this.createError({ message: 'Giá vốn phải lớn hơn 0' });
      if (numValue > 999999999) return this.createError({ message: 'Giá vốn không được quá 999,999,999' });
      return true;
    }),

  salePrice: yup
    .mixed()
    .nullable()
    .test('is-valid-sale-price', 'Giá bán phải là số hợp lệ', function (value) {
      if (value === null || value === undefined || value === '') return true; // Optional field
      const numValue = Number(value);
      if (isNaN(numValue)) return false;
      if (numValue < 0) return this.createError({ message: 'Giá bán phải lớn hơn hoặc bằng 0' });
      if (numValue > 999999999) return this.createError({ message: 'Giá bán không được quá 999,999,999' });
      return true;
    })
    .test('sale-price-validation', 'Giá bán nên lớn hơn giá vốn', function (value) {
      const { costPrice } = this.parent;
      if (value && costPrice && Number(value) < Number(costPrice)) {
        return this.createError({
          message: 'Giá bán nên lớn hơn giá vốn',
          path: 'salePrice'
        });
      }
      return true;
    }),

  stock: yup
    .number()
    .nullable()
    .min(0, 'Tồn kho phải lớn hơn hoặc bằng 0')
    .max(999999, 'Tồn kho không được quá 999,999')
    .integer('Tồn kho phải là số nguyên'),

  weight: yup.number().nullable().min(0, 'Trọng lượng phải lớn hơn hoặc bằng 0').max(999999, 'Trọng lượng không được quá 999,999'),

  unitId: yup
    .mixed()
    .required('Đơn vị tính là bắt buộc')
    .test('is-valid-unit', 'Vui lòng chọn đơn vị tính', function (value) {
      if (value === null || value === undefined || value === '') return false;
      return !isNaN(Number(value)) && Number(value) > 0;
    })
});

// Details tab validation schema
export const goodsDetailsSchema = yup.object({
  description: yup.string().nullable().max(1000, 'Mô tả không được quá 1000 ký tự'),

  images: yup
    .array()
    .nullable()
    .max(5, 'Chỉ được tải lên tối đa 5 hình ảnh')
    .test('file-size', 'Kích thước file không được quá 5MB', function (files) {
      if (!files || files.length === 0) return true;

      for (const file of files) {
        if (file && file.size && file.size > 5 * 1024 * 1024) {
          return this.createError({
            message: `File "${file.name}" có kích thước quá lớn (tối đa 5MB)`,
            path: 'images'
          });
        }
      }
      return true;
    })
    .test('file-type', 'Chỉ chấp nhận file hình ảnh (JPG, PNG, GIF)', function (files) {
      if (!files || files.length === 0) return true;

      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      for (const file of files) {
        if (file && file.type && !allowedTypes.includes(file.type)) {
          return this.createError({
            message: `File "${file.name}" không phải là định dạng hình ảnh hợp lệ`,
            path: 'images'
          });
        }
      }
      return true;
    }),

  isActive: yup.boolean().required('Trạng thái hoạt động là bắt buộc')
});

// Complete form validation schema (combines all tabs)
export const goodsFormSchema = yup.object().shape({
  ...goodsBasicInfoSchema.fields,
  ...goodsDetailsSchema.fields
});

// Import validation schema for single row
export const goodsImportRowSchema = yup.object({
  code: yup.string().nullable().min(3, 'Mã hàng phải có ít nhất 3 ký tự').max(20, 'Mã hàng không được quá 20 ký tự'),

  barcode: yup
    .string()
    .nullable()
    .test('barcode-validation', 'Mã vạch phải có ít nhất 8 số', function (value) {
      if (!value || value === '') return true; // Optional field
      if (!/^\d*$/.test(value)) return this.createError({ message: 'Mã vạch chỉ được chứa số' });
      if (value.length < 8) return this.createError({ message: 'Mã vạch phải có ít nhất 8 số' });
      if (value.length > 20) return this.createError({ message: 'Mã vạch không được quá 20 số' });
      return true;
    }),

  name: yup
    .string()
    .required('Tên hàng là bắt buộc')
    .min(2, 'Tên hàng phải có ít nhất 2 ký tự')
    .max(200, 'Tên hàng không được quá 200 ký tự'),

  categoryId: yup
    .mixed()
    .required('Nhóm hàng là bắt buộc')
    .test('is-valid-category', 'Vui lòng chọn nhóm hàng', function (value) {
      if (value === null || value === undefined || value === '') return false;
      return !isNaN(Number(value)) && Number(value) > 0;
    }),

  brandId: yup
    .mixed()
    .nullable()
    .test('is-number', 'Vui lòng chọn thương hiệu hợp lệ', function (value) {
      if (value === null || value === undefined || value === '') return true; // Optional field
      return !isNaN(Number(value)) && Number(value) > 0;
    }),

  costPrice: yup
    .mixed()
    .required('Giá vốn là bắt buộc')
    .test('is-valid-cost-price', 'Giá vốn phải là số hợp lệ', function (value) {
      if (value === null || value === undefined || value === '') return false;
      const numValue = Number(value);
      if (isNaN(numValue)) return false;
      if (numValue <= 0) return this.createError({ message: 'Giá vốn phải lớn hơn 0' });
      return true;
    }),

  salePrice: yup
    .mixed()
    .nullable()
    .test('is-valid-sale-price', 'Giá bán phải là số hợp lệ', function (value) {
      if (value === null || value === undefined || value === '') return true; // Optional field
      const numValue = Number(value);
      if (isNaN(numValue)) return false;
      if (numValue < 0) return this.createError({ message: 'Giá bán phải lớn hơn hoặc bằng 0' });
      return true;
    }),

  stock: yup.number().nullable().min(0, 'Tồn kho phải lớn hơn hoặc bằng 0').integer('Tồn kho phải là số nguyên'),

  weight: yup.number().nullable().min(0, 'Trọng lượng phải lớn hơn hoặc bằng 0').max(999999, 'Trọng lượng không được quá 999,999'),

  unitId: yup
    .mixed()
    .required('Đơn vị tính là bắt buộc')
    .test('is-valid-unit', 'Vui lòng chọn đơn vị tính', function (value) {
      if (value === null || value === undefined || value === '') return false;
      return !isNaN(Number(value)) && Number(value) > 0;
    }),

  description: yup.string().nullable().max(1000, 'Mô tả không được quá 1000 ký tự')
});

// Default form values
export const defaultGoodsFormValues = {
  code: null, // null để có thể tự sinh
  barcode: '',
  name: '',
  categoryId: null, // null thay vì empty string
  brandId: null, // null để không bắt buộc
  costPrice: null,
  salePrice: 0,
  stock: null,
  weight: null,
  unitId: null,
  description: '',
  images: [],
  isActive: true
};

// Common units for dropdown
export const commonUnits = ['Cái', 'Chiếc', 'Bộ', 'Kg', 'Gram', 'Lít', 'Ml', 'Mét', 'Cm', 'Thùng', 'Hộp', 'Gói'];
