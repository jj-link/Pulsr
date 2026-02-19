/**
 * Chatbot type definitions
 */

export type MessageRole = 'user' | 'assistant' | 'system'

export interface Message {
  id: string
  role: MessageRole
  content: string
  timestamp: Date
}

export interface ChatSession {
  id: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export interface SendMessageRequest {
  message: string
  history: Array<{
    role: MessageRole
    content: string
  }>
}

export interface SendMessageResponse {
  response: string
}

export interface ChatState {
  messages: Message[]
  isLoading: boolean
  error: string | null
}
