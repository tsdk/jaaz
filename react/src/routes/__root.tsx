/**
 * TanStack Router 根路由（文件约定：routes/__root.tsx）
 *
 * 【Outlet】渲染当前匹配到的子路由页面（首页、画布 assets、知识库等）
 * 【TanStackRouterDevtools】仅开发辅助，打包配置可按需排除
 * 【errorComponent】子路由抛出错误时用 ErrorBoundary 接住
 */
import ErrorBoundary from '@/components/common/ErrorBoundary'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

export const Route = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <TanStackRouterDevtools />
    </>
  ),
  errorComponent: ErrorBoundary,
})
