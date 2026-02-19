import type { Message } from '../types'
import './ChatMessage.css'

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'
  
  return (
    <div className={`chat-message ${isUser ? 'chat-message--user' : 'chat-message--assistant'}`}>
      <div className="chat-message__bubble">
        <div className="chat-message__content">
          {message.content.split('\n').map((line, index) => (
            <span key={index}>
              {line}
              {index < message.content.split('\n').length - 1 && <br />}
            </span>
          ))}
        </div>
      </div>
      <div className="chat-message__meta">
        {isUser ? 'You' : 'Pulsr Support'}
      </div>
    </div>
  )
}
