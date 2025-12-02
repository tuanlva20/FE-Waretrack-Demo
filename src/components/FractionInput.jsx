import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// ==============================|| FRACTION INPUT COMPONENT ||============================== //

/**
 * Component để nhập và hiển thị phân số
 * Hỗ trợ nhập dạng: 1/3 (phân số) và 10 (số nguyên)
 * Trả về object: { numerator, denominator, decimal }
 */
export default function FractionInput({ 
  value = null, 
  onChange, 
  placeholder = "",
  error = false,
  helperText = "",
  disabled = false,
  size = "small",
  fullWidth = true,
  sx = {}
}) {
  const [inputValue, setInputValue] = useState('');
  const [parsedFraction, setParsedFraction] = useState(null);
  const [hasInvalidInput, setHasInvalidInput] = useState(false);
  const parseTimerRef = useRef(null);

  // Parse input value to fraction (simplified for 2 formats only)
  const parseFraction = (input) => {
    if (!input || input.trim() === '') {
      return null;
    }

    const trimmed = input.trim();
    
    try {
      console.log('Parsing input:', trimmed); // Debug log
      
      // Case 1: Simple fraction (e.g., "1/3", "22/7")
      const fractionMatch = trimmed.match(/^(\d+)\/(\d+)$/);
      console.log('Fraction match:', fractionMatch); // Debug log
      if (fractionMatch) {
        const num = parseInt(fractionMatch[1]);
        const den = parseInt(fractionMatch[2]);
        if (den !== 0) {
          const result = {
            numerator: num,
            denominator: den,
            decimal: num / den,
            display: `${num}/${den}`
          };
          console.log('Fraction result:', result); // Debug log
          return result;
        }
      }

      // Case 2: Whole number (e.g., "5", "10")
      const wholeMatch = trimmed.match(/^(\d+)$/);
      console.log('Whole match:', wholeMatch); // Debug log
      if (wholeMatch) {
        const num = parseInt(wholeMatch[1]);
        const result = {
          numerator: num,
          denominator: 1,
          decimal: num,
          display: num.toString()
        };
        console.log('Whole result:', result); // Debug log
        return result;
      }

    } catch (error) {
      console.error('Error parsing fraction:', error);
    }

    return null;
  };

  // Update input when value prop changes
  useEffect(() => {
    if (value) {
      if (typeof value === 'object' && value.numerator !== undefined && value.denominator !== undefined) {
        // Value is already a fraction object
        setParsedFraction(value);
        if (value.denominator === 1) {
          setInputValue(value.numerator.toString());
        } else {
          setInputValue(`${value.numerator}/${value.denominator}`);
        }
      } else if (typeof value === 'number') {
        // Value is a decimal number
        const parsed = parseFraction(value.toString());
        setParsedFraction(parsed);
        setInputValue(value.toString());
      }
    } else {
      setInputValue('');
      setParsedFraction(null);
    }
  }, [value]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (parseTimerRef.current) {
        clearTimeout(parseTimerRef.current);
      }
    };
  }, []);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    
    // Only allow digits and forward slash, reject decimal points
    const allowedPattern = /^[0-9/]*$/;
    if (!allowedPattern.test(newValue)) {
      // Reject input containing decimal points or other invalid characters
      setHasInvalidInput(true);
      setTimeout(() => setHasInvalidInput(false), 2000); // Clear error after 2 seconds
      return;
    }
    
    // Clear invalid input flag if input is valid
    setHasInvalidInput(false);
    
    setInputValue(newValue);
    
    // Clear previous timer
    if (parseTimerRef.current) {
      clearTimeout(parseTimerRef.current);
    }
    
    // Debounce parsing for 500ms and check if input looks complete
    parseTimerRef.current = setTimeout(() => {
      // Only parse if input doesn't end with '/' (incomplete fraction)
      if (!newValue.endsWith('/')) {
        const parsed = parseFraction(newValue);
        console.log('FractionInput - Input:', newValue, 'Parsed:', parsed); // Debug log
        setParsedFraction(parsed);
        
        if (onChange) {
          onChange(parsed);
        }
      } else {
        // Clear parsed fraction for incomplete input
        setParsedFraction(null);
        if (onChange) {
          onChange(null);
        }
      }
    }, 500);
  };

  return (
    <Box sx={sx}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <TextField
          fullWidth={fullWidth}
          size={size}
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          error={error || hasInvalidInput}
          helperText={hasInvalidInput ? "Chỉ được nhập số nguyên (VD: 10) hoặc phân số (VD: 1/3)" : helperText}
          disabled={disabled}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: '40px'
            }
          }}
        />
        
        {/* Display parsed fraction inline */}
        {parsedFraction && inputValue && parsedFraction.decimal !== 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 'fit-content' }}>
            <Chip 
              label={`≈ ${parsedFraction.decimal.toFixed(3)}`} 
              size="small" 
              color="secondary" 
              variant="outlined"
              sx={{ minWidth: 'fit-content' }}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}

FractionInput.propTypes = {
  value: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.object
  ]),
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  error: PropTypes.bool,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  size: PropTypes.string,
  fullWidth: PropTypes.bool,
  sx: PropTypes.object
};
