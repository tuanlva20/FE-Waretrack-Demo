import { useState } from 'react';
import { useLocation } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';

// project-imports
import { APP_DEFAULT_PATH } from 'config';

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

// ==============================|| APPLICATION - KANBAN ||============================== //

export default function KanbanPage() {
  const { pathname } = useLocation();

  let selectedTab = 0;
  let breadcrumbTitle = '';
  let breadcrumbHeading = '';
  switch (pathname) {
    case '/apps/kanban/backlogs':
      breadcrumbTitle = 'backlogs';
      breadcrumbHeading = 'backlogs';
      selectedTab = 1;
      break;
    case '/apps/kanban/board':
    default:
      breadcrumbTitle = 'board';
      breadcrumbHeading = 'taskboard';
      selectedTab = 0;
  }

  const [value, setValue] = useState(selectedTab);
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const breadcrumbItems = [
    { title: 'home', to: APP_DEFAULT_PATH },
    { title: 'kanban', to: '/apps/kanban/board' },
    { title: breadcrumbTitle }
  ];

  if (selectedTab === 0) {
  }

  return (
    <>
      <Box sx={{ display: 'flex' }}>
        <Grid container spacing={1}>
          <Grid size={12}>
            <Tabs value={value} variant="scrollable" onChange={handleChange}>
            </Tabs>
          </Grid>
          <Grid size={12}>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
