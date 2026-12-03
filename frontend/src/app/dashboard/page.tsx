'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { apiClient, ChatSession } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { Plus, MessageSquare, User, LogOut, Bot, Workflow, Download } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { user, logout, getAuthToken } = useAuth()
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [loading, setLoading] = useState(true)
  const [creatingSession, setCreatingSession] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    loadSessions()
  }, [user, router])

  const loadSessions = async () => {
    try {
      const token = await getAuthToken()
      if (token) {
        apiClient.setAuthToken(token)
        const response = await apiClient.getSessions()
        setSessions(response.data)
      }
    } catch (error) {
      console.error('Failed to load sessions:', error)
      toast.error('Failed to load chat sessions')
    } finally {
      setLoading(false)
    }
  }

  const createNewSession = async () => {
    setCreatingSession(true)
    try {
      const token = await getAuthToken()
      if (token) {
        apiClient.setAuthToken(token)
        const response = await apiClient.createSession(`Workflow Chat ${new Date().toLocaleDateString()}`)
        const newSession = response.data
        setSessions([newSession, ...sessions])

        // Seed the session by requesting a starter workflow from the backend
        try {
          const genResp = await apiClient.generateWorkflow({ prompt: 'Create a starter n8n workflow that greets the user and logs the input.' })
          const payload = genResp.data as any
          // Save the AI response as the first message in the session
          if (payload.error) {
            await apiClient.createMessage(newSession.id, payload.error, payload.workflow || payload.workflow_json || null)
          } else {
            await apiClient.createMessage(newSession.id, payload.explanation || payload.full_text, payload.workflow_json)
          }
        } catch (err) {
          console.warn('Failed to seed session with generated workflow:', err)
        }

        router.push(`/dashboard/chat/${newSession.id}`)
      }
    } catch (error) {
      console.error('Failed to create session:', error)
      toast.error('Failed to create new chat session')
    } finally {
      setCreatingSession(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Bot className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">n8n Workflow Studio</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-700">{user.email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Workflow Dashboard</h1>
          <p className="text-gray-600">Create intelligent n8n workflows using AI-powered conversation</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={createNewSession}
            disabled={creatingSession}
            className="bg-primary-600 hover:bg-primary-700 text-white p-6 rounded-lg flex items-center space-x-3 transition-colors disabled:opacity-50"
          >
            <Plus className="h-6 w-6" />
            <div className="text-left">
              <div className="font-semibold">{creatingSession ? 'Creating...' : 'New Workflow Chat'}</div>
              <div className="text-sm opacity-90">{creatingSession ? 'Seeding with AI...' : 'Start creating with AI'}</div>
            </div>
          </button>

          <div className="bg-white border border-gray-200 p-6 rounded-lg flex items-center space-x-3">
            <Workflow className="h-6 w-6 text-n8n-green" />
            <div>
              <div className="font-semibold text-gray-900">{sessions.length} Total Chats</div>
              <div className="text-sm text-gray-600">Conversation history</div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 p-6 rounded-lg flex items-center space-x-3">
            <Download className="h-6 w-6 text-n8n-orange" />
            <div>
              <div className="font-semibold text-gray-900">Export Ready</div>
              <div className="text-sm text-gray-600">Download as JSON</div>
            </div>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Conversations</h2>
          </div>
          
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
              <p className="text-gray-600">Loading your conversations...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations yet</h3>
              <p className="text-gray-600 mb-4">Start your first workflow chat to see it here</p>
              <button
                onClick={createNewSession}
                disabled={creatingSession}
                className="btn-primary"
              >
                Create Your First Workflow
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => router.push(`/dashboard/chat/${session.id}`)}
                  className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary-100 rounded-full p-2">
                        <MessageSquare className="h-5 w-5 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{session.name}</h3>
                        <p className="text-sm text-gray-600">
                          Created {new Date(session.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-400">
                        {new Date(session.created_at).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Getting Started</h3>
          <p className="text-gray-700 mb-4">
            Describe your automation needs in plain English and let our AI create perfect n8n workflows for you.
          </p>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Example prompts:</strong>
              <ul className="list-disc list-inside text-gray-600 mt-1 space-y-1">
                <li>"Send Slack notification when new Gmail received"</li>
                <li>"Save new GitHub issues to Google Sheets"</li>
                <li>"Process CSV file and send to webhook"</li>
              </ul>
            </div>
            <div>
              <strong>What you get:</strong>
              <ul className="list-disc list-inside text-gray-600 mt-1 space-y-1">
                <li>Production-ready n8n workflow JSON</li>
                <li>Detailed explanation and setup guide</li>
                <li>Ready to import into your n8n instance</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}