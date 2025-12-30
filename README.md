# Spur AI Live Chat Agent

A mini AI support agent for live chat widget, built as a take-home assignment for Spur.

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Groq API key (FREE - [Get one here](https://console.groq.com/))

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your Groq API key:
```
GROQ_API_KEY=your_groq_api_key_here
PORT=3000
DATABASE_PATH=./chat.db
```

**Get a FREE Groq API key:**
1. Go to https://console.groq.com/
2. Sign up (completely free, no credit card required)
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and add it to your `.env` file

4. Initialize the database:
```bash
npm run migrate
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:3000`

### Frontend Setup

1. Navigate to the frontend directory (in a new terminal):
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

##  Project Structure

```
supr/
├── backend/
│   ├── src/
│   │   ├── server.ts          # Express server setup
│   │   ├── routes/
│   │   │   └── chat.ts        # Chat API routes
│   │   ├── services/
│   │   │   ├── llm.ts         # Groq API integration
│   │   │   └── conversation.ts # Conversation management
│   │   ├── db/
│   │   │   ├── schema.ts      # Database schema
│   │   │   └── migrations.ts  # DB migrations
│   │   ├── types/
│   │   │   └── index.ts       # TypeScript types
│   │   └── utils/
│   │       └── validation.ts  # Input validation
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── +page.svelte   # Main chat page
│   │   ├── lib/
│   │   │   ├── components/
│   │   │   │   └── ChatWidget.svelte
│   │   │   └── api.ts         # API client
│   └── package.json
└── README.md
```

##  Architecture Overview

### Backend Architecture

The backend follows a layered architecture:

1. **Routes Layer** (`routes/chat.ts`): Handles HTTP requests, validation, and responses
2. **Services Layer**:
   - `llm.ts`: Encapsulates Groq API integration (free LLM service)
   - `conversation.ts`: Manages conversation and message persistence
3. **Database Layer** (`db/schema.ts`): SQLite database schema and initialization
4. **Utils Layer** (`utils/validation.ts`): Input validation using Zod

### Key Design Decisions

1. **Session Management**: Conversations are identified by UUIDs stored in localStorage on the frontend
2. **Message History**: Limited to last 20 messages in LLM context to manage token usage
3. **Error Handling**: Comprehensive error handling at multiple layers with user-friendly messages
4. **Database**: SQLite for simplicity, easily migratable to PostgreSQL

### LLM Integration

- **Provider**: Groq (FREE - using llama-3.1-8b-instant model)
- **Why Groq**: Completely free API with generous rate limits, no credit card required
- **Prompting Strategy**:
  - System prompt includes FAQ knowledge base (shipping, returns, support hours)
  - Conversation history included for context (last 20 messages)
  - Max tokens: 512 for concise responses
- **Error Handling**: Handles timeouts, rate limits, invalid keys, and API errors gracefully

### API Endpoints

#### POST `/chat/message`
Send a message and get AI reply.

**Request:**
```json
{
  "message": "What's your return policy?",
  "sessionId": "optional-uuid"
}
```

**Response:**
```json
{
  "reply": "We offer a 30-day return policy...",
  "sessionId": "conversation-uuid"
}
```

#### GET `/chat/history/:sessionId`
Get conversation history.

**Response:**
```json
{
  "conversationId": "uuid",
  "messages": [
    {
      "id": "msg-id",
      "conversationId": "uuid",
      "sender": "user",
      "text": "Hello",
      "timestamp": "2024-01-01T00:00:00Z"
    }
  ]
}
```

##  Testing the Application

1. Start both backend and frontend servers
2. Open `http://localhost:5173` in your browser
3. Try asking questions like:
   - "What's your return policy?"
   - "Do you ship to USA?"
   - "What are your support hours?"
   - "How much is shipping?"

##  Robustness Features

- **Input Validation**: Empty messages rejected, max length enforced (5000 chars)
- **Error Handling**: All LLM API errors caught and returned as user-friendly messages
- **Session Persistence**: Conversations persist across page reloads
- **Graceful Degradation**: App continues to work even if history loading fails
- **No Hard-coded Secrets**: All secrets via environment variables

##  Deployment

### Backend Deployment (e.g., Render)

1. Set environment variables:
   - `GROQ_API_KEY` (get free key at https://console.groq.com/)
   - `PORT` (auto-set by Render)
   - `DATABASE_PATH` (use absolute path)

2. Build command: `npm run build`
3. Start command: `npm start`

### Frontend Deployment (e.g., Vercel/Netlify)

1. Set environment variable:
   - `VITE_API_URL` (your backend URL)

2. Build command: `npm run build`
3. Output directory: `dist`

##  Trade-offs & Future Improvements

### Trade-offs Made

1. **SQLite over PostgreSQL**: Chosen for simplicity in the exercise, but schema is easily migratable
2. **Hardcoded FAQ**: FAQ knowledge is in the system prompt rather than a database for simplicity
3. **No Authentication**: Skipped for the exercise, but easy to add with middleware
4. **Simple UI**: Focused on functionality over fancy design

### If I Had More Time...

1. **Enhanced FAQ System**: Store FAQs in database with vector embeddings for semantic search
2. **Rate Limiting**: Add rate limiting per session/IP
3. **Message Streaming**: Stream LLM responses for better UX
4. **Multi-channel Support**: Abstract the chat interface to support WhatsApp, Instagram, etc.
5. **Analytics**: Add conversation analytics and metrics
6. **Testing**: Add unit and integration tests
7. **Docker**: Add Docker setup for easy deployment
8. **WebSocket**: Real-time updates instead of polling

##  Troubleshooting

**Backend won't start:**
- Check that `GROQ_API_KEY` is set in `.env`
- Ensure port 3000 is not in use
- Run `npm run migrate` to initialize database

**Frontend can't connect to backend:**
- Ensure backend is running on port 3000
- Check `VITE_API_URL` in frontend `.env` (if using custom URL)

**LLM errors:**
- Verify your Groq API key is valid (get one free at https://console.groq.com/)
- Check API rate limits (Groq has generous free limits)
- Ensure you have internet connectivity
- If you see authentication errors, double-check your API key is correct


