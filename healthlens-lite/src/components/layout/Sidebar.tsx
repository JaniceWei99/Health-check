import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  FileText,
  TrendingUp,
  GitCompareArrows,
  Settings,
  Heart,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/upload', icon: Upload, label: '上传报告' },
  { to: '/reports', icon: FileText, label: '报告列表' },
  { to: '/trends', icon: TrendingUp, label: '趋势分析' },
  { to: '/compare', icon: GitCompareArrows, label: '报告对比' },
  { to: '/settings', icon: Settings, label: '设置' },
];

export default function Sidebar() {
  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col min-h-screen">
      <div className="p-5 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-rose-500" />
          <div>
            <h1 className="text-base font-bold text-gray-800">体检纵览 Lite</h1>
            <p className="text-xs text-gray-400">HealthLens Lite</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 py-4">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'text-indigo-600 bg-indigo-50 border-r-2 border-indigo-600 font-medium'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-200 text-xs text-gray-400">
        数据仅存储在本地浏览器
      </div>
    </aside>
  );
}
