import type { SendMessageRequest, SendMessageResponse } from '../types'

/**
 * Interface for chat repository implementations
 */
export interface IChatRepository {
  /**
   * Send a message to the chat service and get AI response
   * @param request - The message and conversation history
   * @returns Promise with the AI response
   */
  sendMessage(request: SendMessageRequest): Promise<SendMessageResponse>
}
