export interface Report {
  id: string;
  date: string;           // YYYY-MM-DD
  institution?: string;
  fileName: string;
  createdAt: number;
  notes?: string;
}

export interface Indicator {
  id: string;
  reportId: string;
  name: string;           // standardized name
  rawName: string;        // original name from PDF
  value: number;
  unit: string;
  refMin?: number;
  refMax?: number;
  status: 'normal' | 'high' | 'low';
  category: string;
}

export interface AliasMapping {
  standardName: string;
  aliases: string[];
  category: string;
  unit: string;
}

export type TrendDirection = 'up' | 'down' | 'stable';

export interface TrendInfo {
  indicatorName: string;
  category: string;
  direction: TrendDirection;
  label: string;           // human-readable label
  type: 'new_abnormal' | 'persistent_abnormal' | 'improving' | 'worsening' | 'recovered' | 'stable' | 'emerging';
  values: { date: string; value: number; status: string }[];
  refMin?: number;
  refMax?: number;
  unit: string;
}

export interface Examination {
  id: string;
  reportId: string;
  category: string;        // B超, X光, 妇科, 心电图, 眼科, 口腔, 外科, 内科, 耳鼻喉...
  finding: string;         // 检查所见
  conclusion: string;      // 结论/诊断
  status: 'normal' | 'abnormal' | 'info';
}

export interface ParsedIndicator {
  rawName: string;
  value: number;
  unit: string;
  refMin?: number;
  refMax?: number;
  flag?: string;  // ↑ ↓ H L
}

export interface ParsedExamination {
  category: string;
  finding: string;
  conclusion: string;
  status: 'normal' | 'abnormal' | 'info';
}

export interface ParseResult {
  date?: string;
  institution?: string;
  indicators: ParsedIndicator[];
  examinations: ParsedExamination[];
  rawText: string;
}
