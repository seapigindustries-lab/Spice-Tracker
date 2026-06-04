import { Spice } from '../types/Spice';

export interface RefillEstimate {
  daysRemaining: number | null;
  confidence: 'low' | 'medium' | 'high';
  basedOnRefills: number;
}

export function calculateRefillEstimate(spice: Spice): RefillEstimate {
  const { lastRefillDate, depletionHistory, amountPercent } = spice;
  
  if (!lastRefillDate || depletionHistory.length < 2 || amountPercent >= 100) {
    return {
      daysRemaining: null,
      confidence: depletionHistory.length < 2 ? 'low' : 'medium',
      basedOnRefills: depletionHistory.length,
    };
  }
  
  const avgDays = depletionHistory.reduce((sum, days) => sum + days, 0) / depletionHistory.length;
  const daysSinceLastRefill = Math.floor(
    (Date.now() - lastRefillDate) / (1000 * 60 * 60 * 24)
  );
  
  const daysRemaining = Math.round(avgDays - daysSinceLastRefill);
  
  let confidence: 'low' | 'medium' | 'high';
  if (depletionHistory.length >= 5) {
    confidence = 'high';
  } else if (depletionHistory.length >= 3) {
    confidence = 'medium';
  } else {
    confidence = 'low';
  }
  
  return {
    daysRemaining: Math.max(0, daysRemaining),
    confidence,
    basedOnRefills: depletionHistory.length,
  };
}

export function getAmountLabel(percent: number): string {
  if (percent === 100) return 'Full';
  if (percent === 0) return 'Empty';
  if (percent > 0 && percent < 15) return 'Almost Empty';
  return `${percent}%`;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getAmountColor(percent: number): string {
  if (percent >= 75) return '#4CAF50';
  if (percent >= 45) return '#8BC34A';
  if (percent >= 30) return '#FFC107';
  if (percent >= 15) return '#FF9800';
  return '#F44336';
}

export function getEstimateColor(days: number | null): string {
  if (days === null) return '#9E9E9E';
  if (days > 14) return '#4CAF50';
  if (days > 7) return '#FFC107';
  return '#F44336';
}
