import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { debounce } from '../utils/helpers';
import styles from './ChatPanel.module.css';

/**
 * @param {{
 *   messages: import('../../../shared/types').Message[],
 *   currentUser: import('../../../shared/types').User,
 *   typingUsers: Map<string, string>,
 *   isAITyping: boolean,
 *   onSendMessage: (content: string) => void,
 *   onTyping: (isTyping: boolean) => void,
 *   roomStatus: string,
 * }} props
 */
export function ChatPanel({
  messages,
  currentUser,
  typingUsers,
  isAITyping,
  onSendMessage,
  onTyping,
  roomStatus,
}) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const isTypingRef = useRef(false);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAITyping]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const stopTyping = useCallback(
    debounce(() => {
      if (isTypingRef.current) {
        onTyping(false);
        isTypingRef.current = false;
      }
    }, 1500),
    [onTyping]
  );

  const handleInputChange = (e) => {
    setInput(e.target.value);

    if (!isTypingRef.current) {
      onTyping(true);
      isTypingRef.current = true;
    }

    stopTyping();
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || roomStatus === 'closed') return;

    onSendMessage(trimmed);
    setInput('');

    if (isTypingRef.current) {
      onTyping(false);
      isTypingRef.current = false;
    }

    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isClosed = roomStatus === 'closed';

  return (
    <div className={styles.panel}>
      {/* Messages */}
      <div className={styles.messages}>
        {messages.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>💬</div>
            <p>The conversation will appear here</p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isOwn={msg.senderId === currentUser?.id}
          />
        ))}

        {/* Typing indicators */}
        <div className={styles.typingRow}>
          <TypingIndicator typingUsers={typingUsers} isAITyping={isAITyping} />
        </div>

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className={`${styles.inputArea} ${isClosed ? styles.closed : ''}`}>
        {isClosed ? (
          <div className={styles.closedNotice}>
            <span>🔒</span>
            <span>This room has been closed</span>
          </div>
        ) : (
          <>
            <textarea
              ref={inputRef}
              className={styles.input}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type your message… (Enter to send)"
              rows={1}
              maxLength={2000}
              disabled={isClosed}
            />
            <button
              className={styles.sendBtn}
              onClick={handleSend}
              disabled={!input.trim() || isClosed}
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
