import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUp, Check, X, Plus, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { extractTextFromPDF, parseReport } from '../lib/pdf-parser';
import { findStandardName } from '../lib/alias-dict';
import { addReport } from '../lib/db';
import type { ParsedIndicator, ParsedExamination, Indicator, Examination, Report } from '../types';

interface EditableIndicator extends ParsedIndicator {
  standardName: string;
  category: string;
  included: boolean;
}

interface EditableExamination extends ParsedExamination {
  included: boolean;
}

export default function UploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [fileName, setFileName] = useState('');
  const [reportDate, setReportDate] = useState('');
  const [institution, setInstitution] = useState('');
  const [indicators, setIndicators] = useState<EditableIndicator[]>([]);
  const [examinations, setExaminations] = useState<EditableExamination[]>([]);
  const [rawText, setRawText] = useState('');
  const [step, setStep] = useState<'upload' | 'review'>('upload');
  const [saving, setSaving] = useState(false);

  const processFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('请上传 PDF 文件');
      return;
    }
    setParsing(true);
    setFileName(file.name);
    try {
      const text = await extractTextFromPDF(file);
      setRawText(text);
      const result = parseReport(text);

      if (result.date) setReportDate(result.date);
      if (result.institution) setInstitution(result.institution);

      const editableIndicators: EditableIndicator[] = result.indicators.map(ind => {
        const mapping = findStandardName(ind.rawName);
        return {
          ...ind,
          standardName: mapping?.standardName || ind.rawName,
          category: mapping?.category || '未分类',
          included: true,
        };
      });

      const editableExaminations: EditableExamination[] = result.examinations.map(exam => ({
        ...exam,
        included: true,
      }));

      setIndicators(editableIndicators);
      setExaminations(editableExaminations);
      setStep('review');
    } catch (e) {
      console.error('PDF parse error:', e);
      alert('PDF 解析失败，请检查文件格式');
    } finally {
      setParsing(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const updateIndicator = (index: number, field: string, value: string | number | boolean) => {
    setIndicators(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addManualIndicator = () => {
    setIndicators(prev => [
      ...prev,
      {
        rawName: '',
        standardName: '',
        value: 0,
        unit: '',
        category: '未分类',
        included: true,
      },
    ]);
  };

  const updateExamination = (index: number, field: string, value: string | boolean) => {
    setExaminations(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addManualExamination = () => {
    setExaminations(prev => [
      ...prev,
      {
        category: '',
        finding: '',
        conclusion: '',
        status: 'info' as const,
        included: true,
      },
    ]);
  };

  const removeExamination = (index: number) => {
    setExaminations(prev => prev.filter((_, i) => i !== index));
  };

  const removeIndicator = (index: number) => {
    setIndicators(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!reportDate) {
      alert('请填写体检日期');
      return;
    }

    const included = indicators.filter(ind => ind.included && ind.standardName);
    const includedExams = examinations.filter(e => e.included && e.category);
    if (included.length === 0 && includedExams.length === 0) {
      alert('至少需要一个指标或检查项目');
      return;
    }

    setSaving(true);
    try {
      const reportId = uuidv4();
      const report: Report = {
        id: reportId,
        date: reportDate,
        institution: institution || undefined,
        fileName,
        createdAt: Date.now(),
      };

      const dbIndicators: Indicator[] = included.map(ind => {
        let status: 'normal' | 'high' | 'low' = 'normal';
        if (ind.refMax !== undefined && ind.value > ind.refMax) status = 'high';
        else if (ind.refMin !== undefined && ind.value < ind.refMin) status = 'low';
        else if (ind.flag === '↑' || ind.flag === 'H') status = 'high';
        else if (ind.flag === '↓' || ind.flag === 'L') status = 'low';

        return {
          id: uuidv4(),
          reportId,
          name: ind.standardName,
          rawName: ind.rawName,
          value: Number(ind.value),
          unit: ind.unit,
          refMin: ind.refMin,
          refMax: ind.refMax,
          status,
          category: ind.category,
        };
      });

      const dbExaminations: Examination[] = includedExams.map(exam => ({
        id: uuidv4(),
        reportId,
        category: exam.category,
        finding: exam.finding,
        conclusion: exam.conclusion,
        status: exam.status,
      }));

      await addReport(report, dbIndicators, dbExaminations);
      navigate('/reports');
    } catch (e) {
      console.error('Save error:', e);
      alert('保存失败');
    } finally {
      setSaving(false);
    }
  };

  if (step === 'upload') {
    return (
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">上传体检报告</h2>

        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-16 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-indigo-500 bg-indigo-50'
              : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
          }`}
        >
          {parsing ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-600">正在解析 PDF...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <FileUp className="w-12 h-12 text-gray-400" />
              <p className="text-lg text-gray-600">拖拽 PDF 文件到这里</p>
              <p className="text-sm text-gray-400">或点击选择文件</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-700">
            <strong>提示：</strong>PDF 解析基于文本提取和正则匹配，不同机构的报告格式差异可能导致部分指标无法自动识别。
            解析后可以手动修正或补录。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">确认解析结果</h2>
        <div className="flex gap-3">
          <button
            onClick={() => { setStep('upload'); setIndicators([]); setExaminations([]); }}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-1"
          >
            <X className="w-4 h-4" /> 取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-1"
          >
            <Check className="w-4 h-4" /> {saving ? '保存中...' : '确认保存'}
          </button>
        </div>
      </div>

      {/* Report metadata */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">体检日期 *</label>
            <input
              type="date"
              value={reportDate}
              onChange={e => setReportDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">体检机构</label>
            <input
              type="text"
              value={institution}
              onChange={e => setInstitution(e.target.value)}
              placeholder="如：美年大健康"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">文件名</label>
            <input
              type="text"
              value={fileName}
              readOnly
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Indicators table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="font-medium text-gray-700">
            提取到 {indicators.length} 个指标
            {indicators.filter(i => !i.included).length > 0 &&
              <span className="text-gray-400 ml-2">
                （已排除 {indicators.filter(i => !i.included).length} 个）
              </span>
            }
          </h3>
          <button
            onClick={addManualIndicator}
            className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> 手动添加
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600 w-8">选</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">标准名称</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">原始名称</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">数值</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">单位</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">参考下限</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">参考上限</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">分类</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {indicators.map((ind, idx) => (
                <tr key={idx} className={`border-t border-gray-100 ${!ind.included ? 'opacity-40' : ''}`}>
                  <td className="px-4 py-2">
                    <input
                      type="checkbox"
                      checked={ind.included}
                      onChange={e => updateIndicator(idx, 'included', e.target.checked)}
                      className="rounded"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={ind.standardName}
                      onChange={e => updateIndicator(idx, 'standardName', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </td>
                  <td className="px-4 py-2 text-gray-400 text-xs">{ind.rawName}</td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="any"
                      value={ind.value}
                      onChange={e => updateIndicator(idx, 'value', parseFloat(e.target.value) || 0)}
                      className="w-24 px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={ind.unit}
                      onChange={e => updateIndicator(idx, 'unit', e.target.value)}
                      className="w-20 px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="any"
                      value={ind.refMin ?? ''}
                      onChange={e => updateIndicator(idx, 'refMin', e.target.value ? parseFloat(e.target.value) : 0)}
                      className="w-20 px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="any"
                      value={ind.refMax ?? ''}
                      onChange={e => updateIndicator(idx, 'refMax', e.target.value ? parseFloat(e.target.value) : 0)}
                      className="w-20 px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={ind.category}
                      onChange={e => updateIndicator(idx, 'category', e.target.value)}
                      className="w-20 px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <button onClick={() => removeIndicator(idx)} className="text-gray-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Examinations section */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mt-6">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="font-medium text-gray-700">
            检查项目 {examinations.length} 项
            {examinations.filter(e => !e.included).length > 0 &&
              <span className="text-gray-400 ml-2">
                （已排除 {examinations.filter(e => !e.included).length} 项）
              </span>
            }
          </h3>
          <button
            onClick={addManualExamination}
            className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> 手动添加检查
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {examinations.length === 0 ? (
            <div className="p-6 text-center text-gray-400 text-sm">未提取到检查项目，可手动添加</div>
          ) : (
            examinations.map((exam, idx) => (
              <div key={idx} className={`p-4 ${!exam.included ? 'opacity-40' : ''}`}>
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={exam.included}
                    onChange={e => updateExamination(idx, 'included', e.target.checked)}
                    className="rounded mt-1"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={exam.category}
                        onChange={e => updateExamination(idx, 'category', e.target.value)}
                        placeholder="检查类别（如：腹部B超）"
                        className="w-48 px-2 py-1 border border-gray-200 rounded text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <select
                        value={exam.status}
                        onChange={e => updateExamination(idx, 'status', e.target.value)}
                        className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="normal">正常</option>
                        <option value="abnormal">异常</option>
                        <option value="info">待定</option>
                      </select>
                      <button onClick={() => removeExamination(idx)} className="ml-auto text-gray-400 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      value={exam.finding}
                      onChange={e => updateExamination(idx, 'finding', e.target.value)}
                      placeholder="检查所见"
                      rows={2}
                      className="w-full px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      value={exam.conclusion}
                      onChange={e => updateExamination(idx, 'conclusion', e.target.value)}
                      placeholder="结论/诊断"
                      className="w-full px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Raw text preview */}
      <details className="mt-6">
        <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
          查看 PDF 原始文本
        </summary>
        <pre className="mt-2 p-4 bg-gray-800 text-gray-200 rounded-lg text-xs overflow-auto max-h-64 whitespace-pre-wrap">
          {rawText}
        </pre>
      </details>
    </div>
  );
}
