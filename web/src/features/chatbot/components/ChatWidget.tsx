import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Loader2, RotateCcw } from 'lucide-react'
import { useAuth, useFunctions } from '@/features/core/firebase/FirebaseProvider'
import { useChat } from '../hooks/useChat'
import { CloudFunctionChatRepository } from '../repositories/CloudFunctionChatRepository'
import { MockChatRepository } from '../repositories/MockChatRepository'
import { ChatMessage } from './ChatMessage'
import './ChatWidget.css'

// Toggle this to use mock data for development
const USE_MOCK_REPOSITORY = false

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const auth = useAuth()
  
  // Use mock repository for development if enabled
  const chatRepository = USE_MOCK_REPOSITORY 
    ? new MockChatRepository()
    : new CloudFunctionChatRepository(useFunctions())
  
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    retryLastMessage,
  } = useChat(chatRepository)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen])

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  // Debug: Log auth state
  useEffect(() => {
    console.log('ChatWidget: Auth state - currentUser:', auth.currentUser?.uid || 'null')
  }, [auth.currentUser])

  // TEMPORARY: Always show widget for testing
  // TODO: Re-enable auth check before production
  // Only show chat when user is authenticated
  // if (!auth.currentUser) {
  //   console.log('ChatWidget: Hiding because no authenticated user')
  //   return null
  // }

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return
    
    const text = inputText
    setInputText('')
    await sendMessage(text)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleRetry = () => {
    retryLastMessage()
  }

  const handleClear = () => {
    clearChat()
  }

  // Collapsed state - floating button
  if (!isOpen) {
    return (
      <button
        className="chat-widget__toggle"
        onClick={() => setIsOpen(true)}
        aria-label="Open chat support"
      >
        <MessageCircle size={24} />
      </button>
    )
  }

  // Expanded state - chat panel
  return (
    <div className="chat-widget__panel">
      {/* Header */}
      <div className="chat-widget__header">
        <div className="chat-widget__header-title">
          <MessageCircle size={20} />
          <span>Pulsr Support</span>
        </div>
        <div className="chat-widget__header-actions">
          {messages.length > 0 && (
            <button
              className="chat-widget__header-btn"
              onClick={handleClear}
              title="Clear chat"
              aria-label="Clear chat"
            >
              <RotateCcw size={16} />
            </button>
          )}
          <button
            className="chat-widget__header-btn"
            onClick={() => setIsOpen(false)}
            title="Close chat"
            aria-label="Close chat"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-widget__messages">
        {messages.length === 0 ? (
          <div className="chat-widget__empty">
            <MessageCircle size={48} />
            <h3>How can I help you?</h3>
            <p>Ask me about Pulsr setup, troubleshooting, or how to use the app.</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            
            {error && (
              <div className="chat-widget__error">
                <p>{error}</p>
                <button onClick={handleRetry} className="chat-widget__retry-btn">
                  <RotateCcw size={14} />
                  Retry
                </button>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="chat-widget__input-container">
        <input
          ref={inputRef}
          type="text"
          className="chat-widget__input"
          placeholder="Type your message..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
        />
        <button
          className="chat-widget__send-btn"
          onClick={handleSend}
          disabled={!inputText.trim() || isLoading}
          aria-label="Send message"
        >
          {isLoading ? (
            <Loader2 size={20} className="chat-widget__spinner" />
          ) : (
            <Send size={20} />
          )}
        </button>
      </div>
    </div>
  )
}


