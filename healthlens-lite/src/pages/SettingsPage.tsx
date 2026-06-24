import { useState } from 'react';
import { Download, Upload, Trash2, Database, AlertTriangle } from 'lucide-react';
import { exportAllData, importData, clearAllData } from '../lib/db';
import { useReports } from '../hooks/useDB';

export default function SettingsPage() {
  const { reports, refresh } = useReports();
  const [importing, setImporting] = useState(false);

  const handleExport = async () => {
    const data = await exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healthlens-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data.reports || !data.indicators) {
        alert('无效的备份文件格式');
        return;
      }
      if (!confirm(`将导入 ${data.reports.length} 份报告和 ${data.indicators.length} 条指标数据。\n注意：这将覆盖当前所有数据！`)) {
        return;
      }
      await importData(data);
      refresh();
      alert('导入成功！');
    } catch {
      alert('导入失败，请检查文件格式');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handleClear = async () => {
    if (!confirm('确定要清空所有数据吗？此操作不可撤销！')) return;
    if (!confirm('再次确认：所有报告和指标数据将被永久删除。')) return;
    await clearAllData();
    refresh();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">设置</h2>

      {/* Data stats */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Database className="w-5 h-5 text-indigo-500" />
          <h3 className="font-medium text-gray-700">数据概况</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-gray-500">报告数量</p>
            <p className="text-xl font-bold text-gray-800">{reports.length}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-gray-500">存储位置</p>
            <p className="text-sm font-medium text-gray-800 mt-1">浏览器本地 (IndexedDB)</p>
          </div>
        </div>
      </div>

      {/* Export */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-gray-700 flex items-center gap-2">
              <Download className="w-4 h-4" /> 导出数据
            </h3>
            <p className="text-sm text-gray-400 mt-1">将所有报告和指标数据导出为 JSON 文件，可用于备份或迁移</p>
          </div>
          <button
            onClick={handleExport}
            disabled={reports.length === 0}
            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            导出备份
          </button>
        </div>
      </div>

      {/* Import */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-gray-700 flex items-center gap-2">
              <Upload className="w-4 h-4" /> 导入数据
            </h3>
            <p className="text-sm text-gray-400 mt-1">从 JSON 备份文件恢复数据（将覆盖当前数据）</p>
          </div>
          <label className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-lg hover:bg-gray-50 cursor-pointer">
            {importing ? '导入中...' : '选择文件'}
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
              disabled={importing}
            />
          </label>
        </div>
      </div>

      {/* Clear */}
      <div className="bg-white rounded-xl border border-red-200 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-red-600 flex items-center gap-2">
              <Trash2 className="w-4 h-4" /> 清空所有数据
            </h3>
            <p className="text-sm text-gray-400 mt-1">永久删除所有报告和指标数据，此操作不可撤销</p>
          </div>
          <button
            onClick={handleClear}
            disabled={reports.length === 0}
            className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50"
          >
            清空数据
          </button>
        </div>
      </div>

      {/* Privacy notice */}
      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-700">
          <p className="font-medium mb-1">隐私说明</p>
          <p>所有数据仅存储在你的浏览器本地 (IndexedDB)，不会上传到任何服务器。清除浏览器数据可能会导致数据丢失，建议定期导出备份。</p>
        </div>
      </div>
    </div>
  );
}
