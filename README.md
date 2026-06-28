# 🤖 DeepSeek 智能助手

基于 **DeepSeek API** 的 React 聊天机器人网页应用，支持流式对话、多轮上下文记忆、Markdown 渲染与多会话管理。

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white) ![DeepSeek](https://img.shields.io/badge/DeepSeek-API-4D6BFE) ![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)

## ✨ 功能特性

- **⚡ 流式对话** — 基于 SSE 流式响应，打字机效果实时显示 AI 回复
- **🧠 多轮上下文** — 自动维护对话历史，AI 能记住前文内容
- **📝 Markdown 渲染** — 支持代码高亮、表格、列表、引用等富文本格式
- **💬 多会话管理** — 侧边栏管理多个独立对话，localStorage 本地持久化
- **⏹️ 停止生成** — 流式输出过程中可随时中断，保留已生成内容
- **📱 响应式设计** — 完美适配桌面和移动端（侧边栏抽屉式）
- **🎯 欢迎引导** — 提供快捷问题卡片，点击即问

## 🖼️ 界面预览

```
┌─────────────┬──────────────────────────────────┐
│  DeepSeek   │  DeepSeek 智能助手  [deepseek-chat] │
│  助手        ├──────────────────────────────────┤
│             │                                  │
│  + 新建对话  │     🤖                            │
│             │     DeepSeek 智能助手              │
│  📌 对话一   │     我是你的 AI 助手...            │
│  📌 对话二   │     ┌─────────┐ ┌─────────┐      │
│             │     │ 解释代码  │ │ 写一首诗 │      │
│             │     └─────────┘ └─────────┘      │
│             │                                  │
│  基于        ├──────────────────────────────────┤
│  DeepSeek   │  [输入消息，Enter 发送...    ] [➤] │
└─────────────┴──────────────────────────────────┘
```

## 🛠️ 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端框架 | React 18 + Vite 6 | 现代化前端开发体验 |
| Markdown | react-markdown + remark-gfm + rehype-highlight | 富文本渲染与代码高亮 |
| 后端代理 | Express 4 (Node.js) | 转发 DeepSeek API，保护密钥 |
| AI 接口 | DeepSeek API | OpenAI 兼容格式 |

## 📁 项目结构

```
aibot/
├── server/
│   └── index.js            # Express 后端代理（转发 DeepSeek API + SSE 流处理）
├── src/
│   ├── main.jsx            # React 应用入口
│   ├── App.jsx             # 主应用（状态管理、会话逻辑、流式发送）
│   ├── api.js              # API 封装（流式 / 非流式）
│   ├── index.css           # 全局样式
│   └── components/
│       ├── ChatMessage.jsx # 消息气泡 + Markdown 渲染
│       ├── ChatInput.jsx   # 输入框 + 发送 / 停止按钮
│       └── Sidebar.jsx     # 会话列表侧边栏
├── public/
│   └── favicon.svg         # 站点图标
├── .env                    # API 配置（密钥、模型，不提交）
├── .gitignore
├── vite.config.js          # Vite 配置（含 /api 代理）
├── package.json
└── README.md
```

## 🚀 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/P1nz-cell/aibot.git
cd aibot
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置 API

创建 `.env` 文件：

```env
# DeepSeek API 配置
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_API_KEY=你的API密钥
DEEPSEEK_MODEL=deepseek-chat
PORT=3001
```

> API 密钥可在 [DeepSeek 开放平台](https://platform.deepseek.com/) 获取。

### 4. 启动开发服务器

```bash
npm run dev
```

将同时启动：
- 📡 后端代理：`http://localhost:3001`
- 🖥️ 前端开发服务器：`http://localhost:5173`

浏览器访问 **http://localhost:5173** 即可开始对话！

### 5. 生产构建

```bash
npm run build    # 构建前端静态文件到 dist/
npm start        # 生产模式运行（后端同时提供静态文件服务）
```

访问 `http://localhost:3001` 即可使用。

## 🏗️ 架构说明

前端 **不直接** 调用 DeepSeek API，而是通过 Express 后端代理转发，这样设计的原因：

1. **🔒 避免密钥泄露** — API Key 保存在后端 `.env` 中，不会暴露给前端
2. **🌐 解决 CORS 问题** — 浏览器直接调用 AI API 会被跨域策略拦截
3. **📦 统一流式处理** — 后端解析 DeepSeek 的 SSE 流并转发给前端

```
浏览器 ──fetch──▶ Vite 代理(5173) ──▶ Express(3001) ──▶ DeepSeek API
                     ◀── SSE 流 ────     ◀── SSE 流 ────
```

## 📝 使用说明

| 操作 | 快捷键 |
|------|--------|
| 发送消息 | `Enter` |
| 输入框换行 | `Shift + Enter` |
| 停止生成 | 点击红色 ⏹ 按钮 |
| 新建对话 | 点击侧边栏「新建对话」 |
| 清空当前对话 | 点击标题栏 🗑 图标 |

## 📄 License

MIT License - 仅供学习交流使用。
