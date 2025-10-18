import * as yup from 'yup';

// ==============================|| SUPPLIER FORM SCHEMA ||============================== //

export const supplierFormSchema = yup.object().shape({
  name: yup
    .string()
    .required('Tên nhà cung cấp là bắt buộc')
    .min(2, 'Tên nhà cung cấp phải có ít nhất 2 ký tự')
    .max(100, 'Tên nhà cung cấp không được vượt quá 100 ký tự'),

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

  address: yup.string().max(200, 'Địa chỉ không được vượt quá 200 ký tự'),

  cityId: yup.number().nullable().typeError('Thành phố không hợp lệ'),

  districtId: yup.number().nullable().typeError('Quận/huyện không hợp lệ'),

  wardId: yup.number().nullable().typeError('Phường/xã không hợp lệ'),

  status: yup.string().required('Trạng thái là bắt buộc').oneOf(['active', 'inactive'], 'Trạng thái không hợp lệ')
});

export const defaultSupplierFormValues = {
  name: '',
  phone: '',
  email: '',
  taxCode: '',
  address: '',
  cityId: null,
  districtId: null,
  wardId: null,
  status: 'active'
};
