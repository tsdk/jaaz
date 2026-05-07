/**
 * Vite 前端构建配置（目录：react/）
 *
 * 【开发】npm run dev → 默认端口 server.port（需与 electron/main.js 开发环境 loadURL 一致）
 * 【代理】开发模式下把 /api、/ws 转到本机 Python（默认 127.0.0.1:57988，见 PORT）
 * 【library】mode=lib 时打出 npm 库包 @jaaz/agent-ui（rollup external 列出 peer 依赖）
 *
 * @see https://vite.dev/config/
 */
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig, UserConfig } from 'vite'

/** 与 Python 服务端默认端口对齐（server/main.py 默认值）；开发代理目标 */
const PORT = 57988

export default defineConfig(({ mode }) => {
  /** 是否为组件库构建（vite build --mode lib） */
  const isLibMode = mode === 'lib'

  // 通用选项：别名 @ → src；插件含路由代码生成、React、Tailwind v4
  const config: UserConfig = {
    plugins: [
      !isLibMode &&
        TanStackRouterVite({
          target: 'react',
          autoCodeSplitting: true,
          generatedRouteTree: 'src/route-tree.gen.ts',
        }),
      react(),
      tailwindcss(),
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5174,
      proxy: {},
    },
  }

  // --- library 模式：产出 ES 格式 UMD 名 @jaaz/agent-ui， peers 不打进包 ---
  if (isLibMode) {
    config.build = {
      lib: {
        entry: path.resolve(__dirname, 'src/index.ts'),
        name: '@jaaz/agent-ui',
        fileName: (format: string) => `index.${format}.js`,
        formats: ['es'],
      },
      rollupOptions: {
        external: [
          'react',
          'react-dom',
          'react/jsx-runtime',
          '@tanstack/react-router',
          '@tanstack/react-query',
          'i18next',
          'react-i18next',
          'framer-motion',
          'motion',
          'lucide-react',
          'sonner',
          'zustand',
          'immer',
          'nanoid',
          'ahooks',
          'socket.io-client',
          'openai',
          'clsx',
          'tailwind-merge',
          'class-variance-authority',
          /@radix-ui\/.*/,
          /@tanstack\/.*/,
          /@excalidraw\/.*/,
          /@mdxeditor\/.*/,
        ],
        output: {
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'react/jsx-runtime',
          },
        },
      },
    }
  }

  // --- 本地开发：把前端请求转到 Python（REST + WebSocket） ---
  if (mode === 'development') {
    config.server = config.server || {}
    config.server.proxy = {
      '/api': {
        target: `http://127.0.0.1:${PORT}`,
        changeOrigin: true,
        // Uncomment the following if you want to remove the /api prefix when forwarding to Flask
        // rewrite: (path) => path.replace(/^\/api/, '')
      },
      // Also proxy WebSocket connections
      '/ws': {
        target: `ws://127.0.0.1:${PORT}`,
        ws: true,
      },
    }
  }

  return config
})
