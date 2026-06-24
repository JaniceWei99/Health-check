import { useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ReferenceArea, ResponsiveContainer, Dot,
} from 'recharts';
import { TrendingUp, CheckCircle2 } from 'lucide-react';
import { useAllData } from '../hooks/useDB';
import { analyzeAllTrends } from '../lib/trend-analyzer';
import type { TrendInfo } from '../types';
import IndicatorName from '../components/IndicatorName';

function TrendChart({ trend }: { trend: TrendInfo }) {
  const data = trend.values.map(v => ({
    date: v.date,
    value: v.value,
    status: v.status,
  }));

  const hasRef = trend.refMin !== undefined && trend.refMax !== undefined;

  const allValues = data.map(d => d.value);
  if (hasRef) {
    allValues.push(trend.refMin!, trend.refMax!);
  }
  const yMin = Math.min(...allValues) * 0.9;
  const yMax = Math.max(...allValues) * 1.1;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#999' }} />
        <YAxis domain={[yMin, yMax]} tick={{ fontSize: 12, fill: '#999' }} />
        <Tooltip
          formatter={(value) => [`${value} ${trend.unit}`, trend.indicatorName]}
          labelStyle={{ color: '#666' }}
        />
        {hasRef && (
          <ReferenceArea
            y1={trend.refMin}
            y2={trend.refMax}
            fill="#10b981"
            fillOpacity={0.08}
          />
        )}
        {hasRef && <ReferenceLine y={trend.refMax} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.5} />}
        {hasRef && <ReferenceLine y={trend.refMin} stroke="#3b82f6" strokeDasharray="4 4" strokeOpacity={0.5} />}
        <Line
          type="monotone"
          dataKey="value"
          stroke="#6366f1"
          strokeWidth={2}
          dot={(props: Record<string, unknown>) => {
            const cx = (props.cx as number) ?? 0;
            const cy = (props.cy as number) ?? 0;
            const payload = props.payload as { status: string } | undefined;
            return (
              <Dot
                key={`${cx}-${cy}`}
                cx={cx}
                cy={cy}
                r={5}
                fill={payload?.status !== 'normal' ? '#ef4444' : '#10b981'}
                stroke="white"
                strokeWidth={2}
              />
            );
          }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

const TYPE_BADGE: Record<string, { class: string; text: string }> = {
  worsening:           { class: 'bg-red-100 text-red-700', text: '恶化' },
  new_abnormal:        { class: 'bg-orange-100 text-orange-700', text: '新异常' },
  persistent_abnormal: { class: 'bg-red-100 text-red-700', text: '持续异常' },
  emerging:            { class: 'bg-amber-100 text-amber-700', text: '苗头' },
  improving:           { class: 'bg-blue-100 text-blue-700', text: '改善中' },
  recovered:           { class: 'bg-green-100 text-green-700', text: '已恢复' },
  stable:              { class: 'bg-gray-100 text-gray-600', text: '正常' },
};

export default function TrendsPage() {
  const { reports, indicators, loading } = useAllData();
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [showStable, setShowStable] = useState(true);

  const trends = useMemo(
    () => analyzeAllTrends(indicators, reports),
    [indicators, reports]
  );

  const categories = useMemo(() => {
    const cats = [...new Set(trends.map(t => t.category))];
    return ['全部', ...cats.sort()];
  }, [trends]);

  const filtered = useMemo(() => {
    let result = trends;
    if (selectedCategory !== '全部') {
      result = result.filter(t => t.category === selectedCategory);
    }
    if (!showStable) {
      result = result.filter(t => t.type !== 'stable');
    }
    return result;
  }, [trends, selectedCategory, showStable]);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400">加载中...</div>;
  }

  if (reports.length < 2) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center">
        <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-700 mb-2">需要至少两份报告</h2>
        <p className="text-gray-500">上传多份不同时间的体检报告后，才能查看指标趋势变化</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">趋势分析</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-500">
            <input
              type="checkbox"
              checked={showStable}
              onChange={e => setShowStable(e.target.checked)}
              className="rounded"
            />
            显示正常指标
          </label>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-300" />
          <p>所有指标都很正常！</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(trend => {
            const badge = TYPE_BADGE[trend.type] || TYPE_BADGE.stable;
            return (
              <div key={trend.indicatorName} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <IndicatorName name={trend.indicatorName} className="font-semibold text-gray-800" />
                    <span className={`text-xs px-2 py-0.5 rounded-full ${badge.class}`}>
                      {badge.text}
                    </span>
                    <span className="text-xs text-gray-400">{trend.category}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {trend.label}
                  </div>
                </div>
                <TrendChart trend={trend} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
