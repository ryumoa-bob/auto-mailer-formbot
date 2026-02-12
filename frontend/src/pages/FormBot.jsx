import { useState } from 'react'
import { 
  Globe, 
  Send, 
  Upload, 
  FileSpreadsheet, 
  Play, 
  Pause,
  CheckCircle,
  XCircle,
  AlertCircle,
  Settings,
  RefreshCw
} from 'lucide-react'
import Papa from 'papaparse'
import { formBotAPI, csvAPI } from '../services/api'

export default function FormBot() {
  const [formUrl, setFormUrl] = useState('')
  const [formFields, setFormFields] = useState([])
  const [detectedFields, setDetectedFields] = useState([])
  const [bulkData, setBulkData] = useState({
    csvFile: null,
    csvData: [],
    columnMapping: {}
  })
  const [options, setOptions] = useState({
    humanDelay: true,
    minDelay: 2000,
    maxDelay: 5000,
    saveLog: true
  })
  const [sending, setSending] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, status: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchFormFields = async () => {
    if (!formUrl) {
      alert('フォームURLを入力してください')
      return
    }

    setLoading(true)
    try {
      const res = await formBotAPI.getFormFields(formUrl)
      setDetectedFields(res.data.fields || [])
      setFormFields(res.data.fields.map(f => ({
        ...f,
        value: ''
      })))
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || 'フォームの解析に失敗しました' })
    } finally {
      setLoading(false)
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

  const handleSingleSubmit = async () => {
    const filledFields = formFields
      .filter(f => f.value)
      .reduce((acc, f) => ({ ...acc, [f.name]: f.value }), {})

    if (Object.keys(filledFields).length === 0) {
      alert('最低1つのフィールドを入力してください')
      return
    }

    setSending(true)
    setProgress({ current: 0, total: 1, status: '送信中...' })

    try {
      const res = await formBotAPI.submit({
        url: formUrl,
        fields: filledFields,
        options
      })
      setProgress({ current: 1, total: 1, status: '完了' })
      setResult({ success: true, message: 'フォームを送信しました' })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || '送信に失敗しました' })
    } finally {
      setSending(false)
    }
  }

  const handleBulkSubmit = async () => {
    if (!bulkData.csvData.length || !bulkData.csvFile) {
      alert('CSVファイルをアップロードしてください')
      return
    }

    setSending(true)
    setProgress({ current: 0, total: bulkData.csvData.length, status: '準備中...' })

    try {
      const res = await formBotAPI.submitBulk({
        url: formUrl,
        csvData: bulkData.csvData,
        columnMapping: bulkData.columnMapping,
        options
      })

      setProgress({ current: res.data.processed, total: bulkData.csvData.length, status: '完了' })
      setResult({ 
        success: true, 
        message: `${res.data.processed}件中${res.data.success}件の送信が完了しました` 
      })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || '一括送信に失敗しました' })
    } finally {
      setSending(false)
    }
  }

  const updateFieldValue = (fieldName, value) => {
    setFormFields(prev => prev.map(f => 
      f.name === fieldName ? { ...f, value } : f
    ))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">フォーム自動送信</h1>
        <p className="text-gray-500">Automate form submissions on company websites</p>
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

      {/* Form URL */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-blue-600" />
          対象フォームURL
        </h3>
        
        <div className="flex gap-3">
          <input
            type="url"
            value={formUrl}
            onChange={(e) => setFormUrl(e.target.value)}
            placeholder="https://example.com/contact"
            className="input-field flex-1"
          />
          <button
            onClick={fetchFormFields}
            disabled={loading}
            className="btn-secondary flex items-center gap-2"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            解析
          </button>
        </div>
      </div>

      {/* Detected Fields */}
      {detectedFields.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-purple-600" />
            検出されたフィールド
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {formFields.map((field) => (
              <div key={field.name}>
                <label className="label">
                  {field.label || field.name}
                  <span className="text-xs text-gray-400 ml-2">({field.type})</span>
                </label>
                <input
                  type={field.type === 'email' ? 'email' : 'text'}
                  value={field.value}
                  onChange={(e) => updateFieldValue(field.name, e.target.value)}
                  placeholder={field.placeholder || ''}
                  className="input-field"
                />
              </div>
            ))}
          </div>

          <button
            onClick={handleSingleSubmit}
            disabled={sending}
            className="btn-primary w-full mt-6"
          >
            <Send size={18} />
            フォームを送信
          </button>
        </div>
      )}

      {/* Bulk Submit */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-green-600" />
          一括送信（CSV連携）
        </h3>
        
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-500 transition-colors cursor-pointer mb-4">
          <input
            type="file"
            accept=".csv"
            onChange={handleCSVUpload}
            className="hidden"
            id="csv-upload-bulk"
          />
          <label htmlFor="csv-upload-bulk" className="cursor-pointer">
            <Upload className="w-10 h-10 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600 font-medium">CSVファイルをアップロード</p>
            <p className="text-sm text-gray-400 mt-1">企業名、メールアドレス、メッセージなどを含むCSV</p>
          </label>
        </div>

        {bulkData.csvData.length > 0 && (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-green-700 font-medium flex items-center gap-2">
                <CheckCircle size={18} />
                {bulkData.csvFile?.name} を読み込みました（{bulkData.csvData.length}件）
              </p>
            </div>

            {/* Options */}
            <div className="border-t border-gray-200 pt-4">
              <h4 className="font-medium text-gray-700 mb-3">オプション</h4>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.humanDelay}
                    onChange={(e) => setOptions({ ...options, humanDelay: e.target.checked })}
                    className="w-4 h-4 text-primary-600 rounded"
                  />
                  <span className="text-sm">人間的な動作（ランダム遅延）</span>
                </label>
                <div className="grid grid-cols-2 gap-4 ml-7">
                  <div>
                    <label className="text-xs text-gray-500">最小遅延（ms）</label>
                    <input
                      type="number"
                      value={options.minDelay}
                      onChange={(e) => setOptions({ ...options, minDelay: Number(e.target.value) })}
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">最大遅延（ms）</label>
                    <input
                      type="number"
                      value={options.maxDelay}
                      onChange={(e) => setOptions({ ...options, maxDelay: Number(e.target.value) })}
                      className="input-field text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleBulkSubmit}
              disabled={sending || !formUrl}
              className="btn-primary w-full"
            >
              <Play size={18} />
              一括送信を開始
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
