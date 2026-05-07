/**
 * React 渲染入口（浏览器 / Electron 渲染进程）
 *
 * 【挂载顺序】PostHog（可选分析）→ SocketProvider（WebSocket 全局上下文）→ App（路由与业务壳）
 * 【样式】@/assets/style/index.css 全局样式入口
 *
 * 【注意】Electron 环境下能力通过 window.electronAPI（preload 注入），勿在渲染进程直接使用 Node API
 */
import { SocketProvider } from '@/contexts/socket'
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { PostHogProvider } from 'posthog-js/react'
import '@/assets/style/index.css'

/** PostHog 上报地址（环境变量来自 .env / CI） */
const options = {
  api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
}

const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <PostHogProvider apiKey={import.meta.env.VITE_PUBLIC_POSTHOG_KEY} options={options}>
        <SocketProvider>
          <App />
        </SocketProvider>
      </PostHogProvider>
    </StrictMode>
  )
}
