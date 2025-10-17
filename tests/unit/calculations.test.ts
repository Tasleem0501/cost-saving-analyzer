import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateTotalCosts,
  calculateCostsByLocation,
  calculateCostsByAssetType,
  calculateROI,
  filterWorkOrders,
  formatCurrency,
  formatPercentage,
  calculateAverageCosts
} from '@/utils/calculations';
import type { WorkOrder } from '@/types';

describe('calculations utilities', () => {
  let mockWorkOrders: WorkOrder[];
  let mockAssets: Map<string, string>;

  beforeEach(() => {
    mockWorkOrders = [
      {
        id: '1',
        assetId: 'asset1',
        type: 'preventive',
        cost: 500,
        date: '2024-01-15',
        description: 'Regular maintenance',
        location: 'School A'
      },
      {
        id: '2',
        assetId: 'asset2',
        type: 'reactive',
        cost: 1500,
        date: '2024-02-20',
        description: 'Emergency repair',
        location: 'School B'
      },
      {
        id: '3',
        assetId: 'asset1',
        type: 'preventive',
        cost: 300,
        date: '2024-03-10',
        description: 'Scheduled inspection',
        location: 'School A'
      },
      {
        id: '4',
        assetId: 'asset3',
        type: 'reactive',
        cost: 2000,
        date: '2024-04-05',
        description: 'System failure',
        location: 'School C'
      }
    ];

    mockAssets = new Map([
      ['asset1', 'HVAC'],
      ['asset2', 'Plumbing'],
      ['asset3', 'Electrical']
    ]);
  });

  describe('calculateTotalCosts', () => {
    it('should calculate total costs correctly', () => {
      const result = calculateTotalCosts(mockWorkOrders);
      
      expect(result.preventive).toBe(800);
      expect(result.reactive).toBe(3500);
      expect(result.total).toBe(4300);
    });

    it('should return zero costs for empty array', () => {
      const result = calculateTotalCosts([]);
      
      expect(result.preventive).toBe(0);
      expect(result.reactive).toBe(0);
      expect(result.total).toBe(0);
    });

    it('should handle only preventive maintenance', () => {
      const preventiveOnly = mockWorkOrders.filter(wo => wo.type === 'preventive');
      const result = calculateTotalCosts(preventiveOnly);
      
      expect(result.preventive).toBe(800);
      expect(result.reactive).toBe(0);
      expect(result.total).toBe(800);
    });

    it('should handle only reactive maintenance', () => {
      const reactiveOnly = mockWorkOrders.filter(wo => wo.type === 'reactive');
      const result = calculateTotalCosts(reactiveOnly);
      
      expect(result.preventive).toBe(0);
      expect(result.reactive).toBe(3500);
      expect(result.total).toBe(3500);
    });
  });

  describe('calculateCostsByLocation', () => {
    it('should group costs by location correctly', () => {
      const result = calculateCostsByLocation(mockWorkOrders);
      
      expect(result['School A']).toEqual({
        preventive: 800,
        reactive: 0,
        total: 800
      });
      
      expect(result['School B']).toEqual({
        preventive: 0,
        reactive: 1500,
        total: 1500
      });
      
      expect(result['School C']).toEqual({
        preventive: 0,
        reactive: 2000,
        total: 2000
      });
    });

    it('should return empty object for empty array', () => {
      const result = calculateCostsByLocation([]);
      expect(result).toEqual({});
    });

    it('should handle single location', () => {
      const singleLocation = mockWorkOrders.map(wo => ({ ...wo, location: 'School A' }));
      const result = calculateCostsByLocation(singleLocation);
      
      expect(Object.keys(result)).toHaveLength(1);
      expect(result['School A'].total).toBe(4300);
    });
  });

  describe('calculateCostsByAssetType', () => {
    it('should group costs by asset type correctly', () => {
      const result = calculateCostsByAssetType(mockWorkOrders, mockAssets);
      
      expect(result['HVAC']).toEqual({
        preventive: 800,
        reactive: 0,
        total: 800
      });
      
      expect(result['Plumbing']).toEqual({
        preventive: 0,
        reactive: 1500,
        total: 1500
      });
      
      expect(result['Electrical']).toEqual({
        preventive: 0,
        reactive: 2000,
        total: 2000
      });
    });

    it('should handle unknown asset types', () => {
      const result = calculateCostsByAssetType(mockWorkOrders, new Map());
      
      expect(result['Unknown']).toBeDefined();
      expect(result['Unknown'].total).toBe(4300);
    });

    it('should return empty object for empty work orders', () => {
      const result = calculateCostsByAssetType([], mockAssets);
      expect(result).toEqual({});
    });
  });

  describe('calculateROI', () => {
    it('should calculate ROI correctly', () => {
      const costs = { preventive: 1000, reactive: 5000, total: 6000 };
      const result = calculateROI(costs);
      
      expect(result.currentReactiveCost).toBe(5000);
      expect(result.potentialPreventiveCost).toBe(1200); // 1000 * 1.2
      expect(result.savings).toBeGreaterThan(0);
      expect(result.savingsPercentage).toBeGreaterThan(0);
      expect(result.roi).toBeGreaterThan(0);
    });

    it('should not return negative values', () => {
      const costs = { preventive: 5000, reactive: 1000, total: 6000 };
      const result = calculateROI(costs);
      
      expect(result.savings).toBeGreaterThanOrEqual(0);
      expect(result.savingsPercentage).toBeGreaterThanOrEqual(0);
      expect(result.roi).toBeGreaterThanOrEqual(0);
    });

    it('should handle zero costs', () => {
      const costs = { preventive: 0, reactive: 0, total: 0 };
      const result = calculateROI(costs);
      
      expect(result.savings).toBe(0);
      expect(result.savingsPercentage).toBe(0);
      expect(result.roi).toBe(0);
    });
  });

  describe('filterWorkOrders', () => {
    it('should filter by location', () => {
      const result = filterWorkOrders(mockWorkOrders, { location: 'School A' });
      
      expect(result).toHaveLength(2);
      expect(result.every(wo => wo.location === 'School A')).toBe(true);
    });

    it('should filter by date range', () => {
      const result = filterWorkOrders(mockWorkOrders, {
        dateRange: { start: '2024-02-01', end: '2024-03-31' }
      });
      
      expect(result).toHaveLength(2);
      expect(result.map(wo => wo.id)).toEqual(['2', '3']);
    });

    it('should apply multiple filters', () => {
      const result = filterWorkOrders(mockWorkOrders, {
        location: 'School A',
        dateRange: { start: '2024-01-01', end: '2024-02-28' }
      });
      
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('should return all orders when no filters applied', () => {
      const result = filterWorkOrders(mockWorkOrders, {});
      expect(result).toHaveLength(mockWorkOrders.length);
    });
  });

  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      expect(formatCurrency(1234.56)).toBe('$1,235');
      expect(formatCurrency(1000000)).toBe('$1,000,000');
      expect(formatCurrency(0)).toBe('$0');
    });

    it('should handle negative values', () => {
      expect(formatCurrency(-500)).toBe('-$500');
    });

    it('should round to nearest dollar', () => {
      expect(formatCurrency(1234.49)).toBe('$1,234');
      expect(formatCurrency(1234.50)).toBe('$1,235');
    });
  });

  describe('formatPercentage', () => {
    it('should format percentage with default decimals', () => {
      expect(formatPercentage(45.678)).toBe('45.7%');
    });

    it('should format percentage with custom decimals', () => {
      expect(formatPercentage(45.678, 2)).toBe('45.68%');
      expect(formatPercentage(45.678, 0)).toBe('46%');
    });

    it('should handle zero and negative values', () => {
      expect(formatPercentage(0)).toBe('0.0%');
      expect(formatPercentage(-5.5)).toBe('-5.5%');
    });
  });

  describe('calculateAverageCosts', () => {
    it('should calculate average costs correctly', () => {
      const result = calculateAverageCosts(mockWorkOrders);
      
      expect(result.preventive).toBe(400); // (500 + 300) / 2
      expect(result.reactive).toBe(1750); // (1500 + 2000) / 2
    });

    it('should handle empty array', () => {
      const result = calculateAverageCosts([]);
      
      expect(result.preventive).toBe(0);
      expect(result.reactive).toBe(0);
    });

    it('should handle only one type', () => {
      const preventiveOnly = mockWorkOrders.filter(wo => wo.type === 'preventive');
      const result = calculateAverageCosts(preventiveOnly);
      
      expect(result.preventive).toBe(400);
      expect(result.reactive).toBe(0);
    });
  });
});