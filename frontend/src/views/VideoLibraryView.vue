<template>
  <div ref="pageRoot" class="library">
    <header class="page-hero">
      <div class="hero-copy">
        <span class="eyebrow">Video Library</span>
        <div>
          <h1>AIGC 国际中文短视频教学资源库</h1>
          <p>面向汉字、词语与文化点的 AIGC 脚本、分镜、短视频和教学任务管理平台。</p>
        </div>

        <div class="hero-stats">
          <div v-for="item in heroMetrics" :key="item.label">
            <strong>{{ item.value }}</strong>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>

      <div class="video-reel" aria-hidden="true">
        <div v-for="item in lessons.slice(0, 3)" :key="item.id" class="reel-frame">
          <img :src="item.cover" :alt="item.title" />
          <span>{{ item.targetText }}</span>
          <p>{{ item.duration }}</p>
        </div>
      </div>
    </header>

    <main class="main">
      <section class="toolbar">
        <div>
          <span class="eyebrow">Search</span>
          <h2>短视频资源检索</h2>
          <p>可按汉字、词语、标题、等级、AIGC 工具或关键词搜索</p>
        </div>

        <label class="search-box">
          <span>⌕</span>
          <input v-model="keyword" type="text" placeholder="例如：明、休、你好、初级、数字人" />
        </label>
      </section>

      <section class="layout">
        <aside class="left-panel">
          <VideoLessonCard
            v-for="item in filteredLessons"
            :key="item.id"
            :lesson="item"
            :is-active="selectedLesson?.id === item.id"
            @select="selectLesson"
          />

          <div v-if="filteredLessons.length === 0" class="no-result">没有找到相关短视频资源</div>
        </aside>

        <VideoLessonDetail :lesson="selectedLesson" />
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { videoLessons } from '../data/videoLessons'
import VideoLessonCard from '../components/VideoLessonCard.vue'
import VideoLessonDetail from '../components/VideoLessonDetail.vue'

const keyword = ref('')
const lessons = ref(videoLessons)
const selectedLesson = ref(videoLessons[0])
const pageRoot = ref(null)

const filteredLessons = computed(() => {
  const value = keyword.value.trim().toLowerCase()

  if (!value) {
    return lessons.value
  }

  return lessons.value.filter((item) => {
    return (
      item.title.includes(value) ||
      item.targetText.includes(value) ||
      item.type.includes(value) ||
      item.level.includes(value) ||
      item.aiTool.toLowerCase().includes(value) ||
      item.keywords.some((keyword) => keyword.toLowerCase().includes(value))
    )
  })
})

const totalKeywords = computed(() => {
  const list = lessons.value.flatMap((item) => item.keywords)
  return new Set(list).size
})

const totalTasks = computed(() => {
  return lessons.value.reduce((total, item) => total + item.tasks.length, 0)
})
const heroMetrics = computed(() => [
  { value: lessons.value.length, label: '短视频' },
  { value: totalKeywords.value, label: '关键词' },
  { value: totalTasks.value, label: '教学任务' },
])

let animationContext

function selectLesson(item) {
  selectedLesson.value = item
}

function hasReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

watch(filteredLessons, (items) => {
  if (items.some((item) => item.id === selectedLesson.value?.id)) {
    return
  }

  selectedLesson.value = items[0] ?? null
})

watch(selectedLesson, async () => {
  if (hasReducedMotion()) {
    return
  }

  await nextTick()
  gsap.from('.detail-panel', { y: 18, opacity: 0, duration: 0.42, ease: 'power3.out' })
})

onMounted(() => {
  if (hasReducedMotion()) {
    return
  }

  animationContext = gsap.context(() => {
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

    timeline
      .from('.hero-copy > *', { y: 26, opacity: 0, duration: 0.72, stagger: 0.08 })
      .from('.reel-frame', { y: 28, opacity: 0, duration: 0.68, stagger: 0.08 }, '-=0.42')
      .from('.toolbar', { y: 22, opacity: 0, duration: 0.55 }, '-=0.16')
      .from('.left-panel > *', { y: 20, opacity: 0, duration: 0.48, stagger: 0.07 }, '-=0.18')
      .from('.detail-panel', { y: 24, opacity: 0, duration: 0.58 }, '-=0.24')
  }, pageRoot.value)
})

onUnmounted(() => {
  animationContext?.revert()
})
</script>

<style scoped>
.library {
  position: relative;
  z-index: 1;
}

.page-hero {
  max-width: 1180px;
  margin: 26px auto 0;
  padding: 38px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 430px;
  gap: 24px;
  align-items: center;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.94), rgba(247, 241, 232, 0.88)),
    #ffffff;
  box-shadow: 0 26px 70px rgba(23, 33, 29, 0.12);
}

.hero-copy {
  display: grid;
  gap: 22px;
}

.eyebrow {
  color: #8c1e22;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.page-hero h1 {
  margin: 0;
  color: #13251f;
  font-size: clamp(34px, 4.5vw, 54px);
  font-weight: 900;
  letter-spacing: 0;
  line-height: 1.08;
}

.page-hero p {
  max-width: 660px;
  margin: 14px 0 0;
  color: #52605a;
  font-size: 18px;
  line-height: 1.8;
}

.hero-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.hero-stats div {
  min-width: 104px;
  padding: 14px 16px;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.68);
}

.hero-stats strong {
  display: block;
  color: #173f38;
  font-size: 28px;
  font-weight: 900;
  line-height: 1;
}

.hero-stats span {
  display: block;
  margin-top: 6px;
  color: #6b756f;
  font-size: 13px;
}

.video-reel {
  display: grid;
  gap: 14px;
  perspective: 900px;
}

.reel-frame {
  position: relative;
  min-height: 112px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 8px;
  background: #13251f;
  box-shadow: 0 20px 46px rgba(23, 33, 29, 0.18);
}

.reel-frame:nth-child(2) {
  transform: translateX(-18px);
}

.reel-frame:nth-child(3) {
  transform: translateX(22px);
}

.reel-frame img {
  width: 100%;
  height: 132px;
  display: block;
  object-fit: cover;
  opacity: 0.78;
}

.reel-frame span {
  position: absolute;
  left: 18px;
  bottom: 16px;
  color: white;
  font-size: 46px;
  font-weight: 900;
  line-height: 1;
  text-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.reel-frame p {
  position: absolute;
  right: 16px;
  bottom: 18px;
  margin: 0;
  padding: 5px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.86);
  color: #173f38;
  font-size: 12px;
  font-weight: 800;
}

.main {
  max-width: 1180px;
  margin: 0 auto;
  padding: 30px 24px 50px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: center;
  margin-bottom: 24px;
  padding: 22px;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.84);
  box-shadow: 0 16px 42px rgba(23, 33, 29, 0.08);
}

.toolbar h2 {
  margin: 4px 0 6px;
  color: #13251f;
  font-size: 26px;
  font-weight: 900;
}

.toolbar p {
  margin: 0;
  color: #65716b;
  line-height: 1.7;
}

.search-box {
  display: flex;
  align-items: center;
  width: 420px;
  max-width: 100%;
  padding: 0 16px;
  border: 1px solid rgba(25, 52, 48, 0.16);
  border-radius: 8px;
  background: white;
  color: #8c1e22;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.42);
}

.search-box span {
  font-size: 24px;
  line-height: 1;
}

.toolbar input {
  width: 100%;
  padding: 14px 0 14px 10px;
  border: 0;
  background: transparent;
  color: #13251f;
  font-size: 15px;
  outline: none;
}

.search-box:focus-within {
  border-color: #173f38;
  box-shadow: 0 0 0 4px rgba(23, 63, 56, 0.1);
}

.layout {
  display: grid;
  grid-template-columns: 370px 1fr;
  gap: 24px;
  align-items: start;
}

.left-panel {
  display: grid;
  gap: 16px;
}

.no-result {
  padding: 24px;
  background: white;
  border-radius: 8px;
  color: #6b7280;
  text-align: center;
}

@media (max-width: 1080px) {
  .page-hero {
    grid-template-columns: 1fr;
  }

  .video-reel {
    grid-template-columns: repeat(3, 1fr);
  }

  .reel-frame:nth-child(2),
  .reel-frame:nth-child(3) {
    transform: none;
  }
}

@media (max-width: 900px) {
  .page-hero {
    margin: 18px 16px 0;
    padding: 24px;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box {
    width: 100%;
  }

  .layout {
    grid-template-columns: 1fr;
  }

  .video-reel {
    grid-template-columns: 1fr;
  }
}
</style>
