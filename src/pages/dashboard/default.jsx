// material-ui
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

// project-imports
import EcommerceDataCard from 'components/cards/statistics/EcommerceDataCard';
import MainCard from 'components/MainCard';
import { GRID_COMMON_SPACING } from 'config';

import EcommerceDataChart from 'sections/widget/chart/EcommerceDataChart';
import ProjectAnalytics from 'sections/widget/chart/ProjectAnalytics';

// assets
import { ArrowDown, ArrowUp, Receipt2, ShoppingCart } from 'iconsax-reactjs';

// ==============================|| DASHBOARD - DEFAULT ||============================== //

export default function DashboardDefault() {
  const theme = useTheme();

  return (
    <Grid container spacing={GRID_COMMON_SPACING}>
      {/* row 1: summary */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <EcommerceDataCard
          title="Tổng đơn đặt hàng"
          count="0"
          iconPrimary={<ShoppingCart />}
          percentage={
            <Typography color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <ArrowUp size={16} style={{ transform: 'rotate(45deg)' }} /> 0%
            </Typography>
          }
        >
          <EcommerceDataChart color={theme.palette.primary.main} />
        </EcommerceDataCard>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <EcommerceDataCard
          title="Tổng hóa đơn"
          count="0"
          color="warning"
          iconPrimary={<Receipt2 />}
          percentage={
            <Typography sx={{ color: 'warning.dark', display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <ArrowDown size={16} style={{ transform: 'rotate(-45deg)' }} /> 0%
            </Typography>
          }
        >
          <EcommerceDataChart color={theme.palette.warning.dark} />
        </EcommerceDataCard>
      </Grid>
      {/* row 2: chart + activities */}
      <Grid size={{ xs: 12, md: 8, lg: 9 }}>
        <Stack sx={{ gap: GRID_COMMON_SPACING }}>
          {/* Doanh thu thuần hàng tháng */}
          <ProjectAnalytics />
        </Stack>
      </Grid>
      <Grid size={{ xs: 12, md: 4, lg: 3 }}>
        <MainCard title="Hoạt động đặt hàng" content={false}>
          <List disablePadding>
            <ListItem sx={{ px: 3, py: 1.5 }}>
              <ListItemText primary="Hãng - MERRIES (0906.405.579)" secondary="vừa nhận đặt hàng với giá trị 12,372,000 • 6 giờ trước" />
            </ListItem>
            <Divider />
            <ListItem sx={{ px: 3, py: 1.5 }}>
              <ListItemText primary="Hãng - MERRIES (0906.405.579)" secondary="vừa nhận đặt hàng với giá trị 5,322,000 • 8 giờ trước" />
            </ListItem>
            <Divider />
            <ListItem sx={{ px: 3, py: 1.5 }}>
              <ListItemText primary="TRANG - DONUT (0981.873.182)" secondary="vừa nhận đặt hàng với giá trị 2,242,000 • 9 giờ trước" />
            </ListItem>
            <Divider />
            <ListItem sx={{ px: 3, py: 1.5 }}>
              <ListItemText primary="TUYẾT - ONE ONE (0905.883.558)" secondary="vừa nhận đặt hàng với giá trị 1,590,000 • 9 giờ trước" />
            </ListItem>
          </List>
        </MainCard>
      </Grid>
    </Grid>
  );
}
