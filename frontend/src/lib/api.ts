import axios from 'axios'

const AI_API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const REST_API_BASE_URL = process.env.NEXT_PUBLIC_REST_API_URL || 'http://localhost:3002'

export const aiApi = axios.create({
  baseURL: AI_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const restApi = axios.create({
  baseURL: REST_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Types
export interface ChatSession {
  id: string
  user_id: string
  name: string
  created_at: string
}

export interface ChatMessage {
  id: string;
  session_id: string;
  user_id: string;
  content: string;
  message_type: 'user' | 'assistant';
  created_at: string;
  raw_response?: {
    id: string;
    object: string;
    created: number;
    model: string;
    choices: Array<{
      index: number;
      message: {
        role: string;
        content: string;
        reasoning?: string;
      };
    }>;
  };
  prompt?: string;
}

export interface WorkflowGenerationRequest {
  prompt: string
  chatHistory?: Array<{ role: 'user' | 'assistant', content: string }>
}

export interface LLMChoice {
  message: {
    role: string;
    content: string;
    reasoning?: string;
  };
  index: number;
  logprobs: any;
  finish_reason: string;
}

export interface WorkflowGenerationResponse {
  success?: boolean;
  content?: string;  // Formatted log-style response
  workflow_json?: any;  // Parsed workflow JSON
  id?: string;
  object?: string;
  created?: number;
  model?: string;
  choices?: LLMChoice[];
  usage?: any;
  service_tier?: string;
}

export interface WorkflowGenerationErrorResponse {
  success: false;
  error: string;
  details?: any;
  workflow?: any;
  content?: string;  // Formatted error response
}

// API Functions
export const apiClient = {
  // Auth
  setAuthToken: (token: string) => {
    aiApi.defaults.headers.common['Authorization'] = `Bearer ${token}`
    restApi.defaults.headers.common['Authorization'] = `Bearer ${token}`
  },

  clearAuthToken: () => {
    delete aiApi.defaults.headers.common['Authorization']
    delete restApi.defaults.headers.common['Authorization']
  },

  // User (if needed)
  getMe: () => restApi.get('/me'),

  // Sessions (REST API)
  getSessions: () => restApi.get<ChatSession[]>('/sessions'),
  createSession: (name: string) => restApi.post<ChatSession>('/sessions', { name }),

  // Messages (REST API)
  getMessages: (sessionId: string) => restApi.get<ChatMessage[]>(`/sessions/${encodeURIComponent(sessionId)}/messages`),
  createMessage: (sessionId: string, message: string, workflow_json?: any, message_type: 'user' | 'assistant' | 'system' = 'user') =>
    restApi.post<ChatMessage>(`/sessions/${encodeURIComponent(sessionId)}/messages`, { message, workflow_json, message_type }),

  // Workflow Generation (AI API)
  generateWorkflow: (request: WorkflowGenerationRequest) =>
    aiApi.post<WorkflowGenerationResponse | WorkflowGenerationErrorResponse>('/generate-workflow', request),
}

// helper to warn/normalize session ids (do not coerce to number)
function ensureSessionIdIsString(sessionId: unknown): string {
  const s = String(sessionId ?? '')
  if (/^\d+$/.test(s)) {
    console.warn('Warning: numeric sessionId detected in frontend; backend expects UUID. Using string form:', s)
  }
  return s
}

// exports for convenience (use restApi-backed functions so axios interceptors/headers are respected)
export async function createMessage(sessionId: string, message: string, workflow_json?: any, message_type: 'user' | 'assistant' | 'system' = 'user') {
  const sid = ensureSessionIdIsString(sessionId)
  const res = await restApi.post<ChatMessage>(`/sessions/${encodeURIComponent(sid)}/messages`, { message, workflow_json, message_type })
  return res.data
}

export async function createSession(name: string) {
  const res = await restApi.post('/sessions', { name })
  // Normalize response to always return an object with `id`
  const raw = res.data ?? {}
  // backend may return { session: { id, ... } } or the session object directly
  const session = raw.session ?? raw
  const id = session?.id ?? null
  if (!id) {
    console.warn('createSession: unexpected response, returning raw payload', raw)
  }
  return session
}