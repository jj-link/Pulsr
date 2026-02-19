import type { IChatRepository } from './IChatRepository'
import type { SendMessageRequest, SendMessageResponse } from '../types'

/**
 * Mock implementation of IChatRepository for testing and development
 */
export class MockChatRepository implements IChatRepository {
  private responses: string[] = [
    'I understand you need help with Pulsr setup. Could you tell me which step you\'re stuck on?',
    'To connect your ESP32, make sure you\'ve entered the WiFi credentials in config.h correctly. Special characters like apostrophes need to be escaped with a backslash.',
    'The LED on your ESP32 should blink blue when it\'s trying to connect to WiFi. If it\'s blinking red, that means it failed to connect and has entered AP mode.',
    'For IR signal learning, point your remote at the IR receiver (GPIO 5) and press the button you want to learn. The web app will show a confirmation when the signal is captured.',
    'If your device isn\'t appearing in the web app, check that the device ID in your config.h matches what you created in the app, and that the ESP32 is connected to WiFi and Firebase.',
  ]
  
  private currentIndex = 0

  async sendMessage(_request: SendMessageRequest): Promise<SendMessageResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Cycle through canned responses
    const response = this.responses[this.currentIndex]
    this.currentIndex = (this.currentIndex + 1) % this.responses.length
    
    return { response }
  }

  /**
   * Reset to first response (useful for testing)
   */
  reset(): void {
    this.currentIndex = 0
  }
}
