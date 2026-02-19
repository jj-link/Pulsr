/**
 * Chat Cloud Function - handles AI chatbot interactions
 */
const { OpenAI } = require('openai');
const { HttpsError } = require('firebase-functions/v2/https');
const { buildSystemPrompt } = require('./knowledgeLoader');

// Initialize OpenAI client lazily
let openai = null;
function getOpenAIClient() {
  if (!openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openai;
}

/**
 * Handle chat request
 * @param {Object} request - Firebase Callable request
 * @returns {Promise<{response: string}>}
 */
async function handleChat(request) {
  // TEMPORARY: Skip auth check for testing
  // TODO: Re-enable before production
  
  console.log('Chat function called');
  console.log('Request data:', request.data);
  console.log('OPENAI_API_KEY exists:', !!process.env.OPENAI_API_KEY);
  
  const { message, history } = request.data;

  if (!message || typeof message !== 'string') {
    throw new HttpsError('invalid-argument', 'Invalid request: message is required');
  }

  console.log('Chat request from user:', request.auth?.uid || 'anonymous');
  console.log('Message:', message.substring(0, 100));
  
  // Check if OpenAI API key is configured
  if (!process.env.OPENAI_API_KEY) {
    console.error('OpenAI API key not configured');
    throw new HttpsError('failed-precondition', 'AI service not configured. Please set OPENAI_API_KEY environment variable.');
  }

  try {
    // Build system prompt with knowledge base
    const systemPrompt = buildSystemPrompt(message);

    // Build messages array for OpenAI
    const messages = [
      {
        role: 'system',
        content: systemPrompt,
      },
    ];

    // Add conversation history
    if (Array.isArray(history)) {
      history.forEach(msg => {
        if (msg.role && msg.content) {
          messages.push({
            role: msg.role,
            content: msg.content,
          });
        }
      });
    }

    // Add current message
    messages.push({
      role: 'user',
      content: message,
    });

    // Call OpenAI API
    const completion = await getOpenAIClient().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      max_tokens: 500,
      temperature: 0.3,
    });

    const response = completion.choices[0]?.message?.content?.trim();

    if (!response) {
      throw new Error('Empty response from AI');
    }

    console.log('AI response generated successfully');

    return {
      response: response,
    };
  } catch (error) {
    console.error('Chat error:', error);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error stack:', error.stack);
    
    // Return user-friendly error with actual message
    const errorMessage = error.message || 'Unknown error occurred';
    
    if (error.code === 'insufficient_quota') {
      throw new HttpsError('resource-exhausted', 'AI service temporarily unavailable. Please try again later.');
    }
    
    if (error.code === 'context_length_exceeded') {
      throw new HttpsError('invalid-argument', 'Message too long. Please try a shorter message.');
    }
    
    // Return the actual error message for debugging
    throw new HttpsError('internal', `Chat error: ${errorMessage}`);
  }
}

module.exports = { handleChat };
