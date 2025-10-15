// assets
import { Calendar } from 'iconsax-reactjs';

// ==============================|| OVERRIDES - DATE PICKER ||============================== //

export default function DatePicker() {
  return {
    MuiDatePicker: {
      defaultProps: {
        slots: { openPickerIcon: () => <Calendar /> }
      },
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            fontSize: '0.875rem' // Match other small inputs
          }
        }
      }
    }
  };
}
