import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Trash2, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Stethoscope } from 'lucide-react';
import { useAllData } from '../hooks/useDB';
import { deleteReport } from '../lib/db';
import type { Report, Indicator, Examination } from '../types';
import IndicatorName from '../components/IndicatorName';

function ReportCard({
  report,
  indicators,
  examinations,
  onDelete,
}: {
  report: Report;
  indicators: Indicator[];
  examinations: Examination[];
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();
  const abnormal = indicators.filter(i => i.status !== 'normal');
  const abnormalExams = examinations.filter(e => e.status === 'abnormal');
  const categories = [...new Set(indicators.map(i => i.category))];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div
        className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <FileText className="w-5 h-5 text-indigo-500" />
          <div>
            <p className="font-medium text-gray-800">{report.date}</p>
            <p className="text-sm text-gray-400">
              {report.institution || '未知机构'} · {report.fileName} · {indicators.length} 项指标
              {examinations.length > 0 && ` · ${examinations.length} 项检查`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {(abnormal.length > 0 || abnormalExams.length > 0) && (
            <span className="flex items-center gap-1 text-sm text-red-500">
              <AlertTriangle className="w-4 h-4" /> {abnormal.length + abnormalExams.length} 项异常
            </span>
          )}
          {abnormal.length === 0 && abnormalExams.length === 0 && (indicators.length > 0 || examinations.length > 0) && (
            <span className="flex items-center gap-1 text-sm text-green-500">
              <CheckCircle2 className="w-4 h-4" /> 全部正常
            </span>
          )}
          <button
            onClick={e => { e.stopPropagation(); onDelete(); }}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-5">
          {categories.map(cat => {
            const catIndicators = indicators.filter(i => i.category === cat);
            return (
              <div key={cat} className="mb-4 last:mb-0">
                <h4 className="text-sm font-medium text-gray-500 mb-2">{cat}</h4>
                <div className="grid grid-cols-3 gap-2">
                  {catIndicators.map(ind => (
                    <div
                      key={ind.id}
                      className={`p-2.5 rounded-lg border text-sm ${
                        ind.status === 'high'
                          ? 'border-red-200 bg-red-50'
                          : ind.status === 'low'
                          ? 'border-blue-200 bg-blue-50'
                          : 'border-gray-100 bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <IndicatorName name={ind.name} className="text-gray-700" />
                        <span className={`font-medium ${
                          ind.status === 'high' ? 'text-red-600' :
                          ind.status === 'low' ? 'text-blue-600' : 'text-gray-800'
                        }`}>
                          {ind.value}
                          {ind.status === 'high' && ' ↑'}
                          {ind.status === 'low' && ' ↓'}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {ind.unit}
                        {ind.refMin !== undefined && ind.refMax !== undefined && ` (${ind.refMin}-${ind.refMax})`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {/* Examination findings */}
          {examinations.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-500 mb-2 flex items-center gap-1">
                <Stethoscope className="w-3.5 h-3.5" /> 检查项目
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {examinations.map(exam => (
                  <div
                    key={exam.id}
                    className={`p-2.5 rounded-lg border text-sm ${
                      exam.status === 'abnormal'
                        ? 'border-red-200 bg-red-50'
                        : exam.status === 'normal'
                        ? 'border-gray-100 bg-gray-50'
                        : 'border-amber-200 bg-amber-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-700">{exam.category}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                        exam.status === 'abnormal'
                          ? 'bg-red-100 text-red-600'
                          : exam.status === 'normal'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-amber-100 text-amber-600'
                      }`}>
                        {exam.status === 'abnormal' ? '异常' : exam.status === 'normal' ? '正常' : '待定'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">{exam.conclusion || exam.finding}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => navigate(`/trends`)}
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-700"
          >
            查看趋势分析 →
          </button>
        </div>
      )}
    </div>
  );
}

export default function ReportsPage() {
  const { reports, indicators, examinations, loading, refresh } = useAllData();

  const handleDelete = async (reportId: string) => {
    if (!confirm('确定删除该报告及其所有指标数据？此操作不可撤销。')) return;
    await deleteReport(reportId);
    refresh();
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        报告列表
        <span className="text-sm font-normal text-gray-400 ml-2">共 {reports.length} 份</span>
      </h2>

      {reports.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>还没有报告，去上传一份吧</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(report => (
            <ReportCard
              key={report.id}
              report={report}
              indicators={indicators.filter(i => i.reportId === report.id)}
              examinations={examinations.filter(e => e.reportId === report.id)}
              onDelete={() => handleDelete(report.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
