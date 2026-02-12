import { useState } from 'react'
import { 
  Mail, 
  Send, 
  Upload, 
  FileSpreadsheet, 
  Users, 
  Clock,
  Play,
  Pause,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import Papa from 'papaparse'
import { emailAPI, csvAPI } from '../services/api'

export default function EmailSender() {
  const [activeTab, setActiveTab] = useState('single') // single, bulk
  const [formData, setFormData] = useState({
    to: '',
    subject: '',
    body: '',
    templateId: ''
  })
  const [bulkData, setBulkData] = useState({
    csvFile: null,
    csvData: [],
    templateId: '',
    subject: '',
    columnMapping: {
      to: '',
      subject: '',
      body: ''
    }
  })
  const [sending, setSending] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, status: '' })
  const [result, setResult] = useState(null)

  const handleSingleSend = async () => {
    if (!formData.to || !formData.subject) {
      alert('必須項目を入力してください')
      return
    }

    setSending(true)
    setProgress({ current: 0, total: 1, status: '送信中...' })

    try {
      const res = await emailAPI.send(formData)
      setProgress({ current: 1, total: 1, status: '完了' })
      setResult({ success: true, message: 'メールを送信しました' })
      setFormData({ to: '', subject: '', body: '', templateId: '' })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || '送信に失敗しました' })
    } finally {
      setSending(false)
      setTimeout(() => setResult(null, 5000))
    }
  }

  const handleCSVUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        setBulkData(prev => ({
          ...prev,
          csvFile: file,
          csvData: results.data
        }))
      }
    })
  }

  const handleBulkSend = async () => {
    if (!bulkData.csvData.length || !bulkData.templateId) {
      alert('CSVファイルとテンプレートを選択してください')
      return
    }

    setSending(true)
    setProgress({ current: 0, total: bulkData.csvData.length, status: '準備中...' })

    try {
      const res = await emailAPI.sendBulk({
        csvData: bulkData.csvData,
        templateId: bulkData.templateId,
        columnMapping: bulkData.columnMapping
      })

      setProgress({ current: res.data.sent, total: bulkData.csvData.length, status: '完了' })
      setResult({ success: true, message: `${res.data.sent}件中${res.data.success}件の送信を開始しました` })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || '送信に失敗しました' })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">メール送信</h1>
        <p className="text-gray-500">Send emails individually or in bulk</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('single')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'single'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          単体送信
        </button>
        <button
          onClick={() => setActiveTab('bulk')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'bulk'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          一括送信
        </button>
      </div>

      {/* Result Alert */}
      {result && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${
          result.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {result.success ? <CheckCircle size={20} /> : <XCircle size={20} />}
          <p>{result.message}</p>
        </div>
      )}

      {/* Progress */}
      {sending && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
              <span className="font-medium">{progress.status}</span>
            </div>
            <span className="text-sm text-gray-500">
              {progress.current} / {progress.total}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Single Send Form */}
      {activeTab === 'single' && (
        <div className="card p-6 max-w-2xl">
          <div className="space-y-4">
            <div>
              <label className="label">送信先メールアドレス *</label>
              <input
                type="email"
                value={formData.to}
                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                placeholder="example@company.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="label">件名 *</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="メールの件名"
                className="input-field"
              />
            </div>

            <div>
              <label className="label">本文</label>
              <textarea
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="メールの内容..."
                rows={6}
                className="input-field resize-none"
              />
            </div>

            <button
              onClick={handleSingleSend}
              disabled={sending}
              className="btn-primary w-full"
            >
              <Send size={18} />
              送信
            </button>
          </div>
        </div>
      )}

      {/* Bulk Send Form */}
      {activeTab === 'bulk' && (
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-green-600" />
              CSVファイルをアップロード
            </h3>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                className="hidden"
                id="csv-upload"
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                <p className="text-gray-600 font-medium">クリックまたはドラッグ＆ドロップ</p>
                <p className="text-sm text-gray-400 mt-1">CSVファイル（.csv）のみ対応</p>
              </label>
            </div>

            {bulkData.csvData.length > 0 && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <p className="text-green-700 font-medium flex items-center gap-2">
                  <CheckCircle size={18} />
                  {bulkData.csvFile?.name} を読み込みました
                </p>
                <p className="text-sm text-green-600 mt-1">
                  {bulkData.csvData.length} 件のデータが検出されました
                </p>
              </div>
            )}
          </div>

          {bulkData.csvData.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                カラムマッピング
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="label">送信先カラム</label>
                  <select
                    value={bulkData.columnMapping.to}
                    onChange={(e) => setBulkData({
                      ...bulkData,
                      columnMapping: { ...bulkData.columnMapping, to: e.target.value }
                    })}
                    className="input-field"
                  >
                    <option value="">選択してください</option>
                    {Object.keys(bulkData.csvData[0] || {}).map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">件名カラム</label>
                  <select
                    value={bulkData.columnMapping.subject}
                    onChange={(e) => setBulkData({
                      ...bulkData,
                      columnMapping: { ...bulkData.columnMapping, subject: e.target.value }
                    })}
                    className="input-field"
                  >
                    <option value="">選択してください</option>
                    {Object.keys(bulkData.csvData[0] || {}).map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">本文カラム</label>
                  <select
                    value={bulkData.columnMapping.body}
                    onChange={(e) => setBulkData({
                      ...bulkData,
                      columnMapping: { ...bulkData.columnMapping, body: e.target.value }
                    })}
                    className="input-field"
                  >
                    <option value="">選択してください</option>
                    {Object.keys(bulkData.csvData[0] || {}).map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleBulkSend}
                disabled={sending}
                className="btn-primary w-full mt-6"
              >
                <Play size={18} />
                一括送信を開始
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
