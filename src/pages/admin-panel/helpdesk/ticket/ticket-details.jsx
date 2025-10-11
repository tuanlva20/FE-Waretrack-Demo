// material-ui
import Grid from '@mui/material/Grid';

// project-imports
import { APP_DEFAULT_PATH, GRID_COMMON_SPACING } from 'config';

import TicketDetailsCard from 'sections/admin-panel/helpdesk/ticket/details/TicketDetailsCard';
import TicketDetailsSideCard from 'sections/admin-panel/helpdesk/ticket/details/TicketDetailsSideCard';

// ==============================|| HELPDESK - TICKET DETAILS ||============================== //

export default function TicketDetails() {
    { title: 'home', to: APP_DEFAULT_PATH },
    { title: 'helpdesk', to: '/admin-panel/helpdesk/ticket-details' },
    { title: 'ticket details' }

  return (
    <>
      <Grid container spacing={GRID_COMMON_SPACING}>
        <Grid size={{ xs: 12, md: 8 }}>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
        </Grid>
      </Grid>
  );
}
