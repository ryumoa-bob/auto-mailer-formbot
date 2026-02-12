import { useState, useEffect } from 'react'
import { 
  ClipboardList, 
  Search, 
  Filter, 
  Download,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Mail,
  FileText
} from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { logAPI } from '../services/api'

export default function Logs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all') // all, success, failed
  const [typeFilter, setTypeFilter] = useState('all') // all, email, form
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0
  })

  useEffect(() => {
    fetchLogs()
  }, [pagination.page, filter, typeFilter])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const res = await logAPI.getAll({
        page: pagination.page,
        limit: pagination.limit,
        status: filter !== 'all' ? filter : undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        search: searchQuery || undefined
      })
      setLogs(res.data.logs || [])
      setPagination(prev => ({ ...prev, total: res.data.total || 0 }))
    } catch (error) {
      console.error('Failed to fetch logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchLogs()
  }

  const handleClearLogs = async () => {
    if (!confirm('すべてのログを削除しますか？')) return

    try {
      await logAPI.clear()
      fetchLogs()
    } catch (error) {
      alert('ログの削除に失敗しました')
    }
  }

  const handleExport = async () => {
    try {
      const res = await logAPI.export({ 
        status: filter !== 'all' ? filter : undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined 
      })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `logs-${format(new Date(), 'yyyy-MM-dd')}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      alert('エクスポートに失敗しました')
    }
  }

  const totalPages = Math.ceil(pagination.total / pagination.limit)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">ログ</h1>
          <p className="text-gray-500">View and manage your send logs</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExport} className="btn-secondary">
            <Download size={18} />
            エクスポート
          </button>
          <button onClick={handleClearLogs} className="btn-danger">
            <Trash2 size={18} />
            ログ削除
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="検索..."
              className="input-field pl-10"
            />
          </form>
          
          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setPagination(prev => ({ ...prev, page: 1 }))
              }}
              className="input-field w-auto"
            >
              <option value="all">すべての結果</option>
              <option value="success">成功</option>
              <option value="failed">失敗</option>
            </select>
            
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value)
                setPagination(prev => ({ ...prev, page: 1 }))
              }}
              className="input-field w-auto"
            >
              <option value="all">すべてのタイプ</option>
              <option value="email">メール</option>
              <option value="form">フォーム</option>
            </select>

            <button
              onClick={fetchLogs}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">ログがありません</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ステータス
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    タイプ
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    対象
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    メッセージ
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    日時
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      {log.status === 'success' ? (
                        <span className="inline-flex items-center gap-1 text-green-600 text-sm">
                          <CheckCircle size={14} />
                          成功
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-600 text-sm">
                          <XCircle size={14} />
                          失敗
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {log.type === 'email' ? (
                        <span className="inline-flex items-center gap-1 text-blue-600 text-sm">
                          <Mail size={14} />
                          メール
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-purple-600 text-sm">
                          <FileText size={14} />
                          フォーム
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-800 truncate max-w-xs" title={log.target}>
                        {log.target}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-500 truncate max-w-sm" title={log.message}>
                        {log.message || '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm text-gray-500">
                        {format(new Date(log.created_at), 'yyyy/MM/dd HH:mm:ss', { locale: ja })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {logs.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} / {pagination.total} 件
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="px-3 py-1 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                前へ
              </button>
              <span className="px-3 py-1 text-sm">
                {pagination.page} / {totalPages}
              </span>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page >= totalPages}
                className="px-3 py-1 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                次へ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
