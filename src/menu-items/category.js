// assets
import { ArchiveBook, Bag2, Box1, Money4, TaskSquare } from 'iconsax-reactjs';

// icons
const icons = {
  category: ArchiveBook,
  goods: Box1,
  list: TaskSquare,
  pricing: Money4,
  inventory: Bag2
};

// ==============================|| MENU ITEMS - CATEGORY ||============================== //

const category = {
  id: 'group-category',
  title: 'category',
  type: 'group',
  children: [
    {
      id: 'hang-hoa',
      title: 'goods',
      type: 'collapse',
      icon: icons.goods,
      children: [
        {
          id: 'hang-hoa-list',
          title: 'list',
          type: 'item',
          url: '/category/goods/list',
          breadcrumbs: false,
          icon: icons.list
        },
        {
          id: 'hang-hoa-pricing',
          title: 'pricing',
          type: 'item',
          url: '/category/goods/pricing',
          breadcrumbs: false,
          icon: icons.pricing
        },
        {
          id: 'hang-hoa-inventory',
          title: 'inventory',
          type: 'item',
          url: '/category/goods/inventory',
          breadcrumbs: false,
          icon: icons.inventory
        }
      ]
    }
  ]
};

export default category;
