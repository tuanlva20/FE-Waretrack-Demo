
// material-ui
import Box from '@mui/material/Box';
import CardMedia from '@mui/material/CardMedia';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// project-imports
import demoImg from 'assets/images/landing/section/nha-san-xuat-dat-chuan.png';
import MainCard from 'components/MainCard';
import { useBuyNowLink } from 'hooks/buyNowLink';
import FadeInWhenVisible from './Animation';

// assets

// ==============================|| LANDING - FREE PAGE ||============================== //

export default function FreePage() {
  const { getQueryParams } = useBuyNowLink();

  return (
    <Container>
      <Grid container spacing={3} sx={{ alignItems: 'center', justifyContent: 'center', mt: { md: 10, xs: 2.5 }, mb: { md: 10, xs: 2.5 } }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <FadeInWhenVisible>
            <Grid container spacing={2} sx={{ justifyContent: 'center', paddingTop: 3, textAlign: 'center' }}>
              <Grid size={12}>
                <Typography variant="h2">Cam Kết Chất Lượng</Typography>
              </Grid>
              <Grid size={12}>
                <Typography>Đảm Bảo Chất Lượng & Nguồn Gốc Sản Phẩm</Typography>
              </Grid>
            </Grid>
          </FadeInWhenVisible>
        </Grid>
        <Grid size={{ xs: 12, md: 12 }}>
          <FadeInWhenVisible>
            <Grid container spacing={3} sx={{ pt: 1 }}>
              {[{
                title: 'Nhà sản xuất đạt chuẩn VSATTP',
                color: 'primary.main'
              }, {
                title: 'Kiểm soát hạn dùng & bảo quản định kỳ',
                color: 'secondary.main'
              }, {
                title: 'Không phân phối hàng kém chất lượng',
                color: 'success.main'
              }].map((item, idx) => (
                <Grid key={idx} size={{ xs: 12, md: 4 }}>
                  <MainCard
                    sx={{
                      height: '100%',
                      p: 3,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2.5,
                      transition: 'all 0.25s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: (t) => t.shadows[6],
                        borderColor: 'secondary.light'
                      }
                    }}
                  >
                    <Box sx={{ width: 72, height: 72, flex: '0 0 72px', borderRadius: '12px', overflow: 'hidden', bgcolor: 'background.default' }}>
                      <CardMedia component="img" image={demoImg} alt={item.title}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </Box>
                    <Box>
                      <Typography variant="h5" sx={{ lineHeight: 1.4 }}>{item.title}</Typography>
                    </Box>
                  </MainCard>
                </Grid>
              ))}
            </Grid>
          </FadeInWhenVisible>
        </Grid>
      </Grid>
    </Container>
  );
}
