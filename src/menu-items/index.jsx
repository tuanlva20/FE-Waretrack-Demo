// project-imports
import adminPanel from './admin-panel';
import applications from './applications';
import category from './category';
import chartsMap from './charts-map';
import formsTables from './forms-tables';
import pages from './pages';
import partner from './partner';
import samplePage from './sample-page';
import support from './support';
import transaction from './transaction';
import widget from './widget';
import manager from './manager';

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
  // items: [widget, category, transaction, partner, adminPanel, applications, formsTables, chartsMap, samplePage, pages, support]
  items: [category, transaction, manager, partner]
};

export default menuItems;
