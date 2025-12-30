import express, { Request, Response } from 'express';
import { validateChatRequest } from '../utils/validation';
import {
  createConversation,
  getConversation,
  addMessage,
  getConversationHistory,
} from '../services/conversation';
import { generateReply } from '../services/llm';

const router = express.Router();

// POST /chat/message
router.post('/message', async (req: Request, res: Response) => {
  try {
    // Validate input
    const { message, sessionId } = validateChatRequest(req.body);
    
    // Get or create conversation
    let conversationId = sessionId;
    if (!conversationId || !getConversation(conversationId)) {
      conversationId = createConversation();
    }
    
    // Save user message
    addMessage(conversationId, 'user', message);
    
    // Generate AI reply
    const result = await generateReply(conversationId, message);
    
    if ('error' in result) {
      // Return error response
      return res.status(500).json({
        error: result.error.message,
        sessionId: conversationId,
      });
    }
    
    // Save AI reply
    addMessage(conversationId, 'ai', result.reply);
    
    // Return success response
    res.json({
      reply: result.reply,
      sessionId: conversationId,
    });
  } catch (error: any) {
    console.error('Chat endpoint error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: error.errors[0]?.message || 'Invalid request',
      });
    }
    
    res.status(500).json({
      error: 'An unexpected error occurred. Please try again.',
    });
  }
});

// GET /chat/history/:sessionId
router.get('/history/:sessionId', (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }
    
    const conversation = getConversation(sessionId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    const messages = getConversationHistory(sessionId);
    
    res.json({
      conversationId: sessionId,
      messages,
    });
  } catch (error: any) {
    console.error('History endpoint error:', error);
    res.status(500).json({
      error: 'An unexpected error occurred.',
    });
  }
});

export default router;

