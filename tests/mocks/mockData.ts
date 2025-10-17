import type { Asset, WorkOrder, DashboardData } from '@/types';

export const mockAssets: Asset[] = [
  {
    id: 'asset-1',
    name: 'HVAC Unit A',
    type: 'HVAC',
    location: 'School A',
    installDate: '2020-01-15',
    lastMaintenance: '2024-09-01'
  },
  {
    id: 'asset-2',
    name: 'Boiler System',
    type: 'Heating',
    location: 'School B',
    installDate: '2019-06-20',
    lastMaintenance: '2024-08-15'
  },
  {
    id: 'asset-3',
    name: 'Main Electrical Panel',
    type: 'Electrical',
    location: 'School A',
    installDate: '2018-03-10'
  },
  {
    id: 'asset-4',
    name: 'Plumbing System',
    type: 'Plumbing',
    location: 'School C',
    installDate: '2021-11-05',
    lastMaintenance: '2024-07-20'
  }
];

export const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo-1',
    assetId: 'asset-1',
    type: 'preventive',
    cost: 450,
    date: '2024-01-15',
    description: 'Quarterly HVAC inspection and filter replacement',
    location: 'School A'
  },
  {
    id: 'wo-2',
    assetId: 'asset-2',
    type: 'reactive',
    cost: 1800,
    date: '2024-02-05',
    description: 'Emergency boiler repair - pressure valve failure',
    location: 'School B'
  },
  {
    id: 'wo-3',
    assetId: 'asset-3',
    type: 'preventive',
    cost: 350,
    date: '2024-03-12',
    description: 'Annual electrical system inspection',
    location: 'School A'
  },
  {
    id: 'wo-4',
    assetId: 'asset-4',
    type: 'reactive',
    cost: 2200,
    date: '2024-04-20',
    description: 'Major pipe leak repair in basement',
    location: 'School C'
  },
  {
    id: 'wo-5',
    assetId: 'asset-1',
    type: 'preventive',
    cost: 500,
    date: '2024-05-10',
    description: 'HVAC system cleaning and tune-up',
    location: 'School A'
  },
  {
    id: 'wo-6',
    assetId: 'asset-2',
    type: 'preventive',
    cost: 600,
    date: '2024-06-15',
    description: 'Boiler maintenance and efficiency check',
    location: 'School B'
  },
  {
    id: 'wo-7',
    assetId: 'asset-3',
    type: 'reactive',
    cost: 1500,
    date: '2024-07-08',
    description: 'Circuit breaker replacement after failure',
    location: 'School A'
  },
  {
    id: 'wo-8',
    assetId: 'asset-4',
    type: 'preventive',
    cost: 400,
    date: '2024-08-25',
    description: 'Plumbing system inspection',
    location: 'School C'
  }
];

export const mockDashboardData: DashboardData = {
  totalCosts: {
    preventive: 2300,
    reactive: 5500,
    total: 7800
  },
  costsByLocation: {
    'School A': {
      preventive: 1300,
      reactive: 1500,
      total: 2800
    },
    'School B': {
      preventive: 600,
      reactive: 1800,
      total: 2400
    },
    'School C': {
      preventive: 400,
      reactive: 2200,
      total: 2600
    }
  },
  costsByAssetType: {
    'HVAC': {
      preventive: 950,
      reactive: 0,
      total: 950
    },
    'Heating': {
      preventive: 600,
      reactive: 1800,
      total: 2400
    },
    'Electrical': {
      preventive: 350,
      reactive: 1500,
      total: 1850
    },
    'Plumbing': {
      preventive: 400,
      reactive: 2200,
      total: 2600
    }
  },
  workOrders: mockWorkOrders,
  assets: mockAssets
};