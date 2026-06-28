import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

export default function ChatMessage({ message, isStreaming }) {
  const isUser = message.role === 'user'

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      <div className={`avatar ${isUser ? 'user' : 'assistant'}`}>
        {isUser ? '我' : 'AI'}
      </div>
      <div className="message-content">
        <div className={`bubble ${!isUser ? 'markdown' : ''}`}>
          {isUser ? (
            message.content
          ) : (
            <>
              {message.content ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {message.content}
                </ReactMarkdown>
              ) : isStreaming ? (
                <span className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              ) : (
                '（空回复）'
              )}
              {isStreaming && message.content && (
                <span className="cursor-blink"></span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
