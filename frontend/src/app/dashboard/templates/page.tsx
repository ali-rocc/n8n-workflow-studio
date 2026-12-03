"use client"
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function DashboardTemplatesPage() {
  const { user } = useAuth()
  const router = useRouter()
  useEffect(() => { if (!user) router.push('/auth/login') }, [user, router])
  if (!user) return null
  return (
    <div className="max-w-2xl mx-auto py-12">
      <h1 className="text-2xl font-bold mb-4">Workflow Templates</h1>
      <p className="text-gray-600">Browse and import workflow templates here.</p>
    </div>
  )
}
