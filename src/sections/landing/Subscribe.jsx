// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

// project-imports
import { useBuyNowLink } from 'hooks/buyNowLink';
import FadeInWhenVisible from './Animation';

// ==============================|| LANDING - SUBSCRIBE ||============================== //

export default function SubscribePage() {
  const { isPhoenix } = useBuyNowLink();

  return (
    <Box sx={{ bgcolor: 'secondary.200', pb: { md: 10, xs: 7 }, pt: 0.25 }}>
      <Container>
        <Grid container spacing={3} alignItems="center" justifyContent="center" sx={{ mt: { md: 10, xs: 2.5 } }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <FadeInWhenVisible>
              <Grid container spacing={2} justifyContent="center">
                <Grid size={12}>
                  <Typography variant="h2">Liên hệ</Typography>
                </Grid>
                <Grid size={12}>
                  <Typography>Chúng tôi luôn sẵn sàng hỗ trợ và tư vấn hợp tác phân phối.</Typography>
                </Grid>
                <Grid size={12}>
                  <Typography>
                    📍 Địa chỉ: 123 Đường ABC, TP. Pleiku, Gia Lai
                    <br />📞 Hotline: 090x.xxx.xxx
                    <br />📧 Email: lienhe@hatiengialai.vn
                    <br />🌐 Website: www.hatiengialai.vn
                  </Typography>
                </Grid>
              </Grid>
            </FadeInWhenVisible>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <FadeInWhenVisible>
              <Grid container spacing={2} justifyContent={{ md: 'end', xs: 'center' }} alignItems="center">
                <Grid>
                  <Button variant="contained" color="primary" size="large" component={Link} href="/contact-us">
                    Liên hệ ngay
                  </Button>
                </Grid>
              </Grid>
            </FadeInWhenVisible>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
