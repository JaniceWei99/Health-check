import { useState, useMemo } from 'react';
import { GitCompareArrows, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { useAllData } from '../hooks/useDB';

export default function ComparePage() {
  const { reports, indicators, loading } = useAllData();
  const [reportA, setReportA] = useState('');
  const [reportB, setReportB] = useState('');

  const sortedReports = useMemo(
    () => [...reports].sort((a, b) => a.date.localeCompare(b.date)),
    [reports]
  );

  const comparison = useMemo(() => {
    if (!reportA || !reportB) return null;

    const indA = indicators.filter(i => i.reportId === reportA);
    const indB = indicators.filter(i => i.reportId === reportB);

    const namesA = new Map(indA.map(i => [i.name, i]));
    const namesB = new Map(indB.map(i => [i.name, i]));
    const allNames = [...new Set([...namesA.keys(), ...namesB.keys()])];

    const categories = new Map<string, typeof rows>();
    type Row = {
      name: string;
      valueA?: number;
      valueB?: number;
      statusA?: string;
      statusB?: string;
      unit: string;
      refMin?: number;
      refMax?: number;
      change?: number;
    };
    const rows: Row[] = [];

    for (const name of allNames) {
      const a = namesA.get(name);
      const b = namesB.get(name);
      const row: Row = {
        name,
        valueA: a?.value,
        valueB: b?.value,
        statusA: a?.status,
        statusB: b?.status,
        unit: a?.unit || b?.unit || '',
        refMin: a?.refMin ?? b?.refMin,
        refMax: a?.refMax ?? b?.refMax,
      };
      if (a && b) {
        row.change = ((b.value - a.value) / a.value) * 100;
      }

      const cat = a?.category || b?.category || '未分类';
      if (!categories.has(cat)) categories.set(cat, []);
      categories.get(cat)!.push(row);
    }

    return categories;
  }, [reportA, reportB, indicators]);

  const dateA = sortedReports.find(r => r.id === reportA)?.date || '';
  const dateB = sortedReports.find(r => r.id === reportB)?.date || '';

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

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">报告对比</h2>

      {/* Selector */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">基准报告（较早）</label>
          <select
            value={reportA}
            onChange={e => setReportA(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">选择报告...</option>
            {sortedReports.map(r => (
              <option key={r.id} value={r.id}>
                {r.date} - {r.institution || r.fileName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">对比报告（较新）</label>
          <select
            value={reportB}
            onChange={e => setReportB(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">选择报告...</option>
            {sortedReports.map(r => (
              <option key={r.id} value={r.id}>
                {r.date} - {r.institution || r.fileName}
              </option>
            ))}
          </select>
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
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-5 py-3 text-left font-medium text-gray-500">指标</th>
                    <th className="px-5 py-3 text-center font-medium text-gray-500">{dateA}</th>
                    <th className="px-5 py-3 text-center font-medium text-gray-500">{dateB}</th>
                    <th className="px-5 py-3 text-center font-medium text-gray-500">变化</th>
                    <th className="px-5 py-3 text-left font-medium text-gray-500">参考范围</th>
                  </tr>
                </thead>
                <tbody>
                  {rows!.map(row => (
                    <tr key={row.name} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-gray-700">{row.name}</td>
                      <td className={`px-5 py-3 text-center ${
                        row.statusA === 'high' ? 'text-red-600' :
                        row.statusA === 'low' ? 'text-blue-600' : 'text-gray-800'
                      }`}>
                        {row.valueA !== undefined ? `${row.valueA} ${row.unit}` : '-'}
                      </td>
                      <td className={`px-5 py-3 text-center ${
                        row.statusB === 'high' ? 'text-red-600' :
                        row.statusB === 'low' ? 'text-blue-600' : 'text-gray-800'
                      }`}>
                        {row.valueB !== undefined ? `${row.valueB} ${row.unit}` : '-'}
                      </td>
                      <td className="px-5 py-3 text-center">
                        {row.change !== undefined ? (
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                            Math.abs(row.change) < 3
                              ? 'bg-gray-100 text-gray-600'
                              : row.change > 0
                              ? 'bg-red-100 text-red-600'
                              : 'bg-green-100 text-green-600'
                          }`}>
                            {Math.abs(row.change) < 3 ? (
                              <><Minus className="w-3 h-3" /> 持平</>
                            ) : row.change > 0 ? (
                              <><ArrowUp className="w-3 h-3" /> +{row.change.toFixed(1)}%</>
                            ) : (
                              <><ArrowDown className="w-3 h-3" /> {row.change.toFixed(1)}%</>
                            )}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="px-5 py-3 text-gray-400 text-xs">
                        {row.refMin !== undefined && row.refMax !== undefined
                          ? `${row.refMin} - ${row.refMax} ${row.unit}`
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
