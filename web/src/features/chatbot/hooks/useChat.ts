import { useState, useCallback } from 'react'
import type { IChatRepository } from '../repositories/IChatRepository'
import type { Message, SendMessageRequest } from '../types'

interface UseChatReturn {
  messages: Message[]
  isLoading: boolean
  error: string | null
  sendMessage: (text: string) => Promise<void>
  clearChat: () => void
  retryLastMessage: () => void
}

/**
 * Hook to manage chat state and interactions
 */
export function useChat(chatRepository: IChatRepository): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUserMessage, setLastUserMessage] = useState<string | null>(null)

  const generateId = () => {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return

    // Clear any previous errors
    setError(null)
    setLastUserMessage(text)

    // Add user message to chat
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      // Prepare history for API (exclude system messages and metadata)
      const history = messages
        .filter(m => m.role !== 'system')
        .map(m => ({
          role: m.role,
          content: m.content,
        }))

      // Call repository
      const request: SendMessageRequest = {
        message: text.trim(),
        history,
      }

      const response = await chatRepository.sendMessage(request)

      // Add AI response to chat
      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message'
      console.error('Chat error:', err)
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [chatRepository, messages])

  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
    setLastUserMessage(null)
  }, [])

  const retryLastMessage = useCallback(() => {
    if (lastUserMessage) {
      // Remove the error and last user message
      setMessages(prev => prev.slice(0, -1))
      setError(null)
      // Retry sending
      sendMessage(lastUserMessage)
    }
  }, [lastUserMessage, sendMessage])

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    retryLastMessage,
  }
}
