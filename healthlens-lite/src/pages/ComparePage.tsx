import { useState, useMemo } from 'react';
import { GitCompareArrows, ArrowUp, ArrowDown, Minus, Stethoscope, Plus, X } from 'lucide-react';
import { useAllData } from '../hooks/useDB';
import IndicatorName from '../components/IndicatorName';
import type { Indicator, Examination } from '../types';

const MAX_REPORTS = 5;

export default function ComparePage() {
  const { reports, indicators, examinations, loading } = useAllData();
  const [selectedIds, setSelectedIds] = useState<string[]>(['', '']);

  const sortedReports = useMemo(
    () => [...reports].sort((a, b) => a.date.localeCompare(b.date)),
    [reports]
  );

  const filledIds = selectedIds.filter(Boolean);

  // Build indicator lookup: reportId -> Map<name, Indicator>
  const indMaps = useMemo(() => {
    const maps = new Map<string, Map<string, Indicator>>();
    for (const id of filledIds) {
      const inds = indicators.filter(i => i.reportId === id);
      maps.set(id, new Map(inds.map(i => [i.name, i])));
    }
    return maps;
  }, [filledIds, indicators]);

  // Build examination lookup: reportId -> Map<category, Examination>
  const examMaps = useMemo(() => {
    const maps = new Map<string, Map<string, Examination>>();
    for (const id of filledIds) {
      const exams = examinations.filter(e => e.reportId === id);
      maps.set(id, new Map(exams.map(e => [e.category, e])));
    }
    return maps;
  }, [filledIds, examinations]);

  // All indicator names, grouped by category
  const comparison = useMemo(() => {
    if (filledIds.length < 2) return null;
    const allNames = new Set<string>();
    const nameCategory = new Map<string, string>();
    const nameUnit = new Map<string, string>();
    const nameRef = new Map<string, { min?: number; max?: number }>();

    for (const map of indMaps.values()) {
      for (const [name, ind] of map) {
        allNames.add(name);
        if (!nameCategory.has(name)) nameCategory.set(name, ind.category);
        if (!nameUnit.has(name)) nameUnit.set(name, ind.unit);
        if (!nameRef.has(name) && ind.refMin !== undefined && ind.refMax !== undefined) {
          nameRef.set(name, { min: ind.refMin, max: ind.refMax });
        }
      }
    }

    const categories = new Map<string, { name: string; unit: string; refMin?: number; refMax?: number }[]>();
    for (const name of allNames) {
      const cat = nameCategory.get(name) || '未分类';
      if (!categories.has(cat)) categories.set(cat, []);
      const ref = nameRef.get(name);
      categories.get(cat)!.push({
        name,
        unit: nameUnit.get(name) || '',
        refMin: ref?.min,
        refMax: ref?.max,
      });
    }
    return categories;
  }, [filledIds, indMaps]);

  // All exam categories across selected reports
  const examCategories = useMemo(() => {
    if (filledIds.length < 2) return null;
    const cats = new Set<string>();
    for (const map of examMaps.values()) {
      for (const cat of map.keys()) cats.add(cat);
    }
    return cats.size > 0 ? [...cats] : null;
  }, [filledIds, examMaps]);

  const getDates = () => filledIds.map(id => sortedReports.find(r => r.id === id)?.date || '');

  const addSlot = () => {
    if (selectedIds.length < MAX_REPORTS) {
      setSelectedIds([...selectedIds, '']);
    }
  };

  const removeSlot = (idx: number) => {
    if (selectedIds.length <= 2) return;
    setSelectedIds(selectedIds.filter((_, i) => i !== idx));
  };

  const updateSlot = (idx: number, value: string) => {
    setSelectedIds(prev => {
      const next = [...prev];
      next[idx] = value;
      return next;
    });
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>;
  }

  if (reports.length < 2) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center">
        <GitCompareArrows className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-700 mb-2">需要至少两份报告</h2>
        <p className="text-gray-500">上传多份报告后，可以在这里逐项对比</p>
      </div>
    );
  }

  const dates = getDates();

  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">报告对比</h2>

      {/* Selectors */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-8">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-gray-600">选择要对比的报告（最多 {MAX_REPORTS} 份）</p>
          {selectedIds.length < MAX_REPORTS && (
            <button
              onClick={addSlot}
              className="flex items-center gap-1 px-3 py-1.5 text-xs bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              <Plus className="w-3 h-3" /> 添加报告
            </button>
          )}
        </div>
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${selectedIds.length}, 1fr)` }}>
          {selectedIds.map((id, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <select
                value={id}
                onChange={e => updateSlot(idx, e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">报告 {idx + 1}...</option>
                {sortedReports.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.date} - {r.institution || r.fileName}
                  </option>
                ))}
              </select>
              {selectedIds.length > 2 && (
                <button
                  onClick={() => removeSlot(idx)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Comparison table */}
      {comparison && (
        <div className="space-y-6">
          {[...comparison.entries()].map(([category, rows]) => (
            <div key={category} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
                <h3 className="font-medium text-gray-700">{category}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap sticky left-0 bg-white z-10">指标</th>
                      {filledIds.map((id, idx) => (
                        <th key={id} className="px-4 py-3 text-center font-medium text-gray-500 whitespace-nowrap">
                          {dates[idx]}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-center font-medium text-gray-500 whitespace-nowrap">趋势</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">参考范围</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(row => {
                      const values = filledIds.map(id => indMaps.get(id)?.get(row.name));
                      // Compute change between first and last filled value
                      const filledValues = values.filter(v => v !== undefined);
                      let change: number | undefined;
                      if (filledValues.length >= 2) {
                        const first = filledValues[0]!.value;
                        const last = filledValues[filledValues.length - 1]!.value;
                        if (first !== 0) change = ((last - first) / first) * 100;
                      }

                      return (
                        <tr key={row.name} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-700 whitespace-nowrap sticky left-0 bg-white z-10">
                            <IndicatorName name={row.name} />
                          </td>
                          {values.map((ind, idx) => (
                            <td
                              key={filledIds[idx]}
                              className={`px-4 py-3 text-center whitespace-nowrap ${
                                ind?.status === 'high' ? 'text-red-600' :
                                ind?.status === 'low' ? 'text-blue-600' : 'text-gray-800'
                              }`}
                            >
                              {ind ? (
                                <>
                                  {ind.value}
                                  {ind.status === 'high' && ' ↑'}
                                  {ind.status === 'low' && ' ↓'}
                                  <span className="text-gray-400 ml-0.5 text-xs">{row.unit}</span>
                                </>
                              ) : '-'}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            {change !== undefined ? (
                              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                                Math.abs(change) < 3
                                  ? 'bg-gray-100 text-gray-600'
                                  : change > 0
                                  ? 'bg-red-100 text-red-600'
                                  : 'bg-green-100 text-green-600'
                              }`}>
                                {Math.abs(change) < 3 ? (
                                  <><Minus className="w-3 h-3" /> 持平</>
                                ) : change > 0 ? (
                                  <><ArrowUp className="w-3 h-3" /> +{change.toFixed(1)}%</>
                                ) : (
                                  <><ArrowDown className="w-3 h-3" /> {change.toFixed(1)}%</>
                                )}
                              </span>
                            ) : '-'}
                          </td>
                          <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                            {row.refMin !== undefined && row.refMax !== undefined
                              ? `${row.refMin} - ${row.refMax} ${row.unit}`
                              : '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Examination comparison */}
      {examCategories && examCategories.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mt-6">
          <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
            <h3 className="font-medium text-gray-700 flex items-center gap-2">
              <Stethoscope className="w-4 h-4" /> 检查项目对比
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap sticky left-0 bg-white z-10">检查项目</th>
                  {filledIds.map((id, idx) => (
                    <th key={id} className="px-4 py-3 text-center font-medium text-gray-500 whitespace-nowrap">
                      {dates[idx]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {examCategories.map(cat => {
                  const exams = filledIds.map(id => examMaps.get(id)?.get(cat));
                  return (
                    <tr key={cat} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-700 whitespace-nowrap sticky left-0 bg-white z-10">{cat}</td>
                      {exams.map((exam, idx) => (
                        <td key={filledIds[idx]} className="px-4 py-3 text-center">
                          {exam ? (
                            <div>
                              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                                exam.status === 'abnormal' ? 'bg-red-100 text-red-600' :
                                exam.status === 'normal' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
                              }`}>
                                {exam.status === 'abnormal' ? '异常' : exam.status === 'normal' ? '正常' : '待定'}
                              </span>
                              <p className="text-xs text-gray-400 mt-1 line-clamp-1">{exam.conclusion || exam.finding}</p>
                            </div>
                          ) : '-'}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
