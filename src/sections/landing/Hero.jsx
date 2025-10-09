import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardMedia from '@mui/material/CardMedia';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// project-imports
import { useBuyNowLink } from 'hooks/buyNowLink';

// third-party
import { motion } from 'framer-motion';

// assets
import client3Light from 'assets/images/landing/client-crystalLight.svg';
import client1Light from 'assets/images/landing/client-eagamesLight.svg';
import client4Light from 'assets/images/landing/client-haswent-2Light.svg';
import client5Light from 'assets/images/landing/client-haxter-3Light.svg';
import client6Light from 'assets/images/landing/client-montecito-4Light.svg';
import client2Light from 'assets/images/landing/client-vodafoneLight.svg';
import AnimateButton from 'components/@extended/AnimateButton';

// ==============================|| LANDING - HERO PAGE ||============================== //

export default function HeroPage() {
  const { getQueryParams } = useBuyNowLink();

  const brandLogos = [client1Light, client2Light, client3Light, client4Light, client5Light, client6Light];

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', pb: 12.5, pt: 10, display: 'flex', alignItems: 'center' }}>
      <Container>
        <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'center', pt: { md: 0, xs: 10 }, pb: { md: 0, xs: 22 } }}>
          <Grid size={{ xs: 12, md: 9 }}>
            <Grid container spacing={3} sx={{ textAlign: 'center' }}>
              <Grid size={12}>
                <motion.div
                  initial={{ opacity: 0, translateY: 550 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 150,
                    damping: 30
                  }}
                >
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '1.825rem', sm: '2rem', md: '3.4375rem' },
                      fontWeight: 700,
                      lineHeight: 1.2
                    }}
                  >
                    Nhà Phân Phối{' '}
                    <Typography
                      variant="h1"
                      component="span"
                      sx={{
                        fontSize: 'inherit',
                        background: 'linear-gradient(90deg, rgb(37, 161, 244), rgb(249, 31, 169), rgb(37, 161, 244)) 0 0 / 400% 100%',
                        color: 'transparent',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        animation: 'move-bg 24s infinite linear',
                        '@keyframes move-bg': { '100%': { backgroundPosition: '400% 0' } }
                      }}
                    >
                      Hà Tiên Gia Lai
                    </Typography>
                  </Typography>
                </motion.div>
              </Grid>
              <Grid container size={12} sx={{ justifyContent: 'center' }}>
                <Grid size={12}>
                  <motion.div
                    initial={{ opacity: 0, translateY: 550 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 150,
                      damping: 30,
                      delay: 0.2
                    }}
                  >
                    <Typography
                      variant="h2"
                      sx={{
                        fontSize: { xs: '1rem', md: '2rem' },
                        fontWeight: 500,
                        lineHeight: { xs: 1.5, md: 1.6 },
                        textTransform: ''
                      }}
                    >
                      Sản Phẩm Đa Dạng – Giá Tốt Hàng Đầu – Giao Hàng Tận Cửa.
                    </Typography>
                  </motion.div>
                </Grid>
              </Grid>
              <Grid container size={12} sx={{ justifyContent: 'center' }}>
                <Grid size={8}>
                  <motion.div
                    initial={{ opacity: 0, translateY: 550 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 150,
                      damping: 30,
                      delay: 0.25
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontSize: { xs: '0.95rem', md: '1rem' },
                        fontWeight: 400,
                        lineHeight: { xs: 1.6, md: 1.6 }
                      }}
                    >
                      Hơn 10 năm kinh nghiệm trong lĩnh vực phân phối bánh kẹo, sữa, pin và nhiều mặt hàng tiêu dùng khác. Chúng tôi cam kết: 
                    </Typography>
                  </motion.div>
                </Grid>
              </Grid>
              <Grid size={12}>
                <motion.div
                  initial={{ opacity: 0, translateY: 550 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 150,
                    damping: 30,
                    delay: 0.4
                  }}
                >
                  <Grid container spacing={2} sx={{ justifyContent: 'center' }}>
                    <Grid>
                      <AnimateButton>
                        <Button component={RouterLink} to={`/pages/apps/e-commerce/products-list${getQueryParams}`} size="large" color="secondary" variant="outlined">
                          Xem danh mục sản phẩm
                        </Button>
                      </AnimateButton>
                    </Grid>
                    <Grid>
                      <AnimateButton>
                        <Button component={RouterLink} to={`/contact-us${getQueryParams}`} size="large" color="primary" variant="contained">
                          Liên hệ ngay
                        </Button>
                      </AnimateButton>
                    </Grid>
                  </Grid>
                </motion.div>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Box
          sx={{
            display: 'flex',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'background.paper',
            borderTop: '1px solid',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Grid
            container
            spacing={0}
            wrap="nowrap"
            sx={(theme) => ({
              justifyContent: { xs: 'start', lg: 'center' },
              overflowX: 'auto',
              '& > .MuiGrid-root': {
                borderRight: `1px solid ${theme.palette.divider}`,
                '&:first-of-type': { borderLeft: `1px solid ${theme.palette.divider}` },
                '& img': { padding: 1.3 }
              }
            })}
          >
            {brandLogos.map((logo, index) => (
              <Grid key={index} sx={{ minWidth: { xs: 60, md: 90 } }}>
                <motion.div
                  initial={{ opacity: 0, translateY: 550 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: 'spring', stiffness: 150, damping: 30, delay: 0.6 }}
                >
                  <CardMedia component="img" image={logo} sx={{ width: 'auto', height: { xs: 60, md: 'auto' } }} />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
}
