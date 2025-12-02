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
    .matches(/^[A-Z0-9-/.]+$/, 'Mã hàng chỉ được chứa chữ hoa, số, dấu gạch ngang, dấu gạch chéo và dấu chấm'),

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
      if (numValue < 0) return this.createError({ message: 'Giá vốn phải lớn hơn hoặc bằng 0' });
      if (numValue > 999999999) return this.createError({ message: 'Giá vốn không được quá 999,999,999' });
      return true;
    })
    .test('cost-price-zero-validation', 'Giá vốn không được bằng 0 khi giá bán lớn hơn 0', function (value) {
      const { salePrice } = this.parent;
      const numValue = Number(value);
      const numSalePrice = Number(salePrice);
      if (numValue === 0 && salePrice && numSalePrice > 0) {
        return this.createError({
          message: 'Giá vốn không được bằng 0 khi giá bán lớn hơn 0',
          path: 'costPrice'
        });
      }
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
    .test('sale-price-zero-cost-validation', 'Giá bán không được lớn hơn 0 khi giá vốn bằng 0', function (value) {
      const { costPrice } = this.parent;
      const numValue = Number(value);
      const numCostPrice = Number(costPrice);
      if (value && numValue > 0 && costPrice && numCostPrice === 0) {
        return this.createError({
          message: 'Giá bán không được lớn hơn 0 khi giá vốn bằng 0',
          path: 'salePrice'
        });
      }
      return true;
    })
    .test('sale-price-less-than-cost', 'Giá bán không được nhỏ hơn giá vốn', function (value) {
      const { costPrice } = this.parent;
      const numValue = Number(value);
      const numCostPrice = Number(costPrice);
      
      // Skip validation if either value is not set or is 0
      if (!value || numValue === 0 || !costPrice || numCostPrice === 0) return true;
      
      // Check if sale price is less than cost price
      if (numValue < numCostPrice) {
        return this.createError({
          message: 'Giá bán không được nhỏ hơn giá vốn',
          path: 'salePrice'
        });
      }
      return true;
    }),

  stock: yup
    .mixed()
    .nullable()
    .test('is-valid-stock', 'Tồn kho phải là số hợp lệ', function (value) {
      if (value === null || value === undefined) return true; // Optional field
      
      // If it's a number (legacy support)
      if (typeof value === 'number') {
        if (value < 0) return this.createError({ message: 'Tồn kho phải lớn hơn hoặc bằng 0' });
        if (value > 999999999) return this.createError({ message: 'Tồn kho không được quá 999,999,999' });
        return true;
      }
      
      // If it's a fraction object
      if (typeof value === 'object' && value.numerator !== undefined && value.denominator !== undefined) {
        if (value.denominator === 0) return this.createError({ message: 'Mẫu số không được bằng 0' });
        if (value.numerator < 0) return this.createError({ message: 'Tồn kho phải lớn hơn hoặc bằng 0' });
        if (value.decimal > 999999999) return this.createError({ message: 'Tồn kho không được quá 999,999,999' });
        return true;
      }
      
      return this.createError({ message: 'Tồn kho phải là số hoặc phân số hợp lệ' });
    }),

  weight: yup.number().nullable().min(0, 'Trọng lượng phải lớn hơn hoặc bằng 0').max(999999, 'Trọng lượng không được quá 999,999'),

  basicUnitId: yup
    .mixed()
    .required('Đơn vị cơ bản là bắt buộc')
    .test('is-valid-unit', 'Vui lòng chọn đơn vị cơ bản', function (value) {
      if (value === null || value === undefined || value === '') return false;
      return !isNaN(Number(value)) && Number(value) > 0;
    }),

  unitId: yup
    .mixed()
    .nullable()
    .test('is-valid-unit', 'Vui lòng chọn đơn vị tính', function (value) {
      if (value === null || value === undefined || value === '') return true; // Optional now
      return !isNaN(Number(value)) && Number(value) > 0;
    })
});

// Details tab validation schema
export const goodsDetailsSchema = yup.object({
  description: yup.string().nullable().max(1000, 'Mô tả không được quá 1000 ký tự'),

  images: yup.array().nullable().max(5, 'Chỉ được tải lên tối đa 5 hình ảnh'),

  isActive: yup.boolean().required('Trạng thái hoạt động là bắt buộc')
});

// Complete form validation schema (combines all tabs)
export const goodsFormSchema = yup.object().shape({
  ...goodsBasicInfoSchema.fields,
  ...goodsDetailsSchema.fields
});

// Import validation schema for single row (new Excel format)
export const goodsImportRowSchema = yup.object({
  code: yup
    .string()
    .required('Mã hàng là bắt buộc')
    .min(3, 'Mã hàng phải có ít nhất 3 ký tự')
    .max(20, 'Mã hàng không được quá 20 ký tự')
    .matches(/^[A-Z0-9-/.]+$/, 'Mã hàng chỉ được chứa chữ hoa, số, dấu gạch ngang, dấu gạch chéo và dấu chấm'),

  name: yup
    .string()
    .required('Tên hàng là bắt buộc')
    .min(2, 'Tên hàng phải có ít nhất 2 ký tự')
    .max(200, 'Tên hàng không được quá 200 ký tự'),

  categoryName: yup.string().required('Nhóm hàng là bắt buộc').min(1, 'Nhóm hàng không được để trống'),

  brandName: yup
    .string()
    .nullable()
    .test('brand-validation', 'Thương hiệu không hợp lệ', function (value) {
      // Brand can be null/empty, but if provided should be valid string
      if (!value || value === '' || value === null) return true;
      if (typeof value !== 'string') return false;
      if (value.length > 100) return this.createError({ message: 'Thương hiệu không được quá 100 ký tự' });
      return true;
    }),

  costPrice: yup
    .number()
    .required('Giá vốn là bắt buộc')
    .min(0, 'Giá vốn phải lớn hơn hoặc bằng 0')
    .max(999999999, 'Giá vốn không được quá 999,999,999'),

  salePrice: yup
    .number()
    .required('Giá bán là bắt buộc')
    .min(0, 'Giá bán phải lớn hơn hoặc bằng 0')
    .max(999999999, 'Giá bán không được quá 999,999,999'),

  stock: yup.number().required('Tồn kho là bắt buộc').max(999999999, 'Tồn kho không được quá 999,999,999'),

  unit: yup
    .string()
    .required('Đơn vị tính là bắt buộc')
    .min(1, 'Đơn vị tính không được để trống')
    .max(20, 'Đơn vị tính không được quá 20 ký tự'),

  isActive: yup.boolean().required('Trạng thái hoạt động là bắt buộc')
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
  basicUnitId: null,
  unitId: null,
  description: '',
  images: [],
  isActive: true
};

// Common units for dropdown
export const commonUnits = ['Cái', 'Chiếc', 'Bộ', 'Kg', 'Gram', 'Lít', 'Ml', 'Mét', 'Cm', 'Thùng', 'Hộp', 'Gói'];
