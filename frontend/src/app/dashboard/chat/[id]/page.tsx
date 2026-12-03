'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/lib/auth-context'
import { apiClient, ChatMessage, WorkflowGenerationResponse } from '@/lib/api'
import { useRouter, useParams } from 'next/navigation'
import { Send, ArrowLeft, Loader2, Bot } from 'lucide-react'
import toast from 'react-hot-toast'
import { UserMessage, AssistantMessage } from '@/components/ChatMessage'

export default function ChatPage() {
  const { user, getAuthToken } = useAuth()
  const params = useParams()
  const router = useRouter()
  const sessionId = String(params.id)
  
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messageInputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    loadMessages()
  }, [user, sessionId])

  const loadMessages = async () => {
    if (!sessionId) return
    try {
      if (!loading) setLoading(true)
      const token = await getAuthToken()
      if (!token) {
        router.push('/auth/login')
        return
      }

      apiClient.setAuthToken(token)
      const response = await apiClient.getMessages(sessionId)
      const messages = response.data || []
      setMessages(messages)
    } catch (error) {
      console.error('Failed to load messages:', error)
      toast.error('Failed to load messages')
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async (e?: React.SyntheticEvent) => {
    e?.preventDefault()
    const messageContent = newMessage.trim()
    if (!messageContent || sending || !user) return

    try {
      setSending(true)
      const token = await getAuthToken()
      if (!token) throw new Error('No auth token')
      
      apiClient.setAuthToken(token)
      
      // Optimistically add user message
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        session_id: sessionId,
        user_id: user.uid,
        content: messageContent,
        message_type: 'user',
        created_at: new Date().toISOString()
      }
      setMessages(prev => [...prev, userMessage])
      setNewMessage('')

      // Save user message to backend
      await apiClient.createMessage(sessionId, messageContent, null, 'user')

      // Generate response with retries
      const maxRetries = 3;
      let retryCount = 0;
      let responseData;
      
      while (retryCount < maxRetries) {
        try {
          console.log(`[Frontend] Generating workflow (attempt ${retryCount + 1}/${maxRetries})...`);
          const workflowResponse = await apiClient.generateWorkflow({
            prompt: messageContent,
            chatHistory: messages.map(msg => ({
              role: msg.message_type as 'user' | 'assistant',
              content: msg.content
            }))
          });
          console.log('[Frontend] Full workflow response:', JSON.stringify(workflowResponse.data, null, 2));
          responseData = workflowResponse.data;
          break;
        } catch (error: any) {
          retryCount++;
          if (error?.response?.status === 502 && retryCount < maxRetries) {
            // Wait 1 second before retrying
            await new Promise(resolve => setTimeout(resolve, 1000));
            continue;
          }
          throw error;
        }
      }

      if (!responseData) {
        throw new Error('Failed to generate workflow after retries')
      }

      // The backend ALWAYS sends the formatted content now
      // Just use it directly - no need to process further
      const content = responseData.content || 'No response generated';
      const workflow_json = 'workflow_json' in responseData ? responseData.workflow_json : null;

      console.log('Response content:', content);
      console.log('Response workflow_json:', workflow_json);

      // Save assistant message to backend
      await apiClient.createMessage(
        sessionId,
        content,
        workflow_json,
        'assistant'
      )

      // Reload messages to get fresh data from backend
      await loadMessages()

    } catch (error) {
      console.error('Failed to send message:', error)
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSend(e)
    }
  }

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Keep the composer tall enough to show wrapped prompts without taking over the page.
  useEffect(() => {
    const textarea = messageInputRef.current
    if (!textarea) return

    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 192)}px`
  }, [newMessage])

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Header */}
      <div className="flex items-center px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <button 
          onClick={() => router.push('/dashboard')}
          className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Workflow Chat</h1>
            <p className="text-xs text-gray-500">AI-powered n8n workflow generator</p>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="flex flex-col justify-center items-center h-full gap-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              </div>
              <p className="text-gray-600 font-medium">Loading conversation...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col justify-center items-center h-full gap-6 text-center px-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-xl">
                <Bot className="w-12 h-12 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Start Your Workflow Journey</h2>
                <p className="text-gray-600 max-w-md">
                  Describe any automation you need, and I'll generate a complete n8n workflow for you.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center max-w-2xl">
                <span className="px-4 py-2 bg-white rounded-full text-sm text-gray-700 shadow-sm border border-gray-200">
                  📧 Email automation
                </span>
                <span className="px-4 py-2 bg-white rounded-full text-sm text-gray-700 shadow-sm border border-gray-200">
                  🔔 Slack notifications
                </span>
                <span className="px-4 py-2 bg-white rounded-full text-sm text-gray-700 shadow-sm border border-gray-200">
                  📊 Data synchronization
                </span>
                <span className="px-4 py-2 bg-white rounded-full text-sm text-gray-700 shadow-sm border border-gray-200">
                  ⚡ GitHub integration
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.message_type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.message_type === 'user' ? (
                    <UserMessage message={message} />
                  ) : (
                    <AssistantMessage message={message} />
                  )}
                </div>
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Container */}
      <div className="border-t border-gray-200 bg-white/80 backdrop-blur-sm shadow-lg">
        <form onSubmit={handleSend} className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <textarea
                ref={messageInputRef}
                rows={1}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder="Describe the workflow you want to create..."
                className="block w-full min-h-[3.5rem] max-h-48 resize-none overflow-y-auto px-6 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all shadow-sm text-gray-900 placeholder-gray-400 leading-6"
                disabled={sending}
              />
            </div>
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex items-center gap-2 font-medium"
            >
              {sending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Send</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
