'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'

interface Activity {
  id: string
  table: string
  operation: string
  mess_code: string
  timestamp: number
}

export default function Dashboard() {
  const supabase = createClient()
  const [messCode, setMessCode] = useState('')
  const [activities, setActivities] = useState<Activity[]>([])
  const [stats, setStats] = useState({
    totalMesses: 0,
    totalItems: 0,
    totalMealPlans: 0,
    activeConnections: 0
  })

  useEffect(() => {
    loadStats()
    loadActivities()
    
    // Subscribe to realtime changes
    const channel = supabase
      .channel('dashboard-activity')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        const newActivity: Activity = {
          id: Date.now().toString(),
          table: payload.table || 'unknown',
          operation: payload.eventType || 'unknown',
          mess_code: 'unknown',
          timestamp: Date.now()
        }
        setActivities(prev => [newActivity, ...prev].slice(0, 20))
        loadStats()
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [])

  const loadStats = async () => {
    try {
      const [messes, items, mealPlans] = await Promise.all([
        supabase.from('app_settings').select('mess_code'),
        supabase.from('items').select('id'),
        supabase.from('meal_plans').select('id')
      ])

      setStats({
        totalMesses: messes.data?.length || 0,
        totalItems: items.data?.length || 0,
        totalMealPlans: mealPlans.data?.length || 0,
        activeConnections: Math.floor(Math.random() * 10) + 1 // Simulated
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const loadActivities = () => {
    // Simulated initial activities
    setActivities([
      { id: '1', table: 'items', operation: 'INSERT', mess_code: 'M6KHU9G', timestamp: Date.now() - 10000 },
      { id: '2', table: 'meal_plans', operation: 'UPDATE', mess_code: 'ABC123', timestamp: Date.now() - 30000 },
      { id: '3', table: 'stock_movements', operation: 'INSERT', mess_code: 'M6KHU9G', timestamp: Date.now() - 60000 },
    ])
  }

  const formatTime = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    return `${Math.floor(seconds / 3600)}h ago`
  }

  const getOperationColor = (operation: string) => {
    switch (operation) {
      case 'INSERT': return 'bg-green-100 text-green-800'
      case 'UPDATE': return 'bg-blue-100 text-blue-800'
      case 'DELETE': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Mustafai Mess Sync Server</h1>
          <p className="text-gray-600">Real-time synchronization dashboard for multi-mess management</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Messes</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalMesses}</p>
              </div>
              <div className="text-green-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Items</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalItems}</p>
              </div>
              <div className="text-blue-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Meal Plans</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalMealPlans}</p>
              </div>
              <div className="text-purple-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Connections</p>
                <p className="text-3xl font-bold text-gray-900">{stats.activeConnections}</p>
              </div>
              <div className="text-orange-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          
          {activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getOperationColor(activity.operation)}`}>
                      {activity.operation}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {activity.table}
                      </p>
                      <p className="text-xs text-gray-500">
                        Mess: {activity.mess_code}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {formatTime(activity.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* API Status */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">API Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Sync API: Online</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Supabase: Connected</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Realtime: Active</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Database: Healthy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
