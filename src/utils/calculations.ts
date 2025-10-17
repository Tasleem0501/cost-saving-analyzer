
import type {
  WorkOrder,
  MaintenanceCosts,
  LocationCosts,
  AssetTypeCosts,
  ROICalculation,
  FilterOptions
} from '@/types';

/**
 * Calculate total maintenance costs by type
 */
export function calculateTotalCosts(workOrders: WorkOrder[]): MaintenanceCosts {
  return workOrders.reduce(
    (acc, order) => {
      if (order.type === 'preventive') {
        acc.preventive += order.cost;
      } else {
        acc.reactive += order.cost;
      }
      acc.total += order.cost;
      return acc;
    },
    { preventive: 0, reactive: 0, total: 0 }
  );
}

/**
 * Calculate costs grouped by location
 */
export function calculateCostsByLocation(workOrders: WorkOrder[]): LocationCosts {
  const costsByLocation: LocationCosts = {};

  workOrders.forEach(order => {
    if (!costsByLocation[order.location]) {
      costsByLocation[order.location] = {
        preventive: 0,
        reactive: 0,
        total: 0
      };
    }

    if (order.type === 'preventive') {
      costsByLocation[order.location].preventive += order.cost;
    } else {
      costsByLocation[order.location].reactive += order.cost;
    }
    costsByLocation[order.location].total += order.cost;
  });

  return costsByLocation;
}

/**
 * Calculate ROI for preventive maintenance
 */
export function calculateROI(costs: MaintenanceCosts): ROICalculation {
  const reductionRate = 0.65; // 65% reduction assumption
  const potentialPreventiveCost = costs.preventive * 1.2;
  const expectedReactiveCost = costs.reactive * (1 - reductionRate);
  const savings = costs.reactive - expectedReactiveCost - 
                  (potentialPreventiveCost - costs.preventive);
  const savingsPercentage = costs.total > 0 ? (savings / costs.total) * 100 : 0;
  const roi = potentialPreventiveCost > 0 ? (savings / potentialPreventiveCost) * 100 : 0;

  return {
    currentReactiveCost: costs.reactive,
    potentialPreventiveCost,
    savings: Math.max(0, savings),
    savingsPercentage: Math.max(0, savingsPercentage),
    roi: Math.max(0, roi)
  };
}

/**
 * Filter work orders based on criteria
 */
export function filterWorkOrders(
  workOrders: WorkOrder[],
  filters: FilterOptions
): WorkOrder[] {
  let filtered = [...workOrders];

  if (filters.location) {
    filtered = filtered.filter(order => order.location === filters.location);
  }

  if (filters.dateRange) {
    const { start, end } = filters.dateRange;
    filtered = filtered.filter(order => {
      const orderDate = new Date(order.date);
      return orderDate >= new Date(start) && orderDate <= new Date(end);
    });
  }

  return filtered;
}

/**
 * Format currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}
/**
 * Calculate average cost per work order type
 */
export function calculateAverageCosts(workOrders: WorkOrder[]): {
  preventive: number;
  reactive: number;
} {
  const grouped = workOrders.reduce(
    (acc, order) => {
      if (order.type === 'preventive') {
        acc.preventive.total += order.cost;
        acc.preventive.count += 1;
      } else {
        acc.reactive.total += order.cost;
        acc.reactive.count += 1;
      }
      return acc;
    },
    {
      preventive: { total: 0, count: 0 },
      reactive: { total: 0, count: 0 }
    }
  );

  return {
    preventive: grouped.preventive.count > 0 ? grouped.preventive.total / grouped.preventive.count : 0,
    reactive: grouped.reactive.count > 0 ? grouped.reactive.total / grouped.reactive.count : 0
  };
}
/**
 * Calculate costs grouped by asset type
 */
export function calculateCostsByAssetType(
  workOrders: WorkOrder[],
  assets: Map<string, string>
): AssetTypeCosts {
  const costsByAssetType: AssetTypeCosts = {};

  workOrders.forEach(order => {
    const assetType = assets.get(order.assetId) || 'Unknown';

    if (!costsByAssetType[assetType]) {
      costsByAssetType[assetType] = {
        preventive: 0,
        reactive: 0,
        total: 0
      };
    }

    if (order.type === 'preventive') {
      costsByAssetType[assetType].preventive += order.cost;
    } else {
      costsByAssetType[assetType].reactive += order.cost;
    }
    costsByAssetType[assetType].total += order.cost;
  });

  return costsByAssetType;
}