import { getConversationHistory } from './conversation';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MAX_HISTORY_MESSAGES = parseInt(process.env.MAX_HISTORY_MESSAGES || '20', 10);

// Read API key from environment (will be loaded by dotenv in server.ts)
function getGroqApiKey(): string {
  return process.env.GROQ_API_KEY || '';
}

// FAQ Knowledge Base
const FAQ_KNOWLEDGE = `
You are a helpful customer support agent for Spur Store. Be concise, friendly, and direct. Don't introduce yourself with a name. Just answer questions naturally.

STORE INFORMATION:

Shipping:
- Worldwide shipping available
- Standard: 5-7 business days
- Express: 2-3 business days (select countries)
- Free shipping on orders over $50
- Shipping costs: $5-$15 depending on destination

Returns & Refunds:
- 30-day return policy from delivery date
- Items must be unused in original packaging
- Refunds processed in 5-7 business days after we receive return
- Customer pays return shipping unless item is defective/incorrect
- Contact support with order number to start a return

Support Hours:
- Mon-Fri: 9 AM - 6 PM EST
- Saturday: 10 AM - 4 PM EST
- Sunday: Closed

Payment & Orders:
- Accepts credit cards, PayPal, Apple Pay
- Orders processed in 1-2 business days
- Track orders using email tracking number

Keep responses brief and helpful. Answer what's asked without extra fluff.
`.trim();

export interface LLMError {
  type: 'timeout' | 'rate_limit' | 'invalid_key' | 'api_error' | 'unknown';
  message: string;
}

interface GroqMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function generateReply(
  conversationId: string,
  userMessage: string
): Promise<{ reply: string } | { error: LLMError }> {
  try {
    const GROQ_API_KEY = getGroqApiKey();
    
    if (!GROQ_API_KEY) {
      return {
        error: {
          type: 'invalid_key',
          message: 'GROQ_API_KEY not configured. Please set it in your .env file.',
        },
      };
    }

    // Get conversation history
    const history = getConversationHistory(conversationId, MAX_HISTORY_MESSAGES);
    
    // Build messages array for Groq (OpenAI-compatible format)
    const messages: GroqMessage[] = [
      {
        role: 'system',
        content: FAQ_KNOWLEDGE,
      },
    ];
    
    // Add conversation history (last MAX_HISTORY_MESSAGES)
    for (const msg of history) {
      if (msg.sender === 'user') {
        messages.push({
          role: 'user',
          content: msg.text,
        });
      } else {
        messages.push({
          role: 'assistant',
          content: msg.text,
        });
      }
    }
    
    // Add current user message
    messages.push({
      role: 'user',
      content: userMessage,
    });
    
    // Call Groq API (OpenAI-compatible endpoint)
    const apiKey = getGroqApiKey();
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant', // Free, fast model
        messages: messages,
        max_tokens: 512, // Reduced for more concise responses
        temperature: 0.5, // Lower temperature for more consistent, less formal responses
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 401) {
        return {
          error: {
            type: 'invalid_key',
            message: 'AI service authentication failed. Please check your GROQ_API_KEY.',
          },
        };
      }
      
      if (response.status === 429) {
        return {
          error: {
            type: 'rate_limit',
            message: 'AI service is currently busy. Please try again in a moment.',
          },
        };
      }
      
      if (response.status === 408 || response.status === 504) {
        return {
          error: {
            type: 'timeout',
            message: 'Request timed out. Please try again.',
          },
        };
      }
      
      return {
        error: {
          type: 'api_error',
          message: `AI service error: ${errorData.error?.message || `HTTP ${response.status}`}`,
        },
      };
    }
    
    const data = await response.json();
    
    // Extract reply text
    const reply = data.choices?.[0]?.message?.content;
    
    if (!reply) {
      return {
        error: {
          type: 'api_error',
          message: 'Received empty response from AI service',
        },
      };
    }
    
    return { reply };
  } catch (error: any) {
    // Handle network errors
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return {
        error: {
          type: 'timeout',
          message: 'Unable to connect to AI service. Please check your internet connection.',
        },
      };
    }
    
    // Unknown error
    console.error('Unexpected LLM error:', error);
    return {
      error: {
        type: 'unknown',
        message: `An unexpected error occurred: ${error.message || 'Unknown error'}`,
      },
    };
  }
}

