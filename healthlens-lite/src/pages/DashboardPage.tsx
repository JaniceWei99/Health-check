import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  FileText,
  Upload,
  Eye,
  Stethoscope,
} from 'lucide-react';
import { useAllData } from '../hooks/useDB';
import { analyzeAllTrends } from '../lib/trend-analyzer';
import type { TrendInfo } from '../types';
import IndicatorName from '../components/IndicatorName';

const TYPE_CONFIG: Record<string, { color: string; bg: string; icon: typeof AlertTriangle; text: string }> = {
  worsening:           { color: 'text-red-600',    bg: 'bg-red-50 border-red-200',    icon: TrendingUp,    text: '恶化中' },
  new_abnormal:        { color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200', icon: AlertTriangle, text: '新异常' },
  persistent_abnormal: { color: 'text-red-500',    bg: 'bg-red-50 border-red-200',    icon: AlertTriangle, text: '持续异常' },
  emerging:            { color: 'text-amber-600',  bg: 'bg-amber-50 border-amber-200', icon: Eye,           text: '苗头关注' },
  improving:           { color: 'text-blue-600',   bg: 'bg-blue-50 border-blue-200',  icon: TrendingDown,  text: '改善中' },
  recovered:           { color: 'text-green-600',  bg: 'bg-green-50 border-green-200', icon: CheckCircle2,  text: '已恢复' },
  stable:              { color: 'text-gray-500',   bg: 'bg-gray-50 border-gray-200',  icon: CheckCircle2,  text: '正常' },
};

function TrendCard({ trend }: { trend: TrendInfo }) {
  const config = TYPE_CONFIG[trend.type] || TYPE_CONFIG.stable;
  const Icon = config.icon;
  const latest = trend.values[trend.values.length - 1];

  return (
    <div className={`p-4 rounded-lg border ${config.bg}`}>
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Icon className={`w-4 h-4 ${config.color}`} />
            <IndicatorName name={trend.indicatorName} className="font-medium text-gray-800" />
            <span className={`text-xs px-2 py-0.5 rounded-full ${config.color} bg-white/60`}>
              {config.text}
            </span>
          </div>
          <p className="text-sm text-gray-500">{trend.label}</p>
        </div>
        <div className="text-right">
          <p className={`text-lg font-semibold ${config.color}`}>
            {latest?.value}
          </p>
          <p className="text-xs text-gray-400">
            {trend.unit}
            {trend.refMin !== undefined && trend.refMax !== undefined &&
              ` (${trend.refMin}-${trend.refMax})`
            }
          </p>
        </div>
      </div>
      {trend.values.length > 1 && (
        <div className="mt-3 flex items-center gap-1 text-xs text-gray-400">
          {trend.values.map((v, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span>→</span>}
              <span className={v.status !== 'normal' ? 'text-red-500 font-medium' : ''}>{v.value}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { reports, indicators, examinations, loading } = useAllData();
  const navigate = useNavigate();

  const trends = useMemo(
    () => analyzeAllTrends(indicators, reports),
    [indicators, reports]
  );

  const abnormalCount = trends.filter(t => ['worsening', 'new_abnormal', 'persistent_abnormal'].includes(t.type)).length;
  const emergingCount = trends.filter(t => t.type === 'emerging').length;
  const improvedCount = trends.filter(t => ['improving', 'recovered'].includes(t.type)).length;

  // Get latest report's examinations
  const latestReportId = reports.length > 0 ? reports[0].id : '';
  const latestExams = examinations.filter(e => e.reportId === latestReportId);
  const abnormalExams = latestExams.filter(e => e.status === 'abnormal');
  const normalExams = latestExams.filter(e => e.status === 'normal');

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>;
  }

  if (reports.length === 0) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-700 mb-2">还没有体检报告</h2>
        <p className="text-gray-500 mb-6">上传你的体检报告 PDF，开始追踪健康趋势</p>
        <button
          onClick={() => navigate('/upload')}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 mx-auto"
        >
          <Upload className="w-4 h-4" /> 上传第一份报告
        </button>
      </div>
    );
  }

  const latestReport = reports[0];

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">健康概览</h2>

      {/* Summary cards */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">报告数量</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{reports.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-red-200 p-5">
          <p className="text-sm text-red-500">异常指标</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{abnormalCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-orange-200 p-5">
          <p className="text-sm text-orange-500">异常检查</p>
          <p className="text-3xl font-bold text-orange-600 mt-1">{abnormalExams.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-amber-200 p-5">
          <p className="text-sm text-amber-500">苗头关注</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">{emergingCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-green-200 p-5">
          <p className="text-sm text-green-500">改善/恢复</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{improvedCount}</p>
        </div>
      </div>

      {/* Latest report info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-8">
        <h3 className="font-medium text-gray-600 mb-2">最近一次体检</h3>
        <div className="flex items-center gap-6 text-sm text-gray-500">
          <span>日期：<strong className="text-gray-800">{latestReport.date}</strong></span>
          {latestReport.institution && <span>机构：<strong className="text-gray-800">{latestReport.institution}</strong></span>}
          <span>文件：{latestReport.fileName}</span>
        </div>
      </div>

      {/* Need attention */}
      {(abnormalCount > 0 || emergingCount > 0) && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">需要关注</h3>
          <div className="grid grid-cols-2 gap-3">
            {trends
              .filter(t => ['worsening', 'new_abnormal', 'persistent_abnormal', 'emerging'].includes(t.type))
              .map(trend => (
                <TrendCard key={trend.indicatorName} trend={trend} />
              ))
            }
          </div>
        </div>
      )}

      {/* Improved */}
      {improvedCount > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">好消息</h3>
          <div className="grid grid-cols-2 gap-3">
            {trends
              .filter(t => ['improving', 'recovered'].includes(t.type))
              .map(trend => (
                <TrendCard key={trend.indicatorName} trend={trend} />
              ))
            }
          </div>
        </div>
      )}

      {/* Examination findings */}
      {latestExams.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <Stethoscope className="w-5 h-5" /> 检查项目（最近一次）
          </h3>
          {abnormalExams.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mb-3">
              {abnormalExams.map(exam => (
                <div key={exam.id} className="p-4 rounded-lg border border-red-200 bg-red-50">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <span className="font-medium text-gray-800">{exam.category}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600">异常</span>
                  </div>
                  <p className="text-sm text-gray-600">{exam.conclusion || exam.finding}</p>
                </div>
              ))}
            </div>
          )}
          {normalExams.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {normalExams.map(exam => (
                <div key={exam.id} className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-100 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-gray-700">{exam.category}</span>
                  <span className="ml-auto text-xs text-green-500">正常</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* All stable */}
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-4">正常指标</h3>
        <div className="grid grid-cols-3 gap-2">
          {trends
            .filter(t => t.type === 'stable')
            .map(trend => (
              <div key={trend.indicatorName} className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-100 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <IndicatorName name={trend.indicatorName} className="text-gray-700" />
                <span className="ml-auto text-gray-400">
                  {trend.values[trend.values.length - 1]?.value} {trend.unit}
                </span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}
