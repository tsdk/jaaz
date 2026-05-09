import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/canvas/:id',
      name: 'canvas',
      component: () => import('@/views/CanvasView.vue'),
      props: (route) => ({
        id: route.params.id as string,
        sessionId: (route.query.sessionId as string) || '',
      }),
    },
    {
      path: '/assets',
      name: 'assets',
      component: () => import('@/views/AssetsView.vue'),
    },
    {
      path: '/knowledge',
      name: 'knowledge',
      component: () => import('@/views/KnowledgeView.vue'),
    },
    {
      path: '/agent_studio',
      name: 'agent_studio',
      component: () => import('@/views/AgentStudioView.vue'),
    },
  ],
})
