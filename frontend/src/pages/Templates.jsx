import { useState, useEffect } from 'react'
import { 
  FolderOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Mail, 
  FileText,
  CheckCircle,
  XCircle,
  Search
} from 'lucide-react'
import { emailAPI } from '../services/api'

export default function Templates() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all') // all, email, form
  const [formData, setFormData] = useState({
    name: '',
    type: 'email',
    subject: '',
    body: ''
  })

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    try {
      const res = await emailAPI.getTemplates()
      setTemplates(res.data.templates || [])
    } catch (error) {
      console.error('Failed to fetch templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!formData.name) {
      alert('テンプレート名を入力してください')
      return
    }

    try {
      if (editingTemplate) {
        await emailAPI.saveTemplate({ ...formData, id: editingTemplate.id })
      } else {
        await emailAPI.saveTemplate(formData)
      }
      setShowModal(false)
      setEditingTemplate(null)
      setFormData({ name: '', type: 'email', subject: '', body: '' })
      fetchTemplates()
    } catch (error) {
      alert('保存に失敗しました')
    }
  }

  const handleEdit = (template) => {
    setEditingTemplate(template)
    setFormData({
      name: template.name,
      type: template.type,
      subject: template.subject || '',
      body: template.body || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('このテンプレートを削除しますか？')) return

    try {
      await emailAPI.deleteTemplate(id)
      fetchTemplates()
    } catch (error) {
      alert('削除に失敗しました')
    }
  }

  const openCreateModal = () => {
    setEditingTemplate(null)
    setFormData({ name: '', type: 'email', subject: '', body: '' })
    setShowModal(true)
  }

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filter === 'all' || t.type === filter
    return matchesSearch && matchesFilter
  })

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
          <h1 className="text-2xl font-bold text-gray-800">テンプレート</h1>
          <p className="text-gray-500">Manage your email and form templates</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          <Plus size={18} />
          新規作成
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="テンプレートを検索..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            すべて
          </button>
          <button
            onClick={() => setFilter('email')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'email'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            メール
          </button>
          <button
            onClick={() => setFilter('form')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'form'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            フォーム
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="card p-12 text-center">
          <FolderOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">テンプレートがありません</p>
          <button onClick={openCreateModal} className="btn-primary">
            <Plus size={18} />
            最初のテンプレートを作成
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="card hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {template.type === 'email' ? (
                      <Mail className="w-5 h-5 text-blue-500" />
                    ) : (
                      <FileText className="w-5 h-5 text-purple-500" />
                    )}
                    <h3 className="font-semibold text-gray-800">{template.name}</h3>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    template.type === 'email'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {template.type === 'email' ? 'メール' : 'フォーム'}
                  </span>
                </div>
                
                {template.subject && (
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">件名:</span> {template.subject}
                  </p>
                )}
                
                <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                  {template.body || '（本文なし）'}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    更新: {new Date(template.updated_at).toLocaleDateString('ja')}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(template)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(template.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">
                {editingTemplate ? 'テンプレートを編集' : '新規テンプレート'}
              </h2>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="label">テンプレート名 *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="例: 営業アプローチ"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">タイプ</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="email"
                      checked={formData.type === 'email'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="text-primary-600"
                    />
                    <Mail size={16} className="text-blue-500" />
                    <span className="text-sm">メール</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="form"
                      checked={formData.type === 'form'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="text-primary-600"
                    />
                    <FileText size={16} className="text-purple-500" />
                    <span className="text-sm">フォーム</span>
                  </label>
                </div>
              </div>

              {formData.type === 'email' && (
                <div>
                  <label className="label">件名</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="メールの件名"
                    className="input-field"
                  />
                </div>
              )}

              <div>
                <label className="label">{formData.type === 'email' ? '本文' : 'メッセージ'}</label>
                <textarea
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  placeholder={
                    formData.type === 'email' 
                      ? 'メールの内容...' 
                      : 'フォームに入力するメッセージ...'
                  }
                  rows={6}
                  className="input-field resize-none"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModal(false)
                  setEditingTemplate(null)
                }}
                className="btn-secondary"
              >
                キャンセル
              </button>
              <button onClick={handleSave} className="btn-primary">
                <CheckCircle size={18} />
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
