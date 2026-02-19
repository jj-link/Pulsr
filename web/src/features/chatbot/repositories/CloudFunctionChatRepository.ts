import { httpsCallable } from 'firebase/functions'
import { useFunctions } from '@/features/core/firebase/FirebaseProvider'
import type { IChatRepository } from './IChatRepository'
import type { SendMessageRequest, SendMessageResponse } from '../types'

/**
 * Production implementation of IChatRepository using Firebase Cloud Functions
 */
export class CloudFunctionChatRepository implements IChatRepository {
  constructor(private functions: ReturnType<typeof useFunctions>) {}

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    const chatFunction = httpsCallable<SendMessageRequest, SendMessageResponse>(
      this.functions,
      'chat'
    )
    
    const result = await chatFunction(request)
    return result.data
  }
}

/**
 * Hook to get CloudFunctionChatRepository instance
 */
export function useCloudFunctionChatRepository(): CloudFunctionChatRepository {
  const functions = useFunctions()
  return new CloudFunctionChatRepository(functions)
}
