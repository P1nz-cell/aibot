export default function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  open,
  onClose,
}) {
  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h1>
            <span className="logo-dot"></span>
            DeepSeek 助手
          </h1>
        </div>
        <button className="new-chat-btn" onClick={onNew}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="8" y1="3" x2="8" y2="13" />
            <line x1="3" y1="8" x2="13" y2="8" />
          </svg>
          新建对话
        </button>
        <div className="chat-list">
          {conversations.length === 0 && (
            <div style={{ padding: '12px', fontSize: 13, opacity: 0.5 }}>
              暂无对话
            </div>
          )}
          {conversations.map((c) => (
            <div
              key={c.id}
              className={`chat-list-item ${c.id === activeId ? 'active' : ''}`}
              onClick={() => onSelect(c.id)}
              title={c.title}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2 3h12v8H5l-3 3V3z" />
              </svg>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {c.title}
              </span>
              <span
                className="delete-icon"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(c.id)
                }}
                title="删除对话"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 4h10M6 4V2h4v2M5 4l1 9h4l1-9" />
                </svg>
              </span>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          基于 DeepSeek API · React 实现
        </div>
      </aside>
    </>
  )
}
