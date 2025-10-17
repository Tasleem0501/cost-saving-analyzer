

export interface Asset {
  id: string;
  name: string;
  type: string;
  location: string;
  installDate: string;
  lastMaintenance?: string;
}

export interface WorkOrder {
  id: string;
  assetId: string;
  type: 'preventive' | 'reactive';
  cost: number;
  date: string;
  description: string;
  location: string;
}

export interface MaintenanceCosts {
  preventive: number;
  reactive: number;
  total: number;
}

export interface LocationCosts {
  [location: string]: MaintenanceCosts;
}

export interface AssetTypeCosts {
  [assetType: string]: MaintenanceCosts;
}

export interface ROICalculation {
  currentReactiveCost: number;
  potentialPreventiveCost: number;
  savings: number;
  savingsPercentage: number;
  roi: number;
}

export interface DashboardData {
  totalCosts: MaintenanceCosts;
  costsByLocation: LocationCosts;
  costsByAssetType: AssetTypeCosts;
  roi: ROICalculation;
  workOrders: WorkOrder[];
  assets: Asset[];
}

export interface FilterOptions {
  location?: string;
  assetType?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}