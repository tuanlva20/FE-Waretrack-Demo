import * as yup from 'yup';

// ==============================|| CUSTOMER FORM SCHEMA ||============================== //

export const customerFormSchema = yup.object().shape({
  name: yup
    .string()
    .required('Tên khách hàng là bắt buộc')
    .min(2, 'Tên khách hàng phải có ít nhất 2 ký tự')
    .max(100, 'Tên khách hàng không được vượt quá 100 ký tự'),

  phone: yup
    .string()
    .required('Số điện thoại là bắt buộc')
    .matches(/^[0-9+\-\s()]+$/, 'Số điện thoại không hợp lệ')
    .min(10, 'Số điện thoại phải có ít nhất 10 số')
    .max(15, 'Số điện thoại không được vượt quá 15 số'),

  email: yup
    .string()
    .nullable()
    .transform((value) => (value === '' ? null : value))
    .email('Email không hợp lệ')
    .max(100, 'Email không được vượt quá 100 ký tự'),

  taxCode: yup
    .string()
    .nullable()
    .transform((value) => (value === '' ? null : value))
    .test('taxCode-format', 'Mã số thuế chỉ được chứa số và dấu gạch ngang', (value) => {
      if (!value) return true;
      return /^[0-9\-]*$/.test(value);
    })
    .max(20, 'Mã số thuế không được vượt quá 20 ký tự'),

  cccd: yup
    .string()
    .nullable()
    .transform((value) => (value === '' ? null : value))
    .test('cccd-format', 'Số CCCD chỉ được chứa số', (value) => {
      if (!value) return true;
      return /^[0-9]*$/.test(value);
    })
    .test('cccd-length', 'Số CCCD phải có đúng 12 số', (value) => {
      if (!value) return true;
      return value.length === 12;
    }),

  address: yup.string().required('Địa chỉ là bắt buộc').max(200, 'Địa chỉ không được vượt quá 200 ký tự'),

  provinceId: yup.number().required('Tỉnh/thành phố là bắt buộc').typeError('Tỉnh/thành phố không hợp lệ'),

  wardId: yup.number().required('Phường/xã là bắt buộc').typeError('Phường/xã không hợp lệ'),

  debtAmount: yup.number().nullable().min(0, 'Số nợ không được âm').typeError('Số nợ phải là số'),

  status: yup.string().required('Trạng thái là bắt buộc').oneOf(['active', 'inactive'], 'Trạng thái không hợp lệ')
});

export const defaultCustomerFormValues = {
  name: '',
  phone: '',
  email: '',
  taxCode: '',
  cccd: '',
  address: '',
  provinceId: null,
  wardId: null,
  debtAmount: 0,
  status: 'active'
};
