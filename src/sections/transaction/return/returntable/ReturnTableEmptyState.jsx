import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// assets
import { Add, Document } from 'iconsax-reactjs';

// ==============================|| RETURN TABLE EMPTY STATE ||============================== //

export default function ReturnTableEmptyState({ onCreateReturn }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 400px)',
        py: 6,
        px: 3
      }}
    >
      {/* Icon Container */}
      <Box
        sx={{
          width: 160,
          height: 160,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${theme.palette.primary.lighter} 0%, ${theme.palette.primary.light}20 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 4,
          position: 'relative',
          boxShadow: `0 8px 24px ${theme.palette.primary.main}15`,
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: -4,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${theme.palette.primary.main}10 0%, transparent 100%)`,
            zIndex: -1
          }
        }}
      >
        <Document
          size={80}
          color={theme.palette.primary.main}
          variant="Bold"
        />
      </Box>

      {/* Content */}
      <Stack spacing={2} sx={{ textAlign: 'center', mb: 4, maxWidth: 400 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: theme.palette.text.primary,
            letterSpacing: '-0.5px'
          }}
        >
          Chưa có phiếu trả hàng nào
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: theme.palette.text.secondary,
            lineHeight: 1.6
          }}
        >
          Hãy tạo phiếu trả hàng đầu tiên của bạn. Hệ thống sẽ giúp bạn quản lý toàn bộ quá trình trả hàng một cách dễ dàng.
        </Typography>
      </Stack>

      {/* Action Button */}
      <Button
        variant="contained"
        size="large"
        onClick={onCreateReturn}
        startIcon={<Add />}
        sx={{
          px: 4,
          py: 1.5,
          borderRadius: 1,
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
          boxShadow: `0 4px 12px ${theme.palette.primary.main}30`,
          '&:hover': {
            boxShadow: `0 8px 20px ${theme.palette.primary.main}40`,
            transform: 'translateY(-2px)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }
        }}
      >
        Tạo phiếu trả hàng ngay
      </Button>

      {/* Decorative Elements */}
      <Box
        sx={{
          position: 'absolute',
          top: '20%',
          left: '5%',
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: `${theme.palette.primary.main}10`,
          display: { xs: 'none', md: 'block' }
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '15%',
          right: '10%',
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: `${theme.palette.primary.main}08`,
          display: { xs: 'none', md: 'block' }
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          right: '5%',
          width: 25,
          height: 25,
          borderRadius: '50%',
          background: `${theme.palette.primary.main}12`,
          display: { xs: 'none', lg: 'block' }
        }}
      />
    </Box>
  );
}

ReturnTableEmptyState.propTypes = {
  onCreateReturn: PropTypes.func.isRequired
};
