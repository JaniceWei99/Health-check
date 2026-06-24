import type { Indicator, Report, TrendInfo } from '../types';

export function analyzeIndicatorTrend(
  name: string,
  indicators: Indicator[],
  reports: Report[]
): TrendInfo | null {
  if (indicators.length === 0) return null;

  const reportMap = new Map(reports.map(r => [r.id, r]));

  const sorted = [...indicators]
    .filter(ind => ind.name === name)
    .sort((a, b) => {
      const dateA = reportMap.get(a.reportId)?.date || '';
      const dateB = reportMap.get(b.reportId)?.date || '';
      return dateA.localeCompare(dateB);
    });

  if (sorted.length === 0) return null;

  const values = sorted.map(ind => ({
    date: reportMap.get(ind.reportId)?.date || '',
    value: ind.value,
    status: ind.status,
  }));

  const latest = sorted[sorted.length - 1];
  const prev = sorted.length >= 2 ? sorted[sorted.length - 2] : null;

  // Determine trend direction
  let direction: TrendInfo['direction'] = 'stable';
  if (sorted.length >= 2) {
    const lastVal = sorted[sorted.length - 1].value;
    const prevVal = sorted[sorted.length - 2].value;
    const change = ((lastVal - prevVal) / prevVal) * 100;
    if (change > 3) direction = 'up';
    else if (change < -3) direction = 'down';
    else direction = 'stable';
  }

  // Determine trend type
  let type: TrendInfo['type'] = 'stable';
  let label = '';

  const latestAbnormal = latest.status !== 'normal';
  const prevAbnormal = prev ? prev.status !== 'normal' : false;

  if (latestAbnormal && !prevAbnormal && prev) {
    type = 'new_abnormal';
    label = '新增异常';
  } else if (latestAbnormal && prevAbnormal) {
    // Check if consecutive abnormal
    const abnormalCount = countConsecutiveAbnormal(sorted);
    if (abnormalCount >= 2) {
      type = 'persistent_abnormal';
      label = `持续异常（连续${abnormalCount}次）`;
    } else {
      type = 'new_abnormal';
      label = '异常';
    }
  } else if (!latestAbnormal && prevAbnormal && prev) {
    type = 'recovered';
    label = '已恢复正常';
  } else if (!latestAbnormal) {
    // Check if approaching boundary
    if (latest.refMin !== undefined && latest.refMax !== undefined) {
      const range = latest.refMax - latest.refMin;
      const margin = range * 0.15;
      if (latest.value >= latest.refMax - margin || latest.value <= latest.refMin + margin) {
        if (direction === 'up' && latest.value >= latest.refMax - margin) {
          type = 'emerging';
          label = '接近上限，关注趋势';
        } else if (direction === 'down' && latest.value <= latest.refMin + margin) {
          type = 'emerging';
          label = '接近下限，关注趋势';
        } else {
          type = 'stable';
          label = '正常';
        }
      } else {
        type = 'stable';
        label = '正常';
      }
    } else {
      type = 'stable';
      label = '正常';
    }
  }

  // Check for improving trend (abnormal but getting better)
  if (latestAbnormal && prev && prevAbnormal) {
    if (latest.status === 'high' && latest.value < prev.value) {
      type = 'improving';
      label = '偏高但在改善';
    } else if (latest.status === 'low' && latest.value > prev.value) {
      type = 'improving';
      label = '偏低但在改善';
    } else if (latest.status === 'high' && latest.value > prev.value) {
      type = 'worsening';
      label = '偏高且在恶化';
    } else if (latest.status === 'low' && latest.value < prev.value) {
      type = 'worsening';
      label = '偏低且在恶化';
    }
  }

  return {
    indicatorName: name,
    category: latest.category,
    direction,
    label,
    type,
    values,
    refMin: latest.refMin,
    refMax: latest.refMax,
    unit: latest.unit,
  };
}

function countConsecutiveAbnormal(sorted: Indicator[]): number {
  let count = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].status !== 'normal') count++;
    else break;
  }
  return count;
}

export function analyzeAllTrends(
  indicators: Indicator[],
  reports: Report[]
): TrendInfo[] {
  const names = [...new Set(indicators.map(ind => ind.name))];
  const trends: TrendInfo[] = [];

  for (const name of names) {
    const trend = analyzeIndicatorTrend(name, indicators, reports);
    if (trend) trends.push(trend);
  }

  // Sort: abnormal/worsening first, then improving, then emerging, then stable
  const priority: Record<string, number> = {
    worsening: 0,
    new_abnormal: 1,
    persistent_abnormal: 2,
    emerging: 3,
    improving: 4,
    recovered: 5,
    stable: 6,
  };

  return trends.sort((a, b) => (priority[a.type] ?? 9) - (priority[b.type] ?? 9));
}
