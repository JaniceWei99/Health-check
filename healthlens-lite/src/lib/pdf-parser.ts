import * as pdfjsLib from 'pdfjs-dist';
import type { ParseResult, ParsedIndicator, ParsedExamination } from '../types';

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

  return normalizeText(textParts.join('\n'));
}

/**
 * Clean up common PDF text extraction artifacts:
 * - Merge split parenthesized content, e.g. "( ALT )" → "(ALT)"
 * - Normalize full-width parens to half-width
 * - Collapse excessive whitespace
 */
function normalizeText(text: string): string {
  return text
    // Normalize full-width parens to half-width
    .replace(/（/g, '(').replace(/）/g, ')')
    // Remove spaces immediately inside parentheses: "( ALT )" → "(ALT)"
    .replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
    // Remove spaces between closing paren and next char, or char and opening paren
    .replace(/\)\s+(?=[\u4e00-\u9fa5A-Za-z])/g, ')').replace(/(?<=[\u4e00-\u9fa5A-Za-z])\s+\(/g, '(')
    // Collapse multiple spaces into one
    .replace(/ {2,}/g, ' ');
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

      let rawName = groups.name?.trim();
      // Strip orphan brackets: leading/trailing unpaired ( ) （ ）
      if (rawName) {
        rawName = rawName
          .replace(/^[（(](?![^（(]*[）)])/g, '')
          .replace(/(?<![（(][^）)]*)[ ]*[）)]$/g, '')
          .trim();
      }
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

// ===== Examination section extraction =====

const EXAM_SECTIONS: { category: string; keywords: string[] }[] = [
  { category: '腹部B超',   keywords: ['腹部超声', '腹部B超', '肝胆脾胰', '肝胆胰脾', '上腹部超声', '腹部彩超'] },
  { category: '甲状腺B超', keywords: ['甲状腺超声', '甲状腺B超', '甲状腺彩超'] },
  { category: '乳腺B超',   keywords: ['乳腺超声', '乳腺B超', '乳腺彩超'] },
  { category: '子宫附件B超', keywords: ['子宫附件', '盆腔超声', '盆腔B超', '妇科超声', '妇科B超'] },
  { category: '前列腺B超', keywords: ['前列腺超声', '前列腺B超'] },
  { category: '心脏超声',  keywords: ['心脏超声', '心脏彩超', '超声心动'] },
  { category: '颈动脉超声', keywords: ['颈动脉超声', '颈动脉彩超', '颈部血管'] },
  { category: '胸部X光',   keywords: ['胸部X线', '胸部X光', 'X线胸片', '胸片', 'DR胸部', '胸部正位', '胸部DR'] },
  { category: '心电图',    keywords: ['心电图', 'ECG', 'EKG', '静息心电'] },
  { category: '妇科检查',  keywords: ['妇科检查', '妇科常规', '宫颈', 'TCT', 'HPV'] },
  { category: '眼科',      keywords: ['眼科', '视力', '眼底', '眼压', '裂隙灯'] },
  { category: '耳鼻喉',    keywords: ['耳鼻喉', '耳鼻咽喉', '听力', '纯音测听', '鼻咽'] },
  { category: '口腔',      keywords: ['口腔', '牙齿', '牙周', '龋齿'] },
  { category: '外科',      keywords: ['外科检查', '外科', '体表检查', '皮肤检查', '浅表淋巴'] },
  { category: '内科',      keywords: ['内科检查', '内科', '心肺听诊'] },
  { category: '骨密度',    keywords: ['骨密度', '骨质疏松', 'BMD'] },
  { category: '肺功能',    keywords: ['肺功能', '肺通气'] },
  { category: 'CT',        keywords: ['CT', '低剂量CT', '胸部CT', '肺CT'] },
];

const ABNORMAL_KEYWORDS = [
  '异常', '偏大', '偏小', '增大', '肿大', '结节', '囊肿', '息肉',
  '钙化', '回声不均', '脂肪肝', '肌瘤', '增生', '狭窄', '硬化',
  '积液', '占位', '肿块', '阴影', '斑块', '弥漫性', '不规则',
  '偏高', '偏低', '浑浊', '充血', '糜烂', '龋齿', '缺失',
  '退行性', '膨隆', '突出', '骨质疏松', '窦性心律不齐',
  '早搏', '房颤', 'ST段', 'T波改变', '传导阻滞',
  '建议复查', '建议进一步', '建议专科', '请结合临床',
];

const NORMAL_KEYWORDS = [
  '未见异常', '未见明显异常', '未见明显', '未见占位',
  '无异常', '无明显异常', '正常', '大致正常',
  '未见', '无殊', '未发现', '无特殊',
  '窦性心律', '心律齐',
];

function extractExaminations(text: string): ParsedExamination[] {
  const results: ParsedExamination[] = [];
  const seen = new Set<string>();

  for (const section of EXAM_SECTIONS) {
    for (const keyword of section.keywords) {
      // Find sections that contain the keyword
      const patterns = [
        // Pattern: keyword + colon/separator + content (greedy to next section or end)
        new RegExp(`${keyword}[：:．\\s]*([^]*?)(?=(?:${EXAM_SECTIONS.map(s => s.keywords.join('|')).join('|')})[：:．\\s]|$)`, 'i'),
        // Pattern: keyword within a line, capture the rest
        new RegExp(`(?:^|\\n)[^\\n]*${keyword}[^\\n]*(?:\\n[^\\n]+){0,8}`, 'i'),
      ];

      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (!match) continue;
        if (seen.has(section.category)) break;

        const block = (match[1] || match[0]).trim();
        if (block.length < 4) continue;

        // Clean up the block: take meaningful content
        const lines = block.split(/[\n。；]/).map(l => l.trim()).filter(l => l.length > 1);
        if (lines.length === 0) continue;

        // Try to separate finding vs conclusion
        let finding = '';
        let conclusion = '';

        const conclusionIdx = lines.findIndex(l =>
          /^(结论|诊断|提示|小结|意见)[：:]/.test(l)
        );

        if (conclusionIdx >= 0) {
          finding = lines.slice(0, conclusionIdx).join('；');
          conclusion = lines.slice(conclusionIdx).map(l => l.replace(/^(结论|诊断|提示|小结|意见)[：:]\s*/, '')).join('；');
        } else {
          // All content as finding, last sentence as conclusion
          finding = lines.join('；');
          conclusion = lines[lines.length - 1];
        }

        // Limit length
        if (finding.length > 500) finding = finding.slice(0, 500) + '…';
        if (conclusion.length > 200) conclusion = conclusion.slice(0, 200) + '…';

        // Determine status
        const combinedText = finding + conclusion;
        const isNormal = NORMAL_KEYWORDS.some(k => combinedText.includes(k));
        const isAbnormal = ABNORMAL_KEYWORDS.some(k => combinedText.includes(k));

        let status: ParsedExamination['status'] = 'info';
        if (isAbnormal) status = 'abnormal';
        else if (isNormal) status = 'normal';

        seen.add(section.category);
        results.push({
          category: section.category,
          finding: finding || conclusion,
          conclusion,
          status,
        });
        break;
      }
    }
  }

  return results;
}

export function parseReport(text: string): ParseResult {
  return {
    date: extractDate(text),
    institution: extractInstitution(text),
    indicators: extractIndicators(text),
    examinations: extractExaminations(text),
    rawText: text,
  };
}
