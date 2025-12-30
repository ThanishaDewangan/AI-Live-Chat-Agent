<script lang="ts">
  import { onMount } from 'svelte';
  import { sendMessage, getHistory, type ChatMessage } from '../api';

  let messages: ChatMessage[] = [];
  let inputText = '';
  let isLoading = false;
  let sessionId: string | null = null;
  let error: string | null = null;
  let messagesContainer: HTMLDivElement;

  // Load session from localStorage
  onMount(() => {
    const savedSessionId = localStorage.getItem('chatSessionId');
    if (savedSessionId) {
      sessionId = savedSessionId;
      loadHistory(savedSessionId);
    }
  });

  async function loadHistory(sessionId: string) {
    try {
      const history = await getHistory(sessionId);
      messages = history.messages;
      scrollToBottom();
    } catch (err) {
      console.error('Failed to load history:', err);
      // Don't show error for history loading failures
    }
  }

  async function handleSend() {
    if (!inputText.trim() || isLoading) return;

    const userMessage = inputText.trim();
    inputText = '';
    error = null;

    // Add user message optimistically
    const tempUserMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      conversationId: sessionId || 'temp',
      sender: 'user',
      text: userMessage,
      timestamp: new Date().toISOString(),
    };
    messages = [...messages, tempUserMessage];
    scrollToBottom();

    isLoading = true;

    try {
      const response = await sendMessage(userMessage, sessionId || undefined);
      
      // Update session ID
      sessionId = response.sessionId;
      localStorage.setItem('chatSessionId', response.sessionId);

      // Replace temp message with real one and add AI reply
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        conversationId: response.sessionId,
        sender: 'ai',
        text: response.reply,
        timestamp: new Date().toISOString(),
      };

      // Remove temp message and add both real messages
      messages = messages.filter(m => m.id !== tempUserMessage.id);
      messages = [...messages, tempUserMessage, aiMessage];
      
      scrollToBottom();
    } catch (err: any) {
      error = err.message || 'Failed to send message. Please try again.';
      // Remove temp message on error
      messages = messages.filter(m => m.id !== tempUserMessage.id);
    } finally {
      isLoading = false;
    }
  }

  function handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  function scrollToBottom() {
    setTimeout(() => {
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 100);
  }

  function formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
</script>

<div class="chat-widget">
  <div class="chat-header">
    <h2>Spur Store Support</h2>
    <p class="subtitle">AI Assistant</p>
  </div>

  <div class="messages-container" bind:this={messagesContainer}>
    {#if messages.length === 0}
      <div class="empty-state">
        <p>Hi! I'm your AI support agent.</p>
        <p>Ask me about shipping, returns, support hours, or anything else!</p>
      </div>
    {:else}
      {#each messages as message (message.id)}
        <div class="message message-{message.sender}">
          <div class="message-content">
            <p>{message.text}</p>
            <span class="message-time">{formatTime(message.timestamp)}</span>
          </div>
        </div>
      {/each}
    {/if}

    {#if isLoading}
      <div class="message message-ai">
        <div class="message-content typing">
          <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <span class="typing-text">Agent is typing...</span>
        </div>
      </div>
    {/if}
  </div>

  {#if error}
    <div class="error-message">
      {error}
    </div>
  {/if}

  <div class="input-container">
    <input
      type="text"
      bind:value={inputText}
      on:keypress={handleKeyPress}
      placeholder="Type your message..."
      disabled={isLoading}
      maxlength="5000"
    />
    <button
      on:click={handleSend}
      disabled={isLoading || !inputText.trim()}
      class="send-button"
    >
      Send
    </button>
  </div>
</div>

<style>
  .chat-widget {
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-width: 800px;
    margin: 0 auto;
    background: #ffffff;
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
  }

  .chat-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 1.5rem;
    text-align: center;
  }

  .chat-header h2 {
    margin: 0 0 0.25rem 0;
    font-size: 1.5rem;
    font-weight: 600;
  }

  .chat-header .subtitle {
    margin: 0;
    font-size: 0.875rem;
    opacity: 0.9;
  }

  .messages-container {
    flex: 1;
    overflow-y: auto;
    padding: 1.5rem;
    background: #f8f9fa;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .empty-state {
    text-align: center;
    color: #6c757d;
    padding: 2rem;
    margin: auto;
  }

  .empty-state p {
    margin: 0.5rem 0;
  }

  .message {
    display: flex;
    margin-bottom: 0.5rem;
  }

  .message-user {
    justify-content: flex-end;
  }

  .message-ai {
    justify-content: flex-start;
  }

  .message-content {
    max-width: 70%;
    padding: 0.75rem 1rem;
    border-radius: 1rem;
    word-wrap: break-word;
  }

  .message-user .message-content {
    background: #667eea;
    color: white;
    border-bottom-right-radius: 0.25rem;
  }

  .message-ai .message-content {
    background: white;
    color: #333;
    border: 1px solid #e0e0e0;
    border-bottom-left-radius: 0.25rem;
  }

  .message-content p {
    margin: 0 0 0.25rem 0;
    line-height: 1.5;
  }

  .message-time {
    font-size: 0.75rem;
    opacity: 0.7;
  }

  .typing {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .typing-indicator {
    display: flex;
    gap: 0.25rem;
  }

  .typing-indicator span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #667eea;
    animation: typing 1.4s infinite;
  }

  .typing-indicator span:nth-child(2) {
    animation-delay: 0.2s;
  }

  .typing-indicator span:nth-child(3) {
    animation-delay: 0.4s;
  }

  .typing-text {
    font-size: 0.875rem;
    color: #6c757d;
    font-style: italic;
  }

  @keyframes typing {
    0%, 60%, 100% {
      transform: translateY(0);
      opacity: 0.7;
    }
    30% {
      transform: translateY(-10px);
      opacity: 1;
    }
  }

  .error-message {
    background: #fee;
    color: #c33;
    padding: 0.75rem 1rem;
    margin: 0 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
  }

  .input-container {
    display: flex;
    gap: 0.5rem;
    padding: 1rem;
    background: white;
    border-top: 1px solid #e0e0e0;
  }

  .input-container input {
    flex: 1;
    padding: 0.75rem 1rem;
    border: 1px solid #e0e0e0;
    border-radius: 0.5rem;
    font-size: 1rem;
    outline: none;
    transition: border-color 0.2s;
  }

  .input-container input:focus {
    border-color: #667eea;
  }

  .input-container input:disabled {
    background: #f5f5f5;
    cursor: not-allowed;
  }

  .send-button {
    padding: 0.75rem 1.5rem;
    background: #667eea;
    color: white;
    border: none;
    border-radius: 0.5rem;
    font-size: 1rem;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
  }

  .send-button:hover:not(:disabled) {
    background: #5568d3;
  }

  .send-button:disabled {
    background: #ccc;
    cursor: not-allowed;
  }

  /* Scrollbar styling */
  .messages-container::-webkit-scrollbar {
    width: 8px;
  }

  .messages-container::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  .messages-container::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 4px;
  }

  .messages-container::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
</style>

