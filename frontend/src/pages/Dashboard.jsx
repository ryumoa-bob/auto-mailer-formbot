import { useState, useEffect } from 'react'
import { 
  Mail, 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import { logAPI, emailAPI, formBotAPI } from '../services/api'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSent: 0,
    successRate: 0,
    todaySent: 0,
    pending: 0
  })
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [logsRes] = await Promise.all([
        logAPI.getAll({ limit: 5 }),
      ])
      setRecentLogs(logsRes.data.logs || [])
      
      // Calculate stats from logs
      const logs = logsRes.data.logs || []
      const successful = logs.filter(l => l.status === 'success').length
      setStats({
        totalSent: logsRes.data.total || 0,
        successRate: logsRes.data.total > 0 ? Math.round((successful / logsRes.data.total) * 100) : 0,
        todaySent: logs.filter(l => {
          const today = new Date().toDateString()
          return new Date(l.created_at).toDateString() === today
        }).length,
        pending: 0
      })
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: '累計送信数',
      value: stats.totalSent,
      icon: Mail,
      color: 'bg-blue-500',
      trend: '+12%',
      trendUp: true
    },
    {
      title: '今日',
      value: stats.todaySent,
      icon: Clock,
      color: 'bg-green-500',
      trend: '+5',
      trendUp: true
    },
    {
      title: '成功率',
      value: `${stats.successRate}%`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      trend: '+2%',
      trendUp: true
    },
    {
      title: '失敗',
      value: stats.totalSent - (stats.successRate / 100 * stats.totalSent),
      icon: XCircle,
      color: 'bg-red-500',
      trend: '-3%',
      trendUp: false
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">ダッシュボード</h1>
          <p className="text-gray-500">Overview of your automation activities</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="card p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1">
              {stat.trendUp ? (
                <ArrowUpRight className="w-4 h-4 text-green-500" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-red-500" />
              )}
              <span className={`text-sm font-medium ${stat.trendUp ? 'text-green-500' : 'text-red-500'}`}>
                {stat.trend}
              </span>
              <span className="text-sm text-gray-400">vs last week</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">最近のアクティビティ</h2>
            <a href="/logs" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              すべて見る →
            </a>
          </div>
        </div>
        <div className="divide-y divide-gray-100">
          {recentLogs.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>まだアクティビティがありません</p>
            </div>
          ) : (
            recentLogs.map((log) => (
              <div key={log.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  {log.status === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  <div>
                    <p className="font-medium text-gray-800">
                      {log.type === 'email' ? 'メール送信' : 'フォーム送信'}
                    </p>
                    <p className="text-sm text-gray-500 truncate max-w-md">
                      {log.target}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {format(new Date(log.created_at), 'MM月dd日 HH:mm', { locale: ja })}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    log.status === 'success' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {log.status === 'success' ? '成功' : '失敗'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <a href="/email" className="card p-6 hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">メール送信</h3>
              <p className="text-sm text-gray-500">テンプレートを使ってメールを一括送信</p>
            </div>
          </div>
        </a>
        <a href="/form-bot" className="card p-6 hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors">
              <FileText className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">フォーム送信</h3>
              <p className="text-sm text-gray-500">企業サイトの問い合わせフォームに自動入力</p>
            </div>
          </div>
        </a>
      </div>
    </div>
  )
}
