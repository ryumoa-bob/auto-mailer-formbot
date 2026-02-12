import { useState, useEffect } from 'react'
import { 
  Settings, 
  Save, 
  CheckCircle,
  Mail,
  Globe,
  Shield,
  Bell,
  Database,
  Key
} from 'lucide-react'
import { settingsAPI } from '../services/api'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    // Email Settings
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    fromEmail: '',
    fromName: '',
    
    // Form Bot Settings
    defaultDelay: 3000,
    maxRetries: 3,
    headless: true,
    
    // Notifications
    emailNotifications: false,
    slackWebhook: '',
    
    // General
    timezone: 'Asia/Tokyo',
    language: 'ja'
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const res = await settingsAPI.get()
      if (res.data.settings) {
        setSettings(prev => ({ ...prev, ...res.data.settings }))
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await settingsAPI.update(settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      alert('設定の保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">設定</h1>
        <p className="text-gray-500">Configure your automation settings</p>
      </div>

      {/* Email Settings */}
      <div className="card">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Mail className="w-5 h-5 text-blue-500" />
          <h2 className="font-semibold text-gray-800">メール設定</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">SMTPホスト</label>
              <input
                type="text"
                value={settings.smtpHost}
                onChange={(e) => handleChange('smtpHost', e.target.value)}
                placeholder="smtp.gmail.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="label">SMTPポート</label>
              <input
                type="number"
                value={settings.smtpPort}
                onChange={(e) => handleChange('smtpPort', Number(e.target.value))}
                placeholder="587"
                className="input-field"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">SMTPユーザー</label>
              <input
                type="text"
                value={settings.smtpUser}
                onChange={(e) => handleChange('smtpUser', e.target.value)}
                placeholder="your@email.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="label">SMTPパスワード</label>
              <input
                type="password"
                value={settings.smtpPassword}
                onChange={(e) => handleChange('smtpPassword', e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">送信者名</label>
              <input
                type="text"
                value={settings.fromName}
                onChange={(e) => handleChange('fromName', e.target.value)}
                placeholder="あなたの名前"
                className="input-field"
              />
            </div>
            <div>
              <label className="label">送信者メールアドレス</label>
              <input
                type="email"
                value={settings.fromEmail}
                onChange={(e) => handleChange('fromEmail', e.target.value)}
                placeholder="from@email.com"
                className="input-field"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Form Bot Settings */}
      <div className="card">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Globe className="w-5 h-5 text-purple-500" />
          <h2 className="font-semibold text-gray-800">フォームボット設定</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">デフォルト遅延（ミリ秒）</label>
              <input
                type="number"
                value={settings.defaultDelay}
                onChange={(e) => handleChange('defaultDelay', Number(e.target.value))}
                placeholder="3000"
                className="input-field"
              />
              <p className="text-xs text-gray-400 mt-1">フォーム送信間の待機時間</p>
            </div>
            <div>
              <label className="label">最大リトライ回数</label>
              <input
                type="number"
                value={settings.maxRetries}
                onChange={(e) => handleChange('maxRetries', Number(e.target.value))}
                placeholder="3"
                className="input-field"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.headless}
              onChange={(e) => handleChange('headless', e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded"
            />
            <span className="text-sm">ヘッドレスモードで実行（ブラウザを非表示）</span>
          </label>
        </div>
      </div>

      {/* Notifications */}
      <div className="card">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Bell className="w-5 h-5 text-orange-500" />
          <h2 className="font-semibold text-gray-800">通知設定</h2>
        </div>
        <div className="p-6 space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => handleChange('emailNotifications', e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded"
            />
            <span className="text-sm">完了時にメール通知を受け取る</span>
          </label>

          <div>
            <label className="label">Slack Webhook URL</label>
            <input
              type="url"
              value={settings.slackWebhook}
              onChange={(e) => handleChange('slackWebhook', e.target.value)}
              placeholder="https://hooks.slack.com/services/..."
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* General */}
      <div className="card">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Shield className="w-5 h-5 text-gray-500" />
          <h2 className="font-semibold text-gray-800">一般設定</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">タイムゾーン</label>
              <select
                value={settings.timezone}
                onChange={(e) => handleChange('timezone', e.target.value)}
                className="input-field"
              >
                <option value="Asia/Tokyo">Asia/Tokyo (UTC+9)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (UTC-5)</option>
                <option value="Europe/London">Europe/London (UTC+0)</option>
              </select>
            </div>
            <div>
              <label className="label">言語</label>
              <select
                value={settings.language}
                onChange={(e) => handleChange('language', e.target.value)}
                className="input-field"
              >
                <option value="ja">日本語</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              保存中...
            </>
          ) : saved ? (
            <>
              <CheckCircle size={18} />
              保存完了！
            </>
          ) : (
            <>
              <Save size={18} />
              設定を保存
            </>
          )}
        </button>
      </div>
    </div>
  )
}
