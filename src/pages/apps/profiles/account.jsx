import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

// project-imports
import MainCard from 'components/MainCard';
import { APP_DEFAULT_PATH, GRID_COMMON_SPACING } from 'config';

// assets
import { DocumentText, Lock, Profile, Profile2User, Setting3, TableDocument } from 'iconsax-reactjs';

// ==============================|| PROFILE - ACCOUNT ||============================== //

export default function AccountProfile() {
  const { pathname } = useLocation();

  let selectedTab = 0;
  let breadcrumbTitle = '';
  let breadcrumbHeading = '';
  switch (pathname) {
    case '/apps/profiles/account/personal':
      breadcrumbTitle = 'personal';
      breadcrumbHeading = 'personal';
      selectedTab = 1;
      break;
    case '/apps/profiles/account/my-account':
      breadcrumbTitle = 'my account';
      breadcrumbHeading = 'my account';
      selectedTab = 2;
      break;
    case '/apps/profiles/account/password':
      breadcrumbTitle = 'change password';
      breadcrumbHeading = 'change password';
      selectedTab = 3;
      break;
    case '/apps/profiles/account/role':
      breadcrumbTitle = 'role';
      breadcrumbHeading = 'accountant';
      selectedTab = 4;
      break;
    case '/apps/profiles/account/settings':
      breadcrumbTitle = 'settings';
      breadcrumbHeading = 'account settings';
      selectedTab = 5;
      break;
    case '/apps/profiles/account/basic':
    default:
      breadcrumbTitle = 'basic';
      breadcrumbHeading = 'basic account';
      selectedTab = 0;
  }

  const [value, setValue] = useState(selectedTab);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  // Breadcrumb items
  const breadcrumbItems = [
    { title: 'home', to: APP_DEFAULT_PATH },
    { title: 'account-profile', to: '/apps/profiles/account/basic' },
    { title: breadcrumbTitle }
  ];

  useEffect(() => {
    setValue(selectedTab);
  }, [pathname, selectedTab]);

  return (
    <>
      <MainCard border={false}>
        <Stack sx={{ gap: GRID_COMMON_SPACING }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '100%' }}>
            <Tabs value={value} onChange={handleChange} variant="scrollable" scrollButtons="auto" aria-label="account profile tab">
              <Tab
                label="Basic"
                component={Link}
                to="/apps/profiles/account/basic"
                icon={<Profile size={20} />}
                iconPosition="start"
              />
              <Tab
                label="Personal"
                component={Link}
                to="/apps/profiles/account/personal"
                icon={<Profile2User size={20} />}
                iconPosition="start"
              />
              <Tab
                label="My Account"
                component={Link}
                to="/apps/profiles/account/my-account"
                icon={<DocumentText size={20} />}
                iconPosition="start"
              />
              <Tab
                label="Change Password"
                component={Link}
                to="/apps/profiles/account/password"
                icon={<Lock size={20} />}
                iconPosition="start"
              />
              <Tab
                label="Role"
                component={Link}
                to="/apps/profiles/account/role"
                icon={<TableDocument size={20} />}
                iconPosition="start"
              />
              <Tab
                label="Settings"
                component={Link}
                to="/apps/profiles/account/settings"
                icon={<Setting3 size={20} />}
                iconPosition="start"
              />
            </Tabs>
          </Box>
          
          {/* Tab Content */}
          <Box sx={{ mt: 2 }}>
            <Outlet />
          </Box>
        </Stack>
      </MainCard>
    </>
  );
}
