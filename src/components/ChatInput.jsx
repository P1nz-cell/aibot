import { useState, useRef, useEffect } from 'react'

export default function ChatInput({ onSend, onStop, isStreaming, disabled }) {
  const [text, setText] = useState('')
  const textareaRef = useRef(null)

  // 自动调整高度
  useEffect(() => {
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'
    }
  }, [text])

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="input-area">
      <div className="input-wrapper">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入消息，Enter 发送，Shift+Enter 换行"
          rows={1}
        />
        {isStreaming ? (
          <button className="send-btn stop-btn" onClick={onStop} title="停止生成">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <rect x="3" y="3" width="10" height="10" rx="2" />
            </svg>
          </button>
        ) : (
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={disabled || !text.trim()}
            title="发送"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
              <path d="M2.5 9L15.5 2.5L12 9L15.5 15.5L2.5 9Z" />
            </svg>
          </button>
        )}
      </div>
      <div className="input-hint">
        DeepSeek 智能助手 · 内容由 AI 生成，仅供参考
      </div>
    </div>
  )
}
