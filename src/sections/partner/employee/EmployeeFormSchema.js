import * as yup from 'yup';

// ==============================|| EMPLOYEE FORM SCHEMA ||============================== //

export const employeeFormSchema = yup.object().shape({
  username: yup
    .string()
    .required('Tên đăng nhập là bắt buộc')
    .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự')
    .max(50, 'Tên đăng nhập không được vượt quá 50 ký tự')
    .matches(/^[a-zA-Z0-9._-]+$/, 'Tên đăng nhập chỉ được chứa chữ, số, dấu chấm, gạch dưới và gạch ngang'),

  email: yup.string().required('Email là bắt buộc').email('Email không hợp lệ').max(100, 'Email không được vượt quá 100 ký tự'),

  fullName: yup
    .string()
    .required('Tên đầy đủ là bắt buộc')
    .min(2, 'Tên đầy đủ phải có ít nhất 2 ký tự')
    .max(100, 'Tên đầy đủ không được vượt quá 100 ký tự'),

  phone: yup
    .string()
    .required('Số điện thoại là bắt buộc')
    .matches(/^[0-9+\-\s()]+$/, 'Số điện thoại không hợp lệ')
    .min(10, 'Số điện thoại phải có ít nhất 10 số')
    .max(15, 'Số điện thoại không được vượt quá 15 số'),

  password: yup
    .string()
    .required('Mật khẩu là bắt buộc')
    .min(6, 'Mật khẩu phải có ít nhất 6 ký tự')
    .max(50, 'Mật khẩu không được vượt quá 50 ký tự'),

  confirmPassword: yup
    .string()
    .required('Xác nhận mật khẩu là bắt buộc')
    .oneOf([yup.ref('password')], 'Mật khẩu xác nhận không khớp'),

  status: yup.string().required('Trạng thái là bắt buộc').oneOf(['active', 'inactive'], 'Trạng thái không hợp lệ'),

  birthDate: yup
    .string()
    .nullable()
    .matches(/^\d{4}-\d{2}-\d{2}$/, 'Ngày sinh phải có định dạng YYYY-MM-DD'),

  notes: yup.string().max(500, 'Ghi chú không được vượt quá 500 ký tự'),

  address: yup.string().max(200, 'Địa chỉ không được vượt quá 200 ký tự'),

  provinceId: yup.number().nullable().typeError('Tỉnh/Thành phố không hợp lệ'),

  districtId: yup.number().nullable().typeError('Quận/Huyện không hợp lệ'),

  wardId: yup.number().nullable().typeError('Phường/Xã không hợp lệ'),

  cccd: yup
    .string()
    .nullable()
    .matches(/^[0-9]*$/, 'Số CCCD chỉ được chứa số')
    .test('cccd-length', 'Số CCCD phải có đúng 12 số', function (value) {
      if (!value || value === '') return true; // Allow empty
      return value.length === 12;
    }),

  departmentId: yup.number().nullable().typeError('Phòng ban không hợp lệ'),

  positionId: yup.number().nullable().typeError('Chức danh không hợp lệ'),

  debtAmount: yup.number().nullable().min(0, 'Số nợ không được âm').typeError('Số nợ phải là số'),

  advanceAmount: yup.number().nullable().min(0, 'Số tạm ứng không được âm').typeError('Số tạm ứng phải là số')
});

export const defaultEmployeeFormValues = {
  username: '',
  email: '',
  fullName: '',
  phone: '',
  password: '',
  confirmPassword: '',
  status: 'active',
  birthDate: '',
  notes: '',
  address: '',
  provinceId: null,
  districtId: null,
  wardId: null,
  cccd: '',
  departmentId: null,
  positionId: null,
  debtAmount: 0,
  advanceAmount: 0
};
