'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

export default function PurchaseSuccess() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [purchase, setPurchase] = useState<{email: string, product: string, downloadUrl: string, expiresAt: string} | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (sessionId) {
      fetch('/api/purchase/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            setError(data.error)
          } else {
            setPurchase(data)
          }
          setLoading(false)
        })
        .catch(() => {
          setError('Failed to verify purchase')
          setLoading(false)
        })
    }
  }, [sessionId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying your purchase...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <p className="text-sm text-gray-500">Please contact support with your order details.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Thank You!</h1>
          <p className="text-gray-600">Your purchase was successful.</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-500">Product</span>
            <span className="font-semibold text-gray-900">{purchase?.product}</span>
          </div>
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-500">Email</span>
            <span className="text-gray-900">{purchase?.email}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Download Link Expires</span>
            <span className="text-gray-900">72 hours</span>
          </div>
        </div>

        <a
          href={purchase?.downloadUrl}
          className="block w-full bg-emerald-500 text-white text-center py-4 rounded-xl font-semibold text-lg hover:bg-emerald-600 transition-colors"
        >
          Download Your Kit
        </a>

        <p className="text-center text-sm text-gray-500 mt-4">
          You can download up to 5 times with this link.
        </p>
      </div>
    </div>
  )
}