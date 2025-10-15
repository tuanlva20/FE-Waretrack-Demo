// ==============================|| TABS OVERRIDE ||============================== //

const Tabs = (theme) => ({
  MuiTabs: {
    styleOverrides: {
      root: {
        '& .MuiTab-root': {
          minHeight: 48,
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.95rem',
          '&.Mui-selected': {
            color: theme.palette.primary.main,
            fontWeight: 600
          }
        }
      }
    }
  },
  MuiTab: {
    styleOverrides: {
      root: {
        minHeight: 48,
        textTransform: 'none',
        fontWeight: 500,
        fontSize: '0.95rem',
        '&.Mui-selected': {
          color: theme.palette.primary.main,
          fontWeight: 600
        }
      }
    }
  }
});

export default Tabs;
