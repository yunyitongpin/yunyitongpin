import { createRouter, createWebHistory } from 'vue-router'
import VideoLibraryView from '../views/VideoLibraryView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'games',
      // 首页直接展示小游戏列表。
      component: () => import('../views/GamesView.vue'),
    },
    {
      path: '/games',
      redirect: '/',
    },
    {
      path: '/videos',
      name: 'library',
      component: VideoLibraryView,
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
