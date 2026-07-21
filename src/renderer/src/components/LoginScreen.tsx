import React, { useState, useEffect } from 'react'
import { CompanyProfile, Operator } from '../../../shared/types'
import { ConnectionModal } from './ConnectionModal'

interface Props {
  onLoginSuccess: () => void
}

export const LoginScreen: React.FC<Props> = ({ onLoginSuccess }) => {
  const [companies, setCompanies] = useState<CompanyProfile[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('')
  
  const [operators, setOperators] = useState<Operator[]>([])
  const [selectedUsername, setSelectedUsername] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProfile, setEditingProfile] = useState<CompanyProfile | undefined>()
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadCompanies()
  }, [])

  const loadCompanies = async () => {
    try {
      const list = await window.api.getCompanies()
      setCompanies(list)
    } catch (err: any) {
      console.error(err)
      setError('Failed to load companies')
    }
  }

  const handleCompanySelect = async (id: string) => {
    setSelectedCompanyId(id)
    setOperators([])
    setSelectedUsername('')
    setPassword('')
    setError(null)
    setLoading(true)

    try {
      const res = await window.api.connectCompany(id)
      if (res.success) {
        const ops = await window.api.getOperators()
        setOperators(ops)
        if (ops.length > 0) setSelectedUsername(ops[0].username)
      } else {
        setError(res.error || 'Failed to connect to database')
      }
    } catch (err: any) {
      setError(err.message || 'Connection error')
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async () => {
    if (!selectedUsername) return
    setLoading(true)
    setError(null)
    try {
      const res = await window.api.loginOperator(selectedUsername, password)
      if (res.success) {
        onLoginSuccess()
      } else {
        setError(res.error || 'Invalid credentials')
      }
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveCompany = async (profile: CompanyProfile) => {
    try {
      const updated = await window.api.saveCompany(profile)
      setCompanies(updated)
      setIsModalOpen(false)
    } catch (err: any) {
      setError('Failed to save company profile')
    }
  }

  const handleDelete = async () => {
    if (!selectedCompanyId) return
    if (!window.confirm('Are you sure you want to delete this connection?')) return
    try {
      const updated = await window.api.deleteCompany(selectedCompanyId)
      setCompanies(updated)
      setSelectedCompanyId('')
      setOperators([])
    } catch (err) {
      setError('Failed to delete company')
    }
  }

  const openAdd = () => {
    setEditingProfile(undefined)
    setIsModalOpen(true)
  }

  const openEdit = () => {
    const profile = companies.find(c => c.id === selectedCompanyId)
    if (profile) {
      setEditingProfile(profile)
      setIsModalOpen(true)
    }
  }

  const selectedCompany = companies.find(c => c.id === selectedCompanyId)

  return (
    <div className="flex h-screen items-center justify-center bg-slate-950 font-sans">
      <div className="w-full max-w-3xl rounded-lg border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Header styling inspired by the legacy app but modernized */}
        <div className="bg-gradient-to-r from-blue-700 to-slate-900 px-6 py-4 border-b border-slate-700 text-center">
          <h1 className="text-3xl font-black text-white uppercase tracking-widest drop-shadow-md">
            {selectedCompany ? selectedCompany.companyName : 'Melivo Login'}
          </h1>
        </div>

        <div className="bg-slate-800 border-b border-slate-700 py-2 px-6 text-center text-sm text-slate-300">
          {selectedCompany && operators.length > 0
            ? `Connected to "${selectedCompany.companyName}". Enter your username and password.`
            : 'Select a company to connect to the database.'}
        </div>

        <div className="flex p-6 h-[320px]">
          {/* Left Panel: Companies List */}
          <div className="w-1/2 flex flex-col border-r border-slate-700 pr-6">
            <label className="text-sm font-medium text-slate-300 mb-2">Select Company :-</label>
            <div className="flex-1 rounded-md border border-slate-700 bg-slate-950 overflow-y-auto">
              {companies.map(c => (
                <div
                  key={c.id}
                  onClick={() => handleCompanySelect(c.id)}
                  className={`px-3 py-2 cursor-pointer text-sm ${
                    selectedCompanyId === c.id
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {c.companyName}
                </div>
              ))}
            </div>
            
            <div className="flex space-x-2 mt-4">
              <button onClick={openAdd} className="flex-1 rounded border border-slate-600 bg-slate-800 py-1.5 text-xs text-slate-200 hover:bg-slate-700">Add...</button>
              <button onClick={openEdit} disabled={!selectedCompanyId} className="flex-1 rounded border border-slate-600 bg-slate-800 py-1.5 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">Edit...</button>
              <button onClick={handleDelete} disabled={!selectedCompanyId} className="flex-1 rounded border border-slate-600 bg-slate-800 py-1.5 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">Delete...</button>
            </div>
          </div>

          {/* Right Panel: Login Form */}
          <div className="w-1/2 pl-6 flex flex-col justify-center">
            {error && (
              <div className="mb-4 rounded border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500 text-center">
                {error}
              </div>
            )}
            
            <div className="space-y-6">
              <div className="flex flex-col space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Name</label>
                <select
                  value={selectedUsername}
                  onChange={e => setSelectedUsername(e.target.value)}
                  disabled={operators.length === 0 || loading}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none disabled:opacity-50"
                >
                  {operators.map(op => (
                    <option key={op.username} value={op.username}>{op.name}</option>
                  ))}
                  {operators.length === 0 && <option value="">No operators loaded</option>}
                </select>
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={operators.length === 0 || loading}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50 focus:border-blue-500 focus:outline-none disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-auto pt-6">
              <button
                type="button"
                onClick={() => window.api.closeApp()}
                className="rounded-md border border-slate-700 px-6 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleLogin}
                disabled={operators.length === 0 || loading}
                className="rounded-md bg-blue-600 px-8 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Connecting...' : 'Login..'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConnectionModal
        isOpen={isModalOpen}
        profile={editingProfile}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveCompany}
      />
    </div>
  )
}
