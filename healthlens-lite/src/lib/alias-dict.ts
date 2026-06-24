import type { AliasMapping } from '../types';

export const ALIAS_DICT: AliasMapping[] = [
  // ===== 血常规 =====
  { standardName: '白细胞计数', aliases: ['白细胞计数', '白细胞', 'WBC', 'White Blood Cell'], category: '血常规', unit: '10^9/L' },
  { standardName: '红细胞计数', aliases: ['红细胞计数', '红细胞', 'RBC', 'Red Blood Cell'], category: '血常规', unit: '10^12/L' },
  { standardName: '血红蛋白', aliases: ['血红蛋白', 'HGB', 'Hb', 'HB', 'Hemoglobin'], category: '血常规', unit: 'g/L' },
  { standardName: '血小板计数', aliases: ['血小板计数', '血小板', 'PLT', 'Platelet'], category: '血常规', unit: '10^9/L' },
  { standardName: '红细胞压积', aliases: ['红细胞压积', 'HCT', '红细胞比容', 'Hematocrit'], category: '血常规', unit: '%' },
  { standardName: '平均红细胞体积', aliases: ['平均红细胞体积', 'MCV', 'Mean Corpuscular Volume'], category: '血常规', unit: 'fL' },
  { standardName: '平均红细胞血红蛋白', aliases: ['平均红细胞血红蛋白含量', '平均红细胞血红蛋白', 'MCH'], category: '血常规', unit: 'pg' },
  { standardName: '平均红细胞血红蛋白浓度', aliases: ['平均红细胞血红蛋白浓度', 'MCHC'], category: '血常规', unit: 'g/L' },
  { standardName: '中性粒细胞百分比', aliases: ['中性粒细胞百分比', '中性粒细胞%', 'NEUT%', 'NEU%', 'N%'], category: '血常规', unit: '%' },
  { standardName: '淋巴细胞百分比', aliases: ['淋巴细胞百分比', '淋巴细胞%', 'LYM%', 'LYMPH%', 'L%'], category: '血常规', unit: '%' },
  { standardName: '单核细胞百分比', aliases: ['单核细胞百分比', '单核细胞%', 'MONO%', 'MON%', 'M%'], category: '血常规', unit: '%' },

  // ===== 肝功能 =====
  { standardName: '丙氨酸氨基转移酶', aliases: ['丙氨酸氨基转移酶', '谷丙转氨酶', 'ALT', 'GPT', 'SGPT'], category: '肝功能', unit: 'U/L' },
  { standardName: '天门冬氨酸氨基转移酶', aliases: ['天门冬氨酸氨基转移酶', '天冬氨酸氨基转移酶', '谷草转氨酶', 'AST', 'GOT', 'SGOT'], category: '肝功能', unit: 'U/L' },
  { standardName: '总胆红素', aliases: ['总胆红素', 'TBIL', 'T-BIL', 'Total Bilirubin'], category: '肝功能', unit: 'μmol/L' },
  { standardName: '直接胆红素', aliases: ['直接胆红素', 'DBIL', 'D-BIL', 'Direct Bilirubin'], category: '肝功能', unit: 'μmol/L' },
  { standardName: '间接胆红素', aliases: ['间接胆红素', 'IBIL', 'I-BIL', 'Indirect Bilirubin'], category: '肝功能', unit: 'μmol/L' },
  { standardName: '总蛋白', aliases: ['总蛋白', 'TP', 'Total Protein'], category: '肝功能', unit: 'g/L' },
  { standardName: '白蛋白', aliases: ['白蛋白', 'ALB', 'Albumin'], category: '肝功能', unit: 'g/L' },
  { standardName: '球蛋白', aliases: ['球蛋白', 'GLB', 'GLO', 'Globulin'], category: '肝功能', unit: 'g/L' },
  { standardName: '碱性磷酸酶', aliases: ['碱性磷酸酶', 'ALP', 'AKP'], category: '肝功能', unit: 'U/L' },
  { standardName: 'γ-谷氨酰转移酶', aliases: ['γ-谷氨酰转移酶', 'γ-谷氨酰转肽酶', 'GGT', 'γ-GT', 'r-GT'], category: '肝功能', unit: 'U/L' },

  // ===== 肾功能 =====
  { standardName: '肌酐', aliases: ['肌酐', 'Cr', 'CREA', 'Creatinine'], category: '肾功能', unit: 'μmol/L' },
  { standardName: '尿素', aliases: ['尿素', '尿素氮', 'BUN', 'UREA', 'Urea'], category: '肾功能', unit: 'mmol/L' },
  { standardName: '尿酸', aliases: ['尿酸', 'UA', 'Uric Acid'], category: '肾功能', unit: 'μmol/L' },
  { standardName: '胱抑素C', aliases: ['胱抑素C', 'Cys-C', 'CysC', 'Cystatin C'], category: '肾功能', unit: 'mg/L' },

  // ===== 血脂 =====
  { standardName: '总胆固醇', aliases: ['总胆固醇', 'TC', 'CHOL', 'T-CHO', 'Total Cholesterol'], category: '血脂', unit: 'mmol/L' },
  { standardName: '甘油三酯', aliases: ['甘油三酯', 'TG', 'TRIG', 'Triglyceride'], category: '血脂', unit: 'mmol/L' },
  { standardName: '高密度脂蛋白胆固醇', aliases: ['高密度脂蛋白胆固醇', '高密度脂蛋白', 'HDL-C', 'HDL', 'HDL-Cholesterol'], category: '血脂', unit: 'mmol/L' },
  { standardName: '低密度脂蛋白胆固醇', aliases: ['低密度脂蛋白胆固醇', '低密度脂蛋白', 'LDL-C', 'LDL', 'LDL-Cholesterol'], category: '血脂', unit: 'mmol/L' },

  // ===== 血糖 =====
  { standardName: '空腹血糖', aliases: ['空腹血糖', '葡萄糖', 'GLU', 'FBG', 'FPG', 'Glucose', 'Blood Glucose'], category: '血糖', unit: 'mmol/L' },
  { standardName: '糖化血红蛋白', aliases: ['糖化血红蛋白', 'HbA1c', 'GHb', 'Glycated Hemoglobin'], category: '血糖', unit: '%' },

  // ===== 甲状腺 =====
  { standardName: '促甲状腺激素', aliases: ['促甲状腺激素', 'TSH', 'Thyroid Stimulating Hormone'], category: '甲状腺', unit: 'mIU/L' },
  { standardName: '游离甲状腺素', aliases: ['游离甲状腺素', 'FT4', 'Free T4'], category: '甲状腺', unit: 'pmol/L' },
  { standardName: '游离三碘甲状腺原氨酸', aliases: ['游离三碘甲状腺原氨酸', 'FT3', 'Free T3'], category: '甲状腺', unit: 'pmol/L' },

  // ===== 肿瘤标志物 =====
  { standardName: '甲胎蛋白', aliases: ['甲胎蛋白', 'AFP', 'Alpha-fetoprotein'], category: '肿瘤标志物', unit: 'ng/mL' },
  { standardName: '癌胚抗原', aliases: ['癌胚抗原', 'CEA', 'Carcinoembryonic Antigen'], category: '肿瘤标志物', unit: 'ng/mL' },
  { standardName: '糖类抗原199', aliases: ['糖类抗原199', '糖类抗原19-9', 'CA199', 'CA19-9'], category: '肿瘤标志物', unit: 'U/mL' },
  { standardName: '糖类抗原125', aliases: ['糖类抗原125', 'CA125', 'CA-125'], category: '肿瘤标志物', unit: 'U/mL' },
  { standardName: '前列腺特异性抗原', aliases: ['前列腺特异性抗原', '总PSA', 'PSA', 'T-PSA'], category: '肿瘤标志物', unit: 'ng/mL' },

  // ===== 一般检查 =====
  { standardName: '收缩压', aliases: ['收缩压', '高压', 'SBP', 'Systolic'], category: '一般检查', unit: 'mmHg' },
  { standardName: '舒张压', aliases: ['舒张压', '低压', 'DBP', 'Diastolic'], category: '一般检查', unit: 'mmHg' },
  { standardName: '身高', aliases: ['身高', 'Height'], category: '一般检查', unit: 'cm' },
  { standardName: '体重', aliases: ['体重', 'Weight'], category: '一般检查', unit: 'kg' },
  { standardName: 'BMI', aliases: ['BMI', '体质指数', '体重指数', 'Body Mass Index'], category: '一般检查', unit: 'kg/m²' },
  { standardName: '心率', aliases: ['心率', '脉搏', 'HR', 'Heart Rate', 'Pulse'], category: '一般检查', unit: '次/分' },

  // ===== 尿常规 =====
  { standardName: '尿蛋白', aliases: ['尿蛋白', 'PRO', 'Urine Protein'], category: '尿常规', unit: '' },
  { standardName: '尿糖', aliases: ['尿糖', 'GLU(尿)', 'Urine Glucose'], category: '尿常规', unit: '' },
  { standardName: '尿潜血', aliases: ['尿潜血', '隐血', 'BLD', 'OB', 'Occult Blood'], category: '尿常规', unit: '' },
];

export function findStandardName(rawName: string): AliasMapping | undefined {
  const normalized = rawName.trim().replace(/\s+/g, '');
  for (const mapping of ALIAS_DICT) {
    for (const alias of mapping.aliases) {
      if (normalized.toLowerCase() === alias.toLowerCase().replace(/\s+/g, '')) {
        return mapping;
      }
    }
  }
  // partial match
  for (const mapping of ALIAS_DICT) {
    for (const alias of mapping.aliases) {
      if (normalized.toLowerCase().includes(alias.toLowerCase().replace(/\s+/g, '')) ||
          alias.toLowerCase().replace(/\s+/g, '').includes(normalized.toLowerCase())) {
        return mapping;
      }
    }
  }
  return undefined;
}
