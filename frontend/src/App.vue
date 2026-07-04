<template>
  <div class="app">
    <div class="site-backdrop" aria-hidden="true"></div>

    <nav class="navbar">
      <div class="navbar-inner">
        <RouterLink to="/" class="brand">
          <span class="brand-mark">字</span>
          <span class="brand-text">
            <strong>AIGC 国际中文</strong>
            <small>Character Learning Studio</small>
          </span>
        </RouterLink>

        <div class="nav-links">
          <RouterLink to="/">汉字游戏</RouterLink>
          <RouterLink to="/videos">汉字视频</RouterLink>
        </div>
      </div>
    </nav>

    <section class="module-dock" aria-label="内容模块导航">
      <div class="module-dock-inner">
        <RouterLink
          v-for="module in modules"
          :key="module.key"
          :to="module.to"
          class="module-card"
          :class="[module.theme, { active: isModuleActive(module) }]"
        >
          <div class="module-copy">
            <span class="module-kicker">{{ module.kicker }}</span>
            <h2>{{ module.title }}</h2>
            <p>{{ module.description }}</p>
            <span class="module-action">{{ module.action }}</span>
          </div>

          <div class="module-meta">
            <strong>{{ module.metric }}</strong>
            <span>{{ module.unit }}</span>
          </div>

          <div class="module-visual" aria-hidden="true">
            <span>{{ module.visual }}</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <RouterView />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { gsap } from 'gsap'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { games } from './data/games'
import { videoLessons } from './data/videoLessons'

const route = useRoute()

const modules = [
  {
    key: 'games',
    to: '/',
    theme: 'games-module',
    kicker: 'Module 01',
    title: '汉字游戏',
    description: '互动闯关、拼音识别、字源理解和词语语境练习集中在这里完成。',
    action: '进入练习场',
    metric: games.length,
    unit: '个玩法',
    visual: '游',
  },
  {
    key: 'videos',
    to: '/videos',
    theme: 'videos-module',
    kicker: 'Module 02',
    title: '汉字视频',
    description: 'AIGC 短视频脚本、提示词、教学目标和课后任务统一管理。',
    action: '查看资源库',
    metric: videoLessons.length,
    unit: '套资源',
    visual: '影',
  },
]

function isModuleActive(module) {
  return module.key === 'games' ? route.name === 'games' : route.name === 'library'
}

let animationContext

onMounted(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion) {
    return
  }

  animationContext = gsap.context(() => {
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

    timeline
      .from('.navbar', { y: -18, opacity: 0, duration: 0.55 })
      .from('.module-card', { y: 28, opacity: 0, duration: 0.7, stagger: 0.08 }, '-=0.25')
  })
})

onUnmounted(() => {
  animationContext?.revert()
})
</script>

<style scoped>
.app {
  position: relative;
  min-height: 100vh;
  overflow-x: clip;
  background:
    linear-gradient(180deg, #f7f1e8 0%, #f6f8fb 36%, #edf5f1 100%),
    linear-gradient(120deg, rgba(140, 30, 34, 0.08), transparent 38%),
    linear-gradient(300deg, rgba(22, 74, 121, 0.08), transparent 42%);
  color: #17211d;
}

.site-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgba(25, 52, 48, 0.035) 1px, transparent 1px),
    linear-gradient(180deg, rgba(25, 52, 48, 0.035) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.82), rgba(0, 0, 0, 0.08));
}

.navbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(255, 255, 255, 0.82);
  border-bottom: 1px solid rgba(25, 52, 48, 0.12);
  box-shadow: 0 16px 42px rgba(23, 33, 29, 0.08);
  backdrop-filter: blur(18px);
}

.navbar-inner {
  max-width: 1180px;
  margin: 0 auto;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #13251f;
  font-weight: 700;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 8px;
  background: linear-gradient(135deg, #173f38, #8c1e22);
  color: white;
  font-size: 18px;
  box-shadow: 0 12px 24px rgba(23, 63, 56, 0.22);
}

.brand-text {
  display: grid;
  gap: 1px;
}

.brand-text strong {
  font-size: 16px;
  letter-spacing: 0;
}

.brand-text small {
  color: #6b756f;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nav-links {
  display: flex;
  gap: 6px;
  padding: 4px;
  border: 1px solid rgba(25, 52, 48, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
}

.nav-links a {
  padding: 9px 16px;
  border-radius: 999px;
  text-decoration: none;
  color: #52605a;
  font-size: 15px;
  transition: 0.2s;
}

.nav-links a:hover {
  background: rgba(23, 63, 56, 0.08);
  color: #173f38;
}

.nav-links a.router-link-active {
  background: #173f38;
  color: white;
  box-shadow: 0 10px 22px rgba(23, 63, 56, 0.2);
}

.module-dock {
  position: relative;
  z-index: 1;
  padding: 22px 24px 0;
}

.module-dock-inner {
  max-width: 1180px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.module-card {
  position: relative;
  min-height: 188px;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 18px;
  padding: 24px;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  color: inherit;
  text-decoration: none;
  isolation: isolate;
  box-shadow: 0 24px 58px rgba(23, 33, 29, 0.1);
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease,
    border-color 0.22s ease;
}

.module-card::before {
  position: absolute;
  inset: 0;
  z-index: -2;
  content: '';
  opacity: 0.96;
}

.module-card:hover {
  transform: translateY(-4px);
  border-color: rgba(23, 63, 56, 0.28);
  box-shadow: 0 30px 70px rgba(23, 33, 29, 0.16);
}

.module-card.active {
  border-color: rgba(255, 255, 255, 0.36);
}

.module-card.games-module::before {
  background:
    linear-gradient(135deg, rgba(23, 63, 56, 0.96), rgba(47, 93, 80, 0.92)),
    #173f38;
}

.module-card.videos-module::before {
  background:
    linear-gradient(135deg, rgba(129, 39, 42, 0.96), rgba(22, 74, 121, 0.92)),
    #81272a;
}

.module-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
}

.module-kicker {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.module-card h2 {
  margin: 12px 0 8px;
  color: white;
  font-size: 34px;
  font-weight: 800;
  letter-spacing: 0;
  line-height: 1.12;
}

.module-card p {
  max-width: 430px;
  margin: 0;
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.7;
}

.module-action {
  margin-top: auto;
  padding-top: 18px;
  color: white;
  font-size: 14px;
  font-weight: 700;
}

.module-action::after {
  padding-left: 8px;
  content: '→';
}

.module-meta {
  align-self: start;
  display: grid;
  min-width: 86px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  color: white;
  text-align: right;
}

.module-meta strong {
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
}

.module-meta span {
  margin-top: 5px;
  color: rgba(255, 255, 255, 0.74);
  font-size: 12px;
}

.module-visual {
  position: absolute;
  right: 22px;
  bottom: -26px;
  color: rgba(255, 255, 255, 0.18);
  font-size: 134px;
  font-weight: 900;
  line-height: 1;
  pointer-events: none;
}

@media (max-width: 640px) {
  .navbar-inner {
    align-items: flex-start;
    flex-direction: column;
  }

  .brand-text {
    display: grid;
  }

  .nav-links {
    width: 100%;
  }

  .nav-links a {
    flex: 1;
    text-align: center;
  }

  .module-dock {
    padding: 18px 16px 0;
  }

  .module-dock-inner {
    grid-template-columns: 1fr;
  }

  .module-card {
    min-height: 170px;
    grid-template-columns: 1fr;
    padding: 20px;
  }

  .module-card h2 {
    font-size: 30px;
  }

  .module-meta {
    position: absolute;
    top: 18px;
    right: 18px;
  }
}
</style>
