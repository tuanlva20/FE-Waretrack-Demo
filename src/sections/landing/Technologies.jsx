
// material-ui
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

// third-party
import { motion } from 'framer-motion';

// project-imports
import MainCard from 'components/MainCard';
import FadeInWhenVisible from './Animation';

// assets
import { Award, Box as BoxIcon, Chart21, ShieldTick, TruckFast } from 'iconsax-reactjs';

// ==============================|| LANDING - TECHNOLOGIES PAGE ||============================== //

export default function TechnologiesPage() {
  const theme = useTheme();

  const reasons = [
    { icon: Award, title: 'Kinh nghiệm 10+ năm', text: 'Kinh nghiệm hơn 10 năm trong ngành phân phối hàng tiêu dùng tại Gia Lai.' },
    { icon: ShieldTick, title: 'Đối tác uy tín', text: 'Hợp tác cùng các nhà sản xuất uy tín, đảm bảo chất lượng và nguồn gốc rõ ràng.' },
    { icon: BoxIcon, title: 'Kho hàng đa dạng', text: 'Kho hàng 300 – 400 SKU: bánh quy, kẹo chocolate, sữa và các sản phẩm tiêu dùng khác.' },
    { icon: Chart21, title: 'Lợi nhuận hấp dẫn', text: 'Lợi nhuận 20–30% cho cửa hàng và đối tác tùy nhóm sản phẩm.' },
    { icon: TruckFast, title: 'Giao hàng nhanh', text: 'Dịch vụ giao hàng tận nơi, đáp ứng nhanh nhu cầu của khách hàng và cửa hàng bán lẻ.' }
  ];

  return (
    <Container>
      <Grid container spacing={3} sx={{ alignItems: 'center', justifyContent: 'center', mt: { md: 15, xs: 2.5 }, mb: { md: 10, xs: 2.5 } }}>
        <Grid size={12}>
          <Grid container spacing={2} sx={{ textAlign: 'center', marginBottom: 3, paddingTop: 3 }}>
            <Grid size={12}>
              <motion.div
                initial={{ opacity: 0, translateY: 550 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'spring', stiffness: 150, damping: 30, delay: 0.2 }}
              >
                <Typography variant="h2">Vì sao chọn Nhà Phân Phối Dung Hà Gia Lai?</Typography>
              </motion.div>
            </Grid>
            <Grid size={12}>
              <motion.div
                initial={{ opacity: 0, translateY: 550 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'spring', stiffness: 150, damping: 30, delay: 0.4 }}
              >
                <Typography variant="body1">Những lợi thế giúp đối tác yên tâm hợp tác và phát triển bền vững.</Typography>
              </motion.div>
            </Grid>
          </Grid>
        </Grid>
        <Grid size={12}>
          <Grid container spacing={3} sx={{ alignItems: 'stretch', justifyContent: 'center' }}>
            {reasons.map((item, idx) => (
              <Grid key={idx} size={{ xs: 12, md: 6, lg: 4 }}>
                <FadeInWhenVisible>
                  <MainCard
                    sx={{
                      height: '100%',
                      p: 3,
                      transition: 'all 0.25s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: (t) => t.shadows[8],
                        borderColor: 'secondary.light',
                        background: (t) => (t.palette.mode === 'light' ? t.palette.secondary.lighter : 'rgba(255,255,255,0.04)'),
                        '& .reason-icon': {
                          boxShadow: (t) => `0 0 0 3px ${alpha(t.palette.primary.main, 0.35)}`,
                          color: 'primary.main',
                          borderColor: (t) => alpha(t.palette.primary.main, 0.5),
                          background: (t) => alpha(t.palette.primary.main, 0.08)
                        }
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <Box
                        className="reason-icon"
                        sx={(t) => ({
                          width: 56,
                          height: 56,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid transparent',
                          boxSizing: 'border-box',
                          flex: '0 0 56px',
                          transition: 'all 0.25s ease',
                          background: t.palette.mode === 'light' ? t.palette.secondary.lighter : t.palette.grey[800],
                          color: 'secondary.dark'
                        })}
                      >
                        {item.icon && <item.icon size={26} variant="Bold" />}
                      </Box>
                      <Box>
                        <Typography variant="h4" sx={{ mb: 0.5 }}>
                          {item.title}
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'text.secondary' }}>{item.text}</Typography>
                      </Box>
                    </Box>
                  </MainCard>
                </FadeInWhenVisible>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Container>
  );
}
