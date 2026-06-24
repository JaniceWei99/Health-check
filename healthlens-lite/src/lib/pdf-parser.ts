import * as pdfjsLib from 'pdfjs-dist';
import type { ParseResult, ParsedIndicator } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.js',
  import.meta.url
).toString();

export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const textParts: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    textParts.push(pageText);
  }

  return textParts.join('\n');
}

const DATE_PATTERNS = [
  /(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})[日]?/,
  /体检日期[：:]\s*(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})/,
  /检查日期[：:]\s*(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})/,
  /报告日期[：:]\s*(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})/,
];

const INSTITUTION_PATTERNS = [
  /(?:体检中心|体检机构|医院|门诊部|健康管理中心)[：:]?\s*([\u4e00-\u9fa5]+(?:医院|体检中心|门诊部|健康管理中心|体检院))/,
  /([\u4e00-\u9fa5]{2,}(?:医院|体检中心|门诊部|健康管理|体检院))/,
  /(美年大健康|爱康国宾|慈铭|瑞慈|美兆)/,
];

// Multiple regex strategies for indicator extraction
const INDICATOR_PATTERNS = [
  // Pattern: 指标名   数值↑   单位   参考范围
  /(?<name>[\u4e00-\u9fa5A-Za-z()（）\-γβα]+[\u4e00-\u9fa5A-Za-z()（）\-γβα]*)\s+(?<value>\d+\.?\d*)\s*(?<flag>[↑↓HL]?)\s+(?<unit>[a-zA-Z\/%°·^μ×]+(?:\/[a-zA-Z]+)?)\s+(?<refMin>\d+\.?\d*)\s*[-~]\s*(?<refMax>\d+\.?\d*)/g,

  // Pattern: 指标名   结果   参考范围   单位
  /(?<name>[\u4e00-\u9fa5A-Za-z()（）\-γβα]+[\u4e00-\u9fa5A-Za-z()（）\-γβα]*)\s+(?<value>\d+\.?\d*)\s*(?<flag>[↑↓HL]?)\s+(?<refMin>\d+\.?\d*)\s*[-~]\s*(?<refMax>\d+\.?\d*)\s+(?<unit>[a-zA-Z\/%°·^μ×]+(?:\/[a-zA-Z]+)?)/g,

  // Pattern: 指标名：数值 单位（参考范围：X-Y）
  /(?<name>[\u4e00-\u9fa5A-Za-z()（）\-γβα]+)[：:]\s*(?<value>\d+\.?\d*)\s*(?<flag>[↑↓HL]?)\s*(?<unit>[a-zA-Z\/%°·^μ×]+(?:\/[a-zA-Z]+)?)\s*[（(]?\s*参考[值范围]*[：:]?\s*(?<refMin>\d+\.?\d*)\s*[-~]\s*(?<refMax>\d+\.?\d*)/g,

  // Simplified: name + value + unit (no reference)
  /(?<name>[\u4e00-\u9fa5]{2,}(?:[\u4e00-\u9fa5A-Za-z()（）\-γβα])*)\s+(?<value>\d+\.?\d*)\s*(?<flag>[↑↓HL]?)\s+(?<unit>[a-zA-Z\/%°·^μ×]+(?:\/[a-zA-Z]+)?)/g,
];

function extractDate(text: string): string | undefined {
  for (const pattern of DATE_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const year = match[1];
      const month = match[2].padStart(2, '0');
      const day = match[3].padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  return undefined;
}

function extractInstitution(text: string): string | undefined {
  for (const pattern of INSTITUTION_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      return match[1] || match[0];
    }
  }
  return undefined;
}

function extractIndicators(text: string): ParsedIndicator[] {
  const results: ParsedIndicator[] = [];
  const seen = new Set<string>();

  for (const pattern of INDICATOR_PATTERNS) {
    const regex = new RegExp(pattern.source, pattern.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      const groups = match.groups;
      if (!groups) continue;

      const rawName = groups.name?.trim();
      const valueStr = groups.value;
      if (!rawName || !valueStr) continue;

      const value = parseFloat(valueStr);
      if (isNaN(value)) continue;

      // deduplicate
      const key = `${rawName}-${value}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const indicator: ParsedIndicator = {
        rawName,
        value,
        unit: groups.unit?.trim() || '',
        flag: groups.flag || undefined,
      };

      if (groups.refMin && groups.refMax) {
        indicator.refMin = parseFloat(groups.refMin);
        indicator.refMax = parseFloat(groups.refMax);
      }

      results.push(indicator);
    }
  }

  return results;
}

export function parseReport(text: string): ParseResult {
  return {
    date: extractDate(text),
    institution: extractInstitution(text),
    indicators: extractIndicators(text),
    rawText: text,
  };
}
