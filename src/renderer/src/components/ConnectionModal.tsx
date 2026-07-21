import React, { useState, useEffect } from 'react'
import { CompanyProfile } from '../../../shared/types'

interface Props {
  isOpen: boolean
  profile?: CompanyProfile
  onClose: () => void
  onSave: (profile: CompanyProfile) => void
}

export const ConnectionModal: React.FC<Props> = ({ isOpen, profile, onClose, onSave }) => {
  const [formData, setFormData] = useState<CompanyProfile>({
    id: '',
    companyName: '',
    databaseName: '',
    hostname: 'localhost',
    port: '5432',
    overrideDefaults: false,
    username: '',
    password: ''
  })

  useEffect(() => {
    if (profile) {
      setFormData(profile)
    } else {
      setFormData({
        id: crypto.randomUUID(),
        companyName: '',
        databaseName: '',
        hostname: 'localhost',
        port: '5432',
        overrideDefaults: false,
        username: '',
        password: ''
      })
    }
  }, [profile, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-slate-900 px-6 py-4 border-b border-slate-700">
          <h2 className="text-lg font-bold text-white tracking-wide">
            {profile ? 'Edit Connection Settings' : 'New Connection Settings'}
          </h2>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-[120px_1fr] items-center gap-4">
            <label className="text-sm font-medium text-slate-300">Company Name</label>
            <input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none"
              placeholder="e.g. OSE"
            />
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-4">
            <label className="text-sm font-medium text-slate-300">Database Name</label>
            <input
              type="text"
              required
              value={formData.databaseName}
              onChange={(e) => setFormData({ ...formData, databaseName: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none"
              placeholder="e.g. legacy_sales_db"
            />
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-4">
            <label className="text-sm font-medium text-slate-300">Hostname</label>
            <input
              type="text"
              required
              value={formData.hostname}
              onChange={(e) => setFormData({ ...formData, hostname: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none"
              placeholder="e.g. localhost"
            />
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-4">
            <label className="text-sm font-medium text-slate-300">Port</label>
            <input
              type="text"
              required
              value={formData.port}
              onChange={(e) => setFormData({ ...formData, port: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none"
              placeholder="5432"
            />
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-4 mt-2">
            <label className="text-sm font-medium text-slate-300">Override Defaults</label>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.overrideDefaults}
                onChange={(e) => setFormData({ ...formData, overrideDefaults: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-600 focus:ring-offset-slate-900"
              />
            </div>
          </div>

          {formData.overrideDefaults && (
            <div className="space-y-4 pt-2 border-t border-slate-800 mt-4">
              <div className="grid grid-cols-[120px_1fr] items-center gap-4">
                <label className="text-sm font-medium text-slate-300">Username</label>
                <input
                  type="text"
                  required={formData.overrideDefaults}
                  value={formData.username || ''}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center gap-4">
                <label className="text-sm font-medium text-slate-300">Password</label>
                <input
                  type="password"
                  required={formData.overrideDefaults}
                  value={formData.password || ''}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex justify-between pt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 focus:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none"
            >
              OK
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
