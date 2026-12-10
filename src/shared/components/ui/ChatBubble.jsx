import React from 'react';

export function ChatBubble({
  message,
  senderName,
  timestamp,
  isOwn = false,
  className = '',
}) {
  return (
    <div
      className={`sp-chat-row ${
        isOwn ? 'sp-chat-row--own' : 'sp-chat-row--peer'
      } ${className}`.trim()}
    >
      <div className="sp-chat-bubble">{message}</div>
      {(senderName || timestamp) ? (
        <div className="sp-chat-meta">
          {senderName ? <span>{senderName}</span> : null}
          {senderName && timestamp ? <span> · </span> : null}
          {timestamp ? <span>{timestamp}</span> : null}
        </div>
      ) : null}
    </div>
  );
}

export default ChatBubble;
