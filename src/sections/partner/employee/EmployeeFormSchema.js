import * as Yup from 'yup';

// ==============================|| EMPLOYEE FORM SCHEMA ||============================== //

// Validation schema for employee form
export const employeeFormSchema = Yup.object().shape({
  username: Yup.string()
    .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự')
    .max(50, 'Tên đăng nhập không được vượt quá 50 ký tự')
    .matches(/^[a-zA-Z0-9._-]+$/, 'Tên đăng nhập chỉ được chứa chữ cái, số, dấu chấm, gạch dưới và gạch ngang')
    .required('Tên đăng nhập là bắt buộc'),

  email: Yup.string().email('Email không hợp lệ').max(100, 'Email không được vượt quá 100 ký tự').required('Email là bắt buộc'),

  fullName: Yup.string()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(100, 'Họ tên không được vượt quá 100 ký tự')
    .matches(/^[a-zA-ZÀ-ỹ\s]+$/, 'Họ tên chỉ được chứa chữ cái và khoảng trắng')
    .required('Họ tên là bắt buộc'),

  phone: Yup.string()
    .matches(/^(0[3|5|7|8|9])+([0-9]{8})$/, 'Số điện thoại không hợp lệ (VD: 0123456789)')
    .required('Số điện thoại là bắt buộc'),

  status: Yup.string().oneOf(['active', 'inactive'], 'Trạng thái không hợp lệ').required('Trạng thái là bắt buộc'),

  birthDate: Yup.date()
    .max(new Date(), 'Ngày sinh không được lớn hơn ngày hiện tại')
    .min(new Date('1900-01-01'), 'Ngày sinh không hợp lệ')
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty string or null values
      if (originalValue === '' || originalValue === null) {
        return null;
      }
      return value;
    }),

  notes: Yup.string().max(500, 'Ghi chú không được vượt quá 500 ký tự').nullable(),

  address: Yup.string().max(200, 'Địa chỉ không được vượt quá 200 ký tự').nullable(),

  cccd: Yup.string()
    .matches(/^[0-9]{12}$/, 'Số CCCD phải có đúng 12 chữ số')
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty string
      if (originalValue === '') {
        return null;
      }
      return value;
    }),

  departmentId: Yup.number().positive('Phòng ban không hợp lệ').integer('Phòng ban không hợp lệ').required('Phòng ban là bắt buộc'),

  positionId: Yup.number().positive('Chức danh không hợp lệ').integer('Chức danh không hợp lệ').required('Chức danh là bắt buộc'),

  debtAmount: Yup.number()
    .min(0, 'Số nợ không được âm')
    .max(999999999999, 'Số nợ quá lớn')
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty string or null values
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return 0;
      }
      return value;
    }),

  advanceAmount: Yup.number()
    .min(0, 'Số tạm ứng không được âm')
    .max(999999999999, 'Số tạm ứng quá lớn')
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty string or null values
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return 0;
      }
      return value;
    })
});

// Default form values
export const defaultEmployeeFormValues = {
  username: '',
  email: '',
  fullName: '',
  phone: '',
  status: 'active',
  birthDate: null,
  notes: '',
  address: '',
  cccd: '',
  departmentId: null,
  positionId: null,
  debtAmount: 0,
  advanceAmount: 0,
  avatar: ''
};

// Form field configurations
export const employeeFormFields = {
  username: {
    label: 'Tên đăng nhập',
    placeholder: 'Nhập tên đăng nhập',
    required: true,
    type: 'text',
    maxLength: 50
  },
  email: {
    label: 'Email',
    placeholder: 'Nhập địa chỉ email',
    required: true,
    type: 'email',
    maxLength: 100
  },
  fullName: {
    label: 'Họ và tên',
    placeholder: 'Nhập họ và tên đầy đủ',
    required: true,
    type: 'text',
    maxLength: 100
  },
  phone: {
    label: 'Số điện thoại',
    placeholder: 'Nhập số điện thoại',
    required: true,
    type: 'tel',
    maxLength: 10
  },
  status: {
    label: 'Trạng thái',
    required: true,
    type: 'select',
    options: [
      { value: 'active', label: 'Hoạt động' },
      { value: 'inactive', label: 'Ngừng hoạt động' }
    ]
  },
  birthDate: {
    label: 'Ngày sinh',
    placeholder: 'Chọn ngày sinh',
    required: false,
    type: 'date'
  },
  notes: {
    label: 'Ghi chú',
    placeholder: 'Nhập ghi chú (tùy chọn)',
    required: false,
    type: 'textarea',
    maxLength: 500,
    rows: 3
  },
  address: {
    label: 'Địa chỉ',
    placeholder: 'Nhập địa chỉ',
    required: false,
    type: 'text',
    maxLength: 200
  },
  cccd: {
    label: 'Số CCCD',
    placeholder: 'Nhập số CCCD (12 chữ số)',
    required: false,
    type: 'text',
    maxLength: 12
  },
  departmentId: {
    label: 'Phòng ban',
    placeholder: 'Chọn phòng ban',
    required: true,
    type: 'autocomplete'
  },
  positionId: {
    label: 'Chức danh',
    placeholder: 'Chọn chức danh',
    required: true,
    type: 'autocomplete'
  },
  debtAmount: {
    label: 'Nợ',
    placeholder: '0',
    required: false,
    type: 'currency',
    min: 0
  },
  advanceAmount: {
    label: 'Tạm ứng',
    placeholder: '0',
    required: false,
    type: 'currency',
    min: 0
  },
  avatar: {
    label: 'Ảnh đại diện',
    required: false,
    type: 'file',
    accept: 'image/*',
    maxSize: 5 * 1024 * 1024 // 5MB
  }
};

// Validation messages
export const validationMessages = {
  required: 'Trường này là bắt buộc',
  email: 'Email không hợp lệ',
  phone: 'Số điện thoại không hợp lệ',
  cccd: 'Số CCCD phải có đúng 12 chữ số',
  minLength: (min) => `Phải có ít nhất ${min} ký tự`,
  maxLength: (max) => `Không được vượt quá ${max} ký tự`,
  positive: 'Giá trị phải lớn hơn 0',
  min: (min) => `Giá trị phải lớn hơn hoặc bằng ${min}`,
  max: (max) => `Giá trị phải nhỏ hơn hoặc bằng ${max}`,
  dateMax: 'Ngày không được lớn hơn ngày hiện tại',
  dateMin: 'Ngày không hợp lệ'
};
