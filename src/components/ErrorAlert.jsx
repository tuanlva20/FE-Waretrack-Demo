import PropTypes from 'prop-types';

// material-ui
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';

// ==============================|| ERROR ALERT COMPONENT ||============================== //

export default function ErrorAlert({ error, title = 'Có lỗi xảy ra', show = false, sx = {} }) {
  if (!show || !error) {
    return null;
  }

  // Parse error to get list of error messages
  const getErrorMessages = (error) => {
    // If error is already an array of messages
    if (Array.isArray(error)) {
      return error;
    }

    // If error has multiple messages in different formats
    if (error?.errors && Array.isArray(error.errors)) {
      return error.errors;
    }

    // If error has validation errors as array
    if (error?.validationErrors && Array.isArray(error.validationErrors)) {
      return error.validationErrors;
    }

    // If error has validation errors as object (field: message)
    if (error?.validationErrors && typeof error.validationErrors === 'object' && !Array.isArray(error.validationErrors)) {
      return Object.values(error.validationErrors);
    }

    // If error has details array
    if (error?.details && Array.isArray(error.details)) {
      return error.details;
    }

    // If error has message array
    if (error?.messages && Array.isArray(error.messages)) {
      return error.messages;
    }

    // If error has single message
    if (error?.message) {
      return [error.message];
    }

    // If error has errorMessage
    if (error?.errorMessage) {
      return [error.errorMessage];
    }

    // If error is a string
    if (typeof error === 'string') {
      return [error];
    }

    // Fallback
    return ['Đã xảy ra lỗi không xác định'];
  };

  const errorMessages = getErrorMessages(error);

  return (
    <Collapse in={show}>
      <Box sx={{ mb: 2, ...sx }}>
        <Alert severity="error">
          <AlertTitle>{title}</AlertTitle>
          {errorMessages.length === 1 ? (
            errorMessages[0]
          ) : (
            <Box component="ul" sx={{ m: 0, pl: 2 }}>
              {errorMessages.map((message, index) => (
                <Box component="li" key={index} sx={{ mb: 0.5 }}>
                  {message}
                </Box>
              ))}
            </Box>
          )}
        </Alert>
      </Box>
    </Collapse>
  );
}

ErrorAlert.propTypes = {
  error: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.object,
    PropTypes.array
  ]),
  title: PropTypes.string,
  show: PropTypes.bool,
  sx: PropTypes.object
};
