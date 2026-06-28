import { useState, useRef, useEffect, useCallback } from 'react'
import { sendChatStream } from './api'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'
import Sidebar from './components/Sidebar'

const STORAGE_KEY = 'deepseek_conversations'

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function loadConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const SUGGESTIONS = [
  { title: '解释一段代码', desc: '帮我理解这段代码的作用' },
  { title: '写一首诗', desc: '关于秋天与思念的现代诗' },
  { title: '旅行攻略', desc: '推荐三天两夜的杭州行程' },
  { title: '学习建议', desc: '如何高效学习 React？' },
]

export default function App() {
  const [conversations, setConversations] = useState(loadConversations)
  const [activeId, setActiveId] = useState(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const messagesEndRef = useRef(null)
  const abortRef = useRef(null)

  // 持久化
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
  }, [conversations])

  // 默认选中第一个对话
  useEffect(() => {
    if (!activeId && conversations.length > 0) {
      setActiveId(conversations[0].id)
    }
  }, [conversations, activeId])

  const activeConversation = conversations.find((c) => c.id === activeId)

  // 自动滚动到底部
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [activeConversation?.messages, scrollToBottom])

  const createConversation = () => {
    const newConv = { id: uid(), title: '新对话', messages: [] }
    setConversations((prev) => [newConv, ...prev])
    setActiveId(newConv.id)
    setError('')
    setSidebarOpen(false)
  }

  const deleteConversation = (id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id))
    if (activeId === id) setActiveId(null)
  }

  const updateConversation = (id, updater) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updater(c) : c))
    )
  }

  // 流式发送
  const handleSend = async (text) => {
    setError('')
    let convId = activeId

    // 如果没有当前对话，创建一个
    if (!activeConversation) {
      convId = uid()
      const newConv = {
        id: convId,
        title: text.slice(0, 20) || '新对话',
        messages: [],
      }
      setConversations((prev) => [newConv, ...prev])
      setActiveId(convId)
    }

    const userMsg = { id: uid(), role: 'user', content: text }
    const assistantMsg = { id: uid(), role: 'assistant', content: '' }

    // 添加用户消息和空的助手消息
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c
        const updated = {
          ...c,
          messages: [...c.messages, userMsg, assistantMsg],
        }
        if (c.messages.length === 0) {
          updated.title = text.slice(0, 20)
        }
        return updated
      })
    )

    setIsStreaming(true)
    const controller = new AbortController()
    abortRef.current = controller

    // 构建发送给 API 的消息（含上下文）
    const history = (activeConversation?.messages || []).map((m) => ({
      role: m.role,
      content: m.content,
    }))
    const apiMessages = [
      {
        role: 'system',
        content: '你是 DeepSeek 智能助手，请用中文友好地回答用户的问题。',
      },
      ...history,
      { role: 'user', content: text },
    ]

    try {
      await sendChatStream(apiMessages, {
        signal: controller.signal,
        onChunk: (_delta, full) => {
          updateConversation(convId, (c) => ({
            ...c,
            messages: c.messages.map((m) =>
              m.id === assistantMsg.id ? { ...m, content: full } : m
            ),
          }))
        },
      })
    } catch (e) {
      if (e.name === 'AbortError') {
        // 用户主动停止，保留已生成内容
      } else {
        setError(e.message)
        updateConversation(convId, (c) => ({
          ...c,
          messages: c.messages.filter((m) => m.id !== assistantMsg.id),
        }))
      }
    } finally {
      setIsStreaming(false)
      abortRef.current = null
    }
  }

  const handleStop = () => {
    abortRef.current?.abort()
  }

  const handleClear = () => {
    if (!activeConversation) return
    if (confirm('确定清空当前对话？')) {
      updateConversation(activeId, (c) => ({
        ...c,
        messages: [],
        title: '新对话',
      }))
    }
  }

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={(id) => {
          setActiveId(id)
          setSidebarOpen(false)
        }}
        onNew={createConversation}
        onDelete={deleteConversation}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="chat-main">
        <div className="chat-header">
          <div className="title">
            <button
              className="icon-btn mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="17" y2="6" />
                <line x1="3" y1="10" x2="17" y2="10" />
                <line x1="3" y1="14" x2="17" y2="14" />
              </svg>
            </button>
            <span>{activeConversation?.title || 'DeepSeek 智能助手'}</span>
            <span className="model-badge">deepseek-chat</span>
          </div>
          <div className="header-actions">
            {activeConversation?.messages.length > 0 && (
              <button className="icon-btn" onClick={handleClear} title="清空对话">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 5h12M7 5V3h4v2M5 5l1 10h6l1-10" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {activeConversation?.messages.length === 0 || !activeConversation ? (
          <div className="welcome">
            <div className="welcome-icon">🤖</div>
            <h2>DeepSeek 智能助手</h2>
            <p>我是你的 AI 助手，有什么可以帮你的吗？</p>
            <div className="suggestion-cards">
              {SUGGESTIONS.map((s) => (
                <div
                  key={s.title}
                  className="suggestion-card"
                  onClick={() => handleSend(s.title)}
                >
                  <div className="card-title">{s.title}</div>
                  <div className="card-desc">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="messages">
            {error && <div className="error-banner">{error}</div>}
            {activeConversation.messages.map((m) => (
              <ChatMessage
                key={m.id}
                message={m}
                isStreaming={isStreaming && m.id === activeConversation.messages[activeConversation.messages.length - 1]?.id && m.role === 'assistant'}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}

        <ChatInput
          onSend={handleSend}
          disabled={isStreaming}
          isStreaming={isStreaming}
          onStop={handleStop}
        />
      </div>
    </div>
  )
}
