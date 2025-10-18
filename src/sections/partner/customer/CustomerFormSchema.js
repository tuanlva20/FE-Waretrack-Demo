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

  email: yup.string().email('Email không hợp lệ').max(100, 'Email không được vượt quá 100 ký tự'),

  taxCode: yup
    .string()
    .matches(/^[0-9\-]*$/, 'Mã số thuế chỉ được chứa số và dấu gạch ngang')
    .max(20, 'Mã số thuế không được vượt quá 20 ký tự'),

  cccd: yup
    .string()
    .matches(/^[0-9]*$/, 'Số CCCD chỉ được chứa số')
    .length(12, 'Số CCCD phải có đúng 12 số'),

  address: yup.string().max(200, 'Địa chỉ không được vượt quá 200 ký tự'),

  provinceId: yup.number().nullable().typeError('Tỉnh/thành phố không hợp lệ'),

  districtId: yup.number().nullable().typeError('Quận/huyện không hợp lệ'),

  wardId: yup.number().nullable().typeError('Phường/xã không hợp lệ'),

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
  districtId: null,
  wardId: null,
  status: 'active'
};
