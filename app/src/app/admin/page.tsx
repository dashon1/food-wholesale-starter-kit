'use client'

import { useEffect, useState } from 'react'

interface Stats {
  totalRevenue: number
  totalSales: number
  totalDownloads: number
  uniqueBuyers: number
  recentPurchases: Array<{
    email: string
    product: string
    amount: number
    downloads: number
    date: string
  }>
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === 'admin123') {
      setIsAuthenticated(true)
      fetchStats()
    } else {
      setError('Invalid password')
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        headers: { 'x-api-key': 'admin-secret' }
      })
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        setError('Failed to fetch stats')
      }
    } catch (err) {
      setError('Failed to fetch stats')
    }
    setLoading(false)
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white">Admin Login</h1>
          </div>

          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-gray-400 text-sm mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                placeholder="Enter admin password"
              />
            </div>

            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

            <button
              type="submit"
              className="w-full bg-emerald-500 text-white py-3 rounded-lg font-semibold hover:bg-emerald-600 transition-colors"
            >
              Login
            </button>
          </form>

          <p className="text-gray-500 text-sm text-center mt-4">Demo password: admin123</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <button
            onClick={() => setIsAuthenticated(false)}
            className="text-gray-400 hover:text-white"
          >
            Logout
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="text-gray-400 text-sm mb-2">Total Revenue</div>
            <div className="text-3xl font-bold text-white">${((stats?.totalRevenue || 0) / 100).toFixed(2)}</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="text-gray-400 text-sm mb-2">Total Sales</div>
            <div className="text-3xl font-bold text-white">{stats?.totalSales || 0}</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="text-gray-400 text-sm mb-2">Total Downloads</div>
            <div className="text-3xl font-bold text-white">{stats?.totalDownloads || 0}</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="text-gray-400 text-sm mb-2">Unique Buyers</div>
            <div className="text-3xl font-bold text-white">{stats?.uniqueBuyers || 0}</div>
          </div>
        </div>

        {/* Recent Purchases */}
        <div className="bg-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Recent Purchases</h2>

          {stats?.recentPurchases && stats.recentPurchases.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-gray-400 text-sm border-b border-gray-700">
                    <th className="text-left py-3 px-4">Email</th>
                    <th className="text-left py-3 px-4">Product</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Downloads</th>
                    <th className="text-left py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentPurchases.map((purchase, i) => (
                    <tr key={i} className="border-b border-gray-700/50 text-white">
                      <td className="py-3 px-4">{purchase.email}</td>
                      <td className="py-3 px-4">{purchase.product}</td>
                      <td className="py-3 px-4">${(purchase.amount / 100).toFixed(2)}</td>
                      <td className="py-3 px-4">{purchase.downloads}</td>
                      <td className="py-3 px-4 text-gray-400">{new Date(purchase.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No purchases yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}