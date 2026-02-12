import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Mail, 
  FileText, 
  FolderOpen, 
  ClipboardList, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: 'ダッシュボード' },
  { path: '/email', icon: Mail, label: 'メール送信' },
  { path: '/form-bot', icon: FileText, label: 'フォーム送信' },
  { path: '/templates', icon: FolderOpen, label: 'テンプレート' },
  { path: '/logs', icon: ClipboardList, label: 'ログ' },
  { path: '/settings', icon: Settings, label: '設定' },
]

export default function Sidebar({ isOpen, setIsOpen }) {
  return (
    <aside 
      className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-50 flex flex-col ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
        {isOpen && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-800">AutoMailer</span>
          </div>
        )}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-primary-50 text-primary-600 font-medium' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <item.icon size={20} />
            {isOpen && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      {isOpen && (
        <div className="p-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">
            Version 1.0.0
          </p>
        </div>
      )}
    </aside>
  )
}
