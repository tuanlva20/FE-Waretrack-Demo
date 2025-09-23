import { useCallback, useMemo, useRef, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardMedia from '@mui/material/CardMedia';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

// project-imports
import { ThemeDirection, ThemeMode } from 'config';
import FadeInWhenVisible from './Animation';

// third-party
import Slider from 'react-slick';

// assets
import featureEcommerceDark from 'assets/images/landing/ecommerceDark.png';
import featureEcommerceLight from 'assets/images/landing/ecommerceLight.png';
import featureInvoiceDark from 'assets/images/landing/invoiceDark.png';
import featureInvoiceLight from 'assets/images/landing/invoiceLight.png';
import featureUserDark from 'assets/images/landing/userDark.png';
import featureUserLight from 'assets/images/landing/userLight.png';

// ==============================|| LANDING - AppsPage ||============================== //

export default function AppsPage() {
  const theme = useTheme();
  const [slideIndex, setSlideIndex] = useState(0);

  const Technologies = useMemo(() => [
    {
      image: theme.palette.mode === ThemeMode.DARK ? featureEcommerceDark : featureEcommerceLight,
      title: 'Bán sỉ & lẻ linh hoạt',
      href: 'ban-si-le',
      description:
        'Phục vụ từ cửa hàng tạp hóa, đại lý nhỏ cho đến siêu thị mini. Đơn hàng lớn – nhỏ đều được hỗ trợ tận tình.'
    },
    {
      image: theme.palette.mode === ThemeMode.DARK ? featureUserDark : featureUserLight,
      title: 'Quản lý & đặt hàng dễ dàng',
      href: 'dat-hang-de-dang',
      description:
        'Nhắn tin Zalo hoặc gọi điện, tư vấn báo giá, xác nhận tồn kho và chốt đơn nhanh chóng. Tiện như đặt hàng online.'
    },
    {
      image: theme.palette.mode === ThemeMode.DARK ? featureInvoiceDark : featureInvoiceLight,
      title: 'Dịch vụ hậu mãi chuyên nghiệp',
      href: 'hau-mai',
      description:
        'Giao hàng tận nơi – đúng hẹn. Đổi trả hàng gần hết hạn theo chính sách. Hỗ trợ sắp xếp & trưng bày tại cửa hàng.'
    }
  ], [theme.palette.mode]);

  const handleChange = useCallback((value) => {
    goToSlide(value);
    setSlideIndex(value);
  }, []);
  const sliderRef = useRef(null);

  const goToSlide = (index) => {
    if (sliderRef.current) {
      sliderRef.current.slickGoTo(index);
    }
  };

  const settings = useMemo(() => ({
    autoplay: true,
    fade: true,
    dots: false,
    arrows: false,
    infinite: true,
    speed: 5000,
    slidesToShow: 1,
    slidesToScroll: 1,
    beforeChange: function (currentSlide, next) {
      setSlideIndex(next);
    }
  }), []);

  return (
    <Box sx={{ bgcolor: theme.palette.primary.main, overflow: 'hidden', pt: { md: 10, xs: 5 } }}>
      <Container>
        <Grid container spacing={3} sx={{ alignItems: 'center', justifyContent: 'center' }}>
          <Grid size={12}>
            <Grid container spacing={2} sx={{ justifyContent: 'center', textAlign: 'center', marginBottom: 3 }}>
              <Grid size={12}>
                <Typography variant="h2" color="white">
                  Giải pháp dành cho khách hàng & đối tác
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 7 }}>
                <Typography color="white">
                  Dịch vụ trọn gói giúp tiết kiệm thời gian, giảm rủi ro và gia tăng lợi nhuận.
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Container>
      <Container>
        <Grid container spacing={3} sx={{ alignItems: 'center', justifyContent: 'center', pt: { md: 10, xs: 2.5 } }}>
          <Grid size={12}>
            <Grid container spacing={3} sx={{ alignItems: 'start' }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box sx={{ pb: { xs: 0, md: 10 } }}>
                  <Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
                    {Technologies.map((tech, index) => (
                      <Grid key={index} size={12}>
                        <FadeInWhenVisible>
                          <Button
                            onClick={() => {
                              handleChange(index);
                            }}
                            role="link"
                            href={`#${tech.href}`}
                            sx={{
                              p: 3,
                              borderRadius: 1.5,
                              ...(slideIndex === index && {
                                background: alpha(theme.palette.secondary.lighter, 0.13),
                                '&:hover': { background: alpha(theme.palette.secondary.lighter, 0.13) }
                              })
                            }}
                            variant="light"
                          >
                            <Grid container spacing={2} sx={{ textAlign: 'start' }}>
                              <Grid size={12}>
                                <Typography variant="h4" color="white">
                                  {tech.title}
                                </Typography>
                              </Grid>
                              <Grid size={12}>
                                <Typography color="white">{tech.description}</Typography>
                              </Grid>
                            </Grid>
                          </Button>
                        </FadeInWhenVisible>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    transform: 'scale(1.56)',
                    transformOrigin: 'top left',
                    mt: 3,
                    width: '100%',
                    pointerEvents: 'none',
                    ...(theme.direction === ThemeDirection.RTL && {
                      '& .slick-slider > .slick-list > .slick-track > .slick-slide': { float: 'right !important' }
                    })
                  }}
                >
                  <Slider ref={sliderRef} {...settings}>
                    {Technologies.map((tech, index) => (
                      <Box key={index}>
                        {slideIndex === index && <CardMedia component="img" image={tech.image} sx={{ width: '100%', minHeight: '100%' }} />}
                      </Box>
                    ))}
                  </Slider>
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
