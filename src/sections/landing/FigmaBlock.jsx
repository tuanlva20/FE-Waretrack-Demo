import Box from '@mui/material/Box';
import CardMedia from '@mui/material/CardMedia';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

// project import
import { ThemeMode } from 'config';

// icons

// assets
import figmaDark from 'assets/images/landing/figma-dark.png';
import figmaLight from 'assets/images/landing/figma-light.png';

// =============================|| LANDING - FIGMA PAGE ||============================= //

export default function FigmaBlock() {
  const theme = useTheme();

  const FigmaImg = theme.palette.mode === ThemeMode.DARK ? figmaDark : figmaLight;

  return (
    <Container>
      <Grid container alignItems="center" justifyContent="center" spacing={2} sx={{ mt: { md: 15, xs: 2.5 }, mb: { md: 10, xs: 2.5 } }}>
        <Grid size={12}>
          <Grid container spacing={1} justifyContent="center" sx={{ mb: 4, textAlign: 'center' }}>
            <Grid size={{ sm: 10, md: 6 }}>
              <Grid container spacing={1} justifyContent="center">
                <Grid size={12}>
                  <Typography variant="h2" sx={{ mb: 2 }}>
                    Hình ảnh tại NPP Hà Tiên
                  </Typography>
                </Grid>
                <Grid size={12}>
                  <Typography variant="body1">Kho hàng, xe giao hàng và giao diện quản lý DMS minh họa.</Typography>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Grid size={{ xs: 12, sm: 9 }}>
          <Box sx={{ position: 'relative', mb: 3 }}>
            <CardMedia component="img" image={FigmaImg} sx={{ width: '100%', m: '0 auto' }} />
          </Box>
        </Grid>
        <Grid size={12}>
          <Grid container spacing={1.5}></Grid>
        </Grid>
      </Grid>
    </Container>
  );
}
