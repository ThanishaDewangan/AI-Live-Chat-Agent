import { z } from 'zod';

const MAX_MESSAGE_LENGTH = parseInt(process.env.MAX_MESSAGE_LENGTH || '5000', 10);

export const chatRequestSchema = z.object({
  message: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(MAX_MESSAGE_LENGTH, `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`)
    .trim(),
  sessionId: z.string().uuid().optional(),
});

export function validateChatRequest(data: unknown): { message: string; sessionId?: string } {
  return chatRequestSchema.parse(data);
}

