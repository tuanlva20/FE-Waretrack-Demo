// material-ui
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';

// project-imports
import TicketNotificationsCard from 'components/cards/helpdesk/TicketNotificationsCard';
import { APP_DEFAULT_PATH, GRID_COMMON_SPACING } from 'config';
import { ticketNotificationsData } from 'data/helpdesk';
import TicketListCard from 'sections/admin-panel/helpdesk/ticket/list/TicketListCard';

// ==============================|| HELPDESK - TICKET LIST ||============================== //

export default function TicketList() {
    { title: 'home', to: APP_DEFAULT_PATH },

  return (
    <>
      <Grid container spacing={GRID_COMMON_SPACING}>
        {/* row 1 */}
        <Grid size={{ xs: 12, lg: 8 }}>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack sx={{ gap: GRID_COMMON_SPACING }}>
            {ticketNotificationsData.map((data, index) => (
            ))}
          </Stack>
        </Grid>
      </Grid>
  );
}
