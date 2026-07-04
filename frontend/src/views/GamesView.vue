<template>
  <div ref="pageRoot" class="games">
    <header class="page-hero">
      <div class="hero-copy">
        <span class="eyebrow">Game Studio</span>
        <div>
          <h1>国际中文汉字游戏</h1>
          <p>把汉字、拼音、字源和词语语境拆成可反复练习的互动关卡。</p>
        </div>

        <div class="hero-stats">
          <div v-for="item in heroMetrics" :key="item.label">
            <strong>{{ item.value }}</strong>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>

      <div class="hero-board" aria-hidden="true">
        <div class="board-title">
          <span>今日训练</span>
          <strong>字 · 音 · 义</strong>
        </div>
        <div class="board-grid">
          <span>识</span>
          <span>读</span>
          <span>拼</span>
          <span>义</span>
        </div>
        <div class="board-list">
          <div v-for="game in featuredGames.slice(0, 3)" :key="game.id" class="board-item">
            <span>{{ game.emoji }}</span>
            <p>{{ game.title }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="main">
      <!-- 游戏选择页 -->
      <section v-if="!activeGame" class="game-browser">
        <section class="spotlight-section">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Featured</span>
              <h2>精选挑战</h2>
            </div>
            <p>优先展示最适合课堂热身和课后自练的互动玩法。</p>
          </div>

          <div class="spotlight-grid">
            <button
              v-for="(game, index) in featuredGames"
              :key="game.id"
              class="spotlight-card"
              @click="open(game)"
            >
              <span class="spotlight-index">0{{ index + 1 }}</span>
              <span class="emoji" :style="{ background: game.color }">{{ game.emoji }}</span>
              <h3>{{ game.title }}</h3>
              <p>{{ game.description }}</p>
              <div class="tags">
                <span v-for="tag in game.tags" :key="tag">{{ tag }}</span>
              </div>
            </button>
          </div>
        </section>

        <section v-for="group in gameGroups" :key="group.category" class="category-section">
          <div class="section-heading compact">
            <div>
              <span class="eyebrow">Category</span>
              <h2>{{ group.category }}</h2>
            </div>
            <p>{{ group.games.length }} 个小游戏</p>
          </div>

          <div class="grid">
            <button v-for="game in group.games" :key="game.id" class="game-card" @click="open(game)">
              <span class="emoji" :style="{ background: game.color }">{{ game.emoji }}</span>
              <h3>{{ game.title }}</h3>
              <p class="subtitle">{{ game.titleEn }}</p>
              <p class="desc">{{ game.description }}</p>
              <p class="desc-en">{{ game.descriptionEn }}</p>
              <div class="tags">
                <span v-for="tag in game.tags" :key="tag">{{ tag }}</span>
              </div>
            </button>
          </div>
        </section>
      </section>

      <!-- 游戏进行页 -->
      <section v-else class="play">
        <div class="play-bar">
          <button class="back" @click="close">返回游戏列表</button>
          <h2>
            <span>{{ activeGame.emoji }}</span> {{ activeGame.title }}
            <small>{{ activeGame.titleEn }}</small>
          </h2>
        </div>

        <div class="play-stage">
          <component :is="gameComponents[activeGame.component]" />
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { addedGameIds, games } from '../data/games'
import OriginQuizGame from '../components/games/OriginQuizGame.vue'
import ComponentsQuizGame from '../components/games/ComponentsQuizGame.vue'
import PinyinInputGame from '../components/games/PinyinInputGame.vue'
import MemorySequenceGame from '../components/games/MemorySequenceGame.vue'
import CharMatchGame from '../components/games/CharMatchGame.vue'
import PinyinQuizGame from '../components/games/PinyinQuizGame.vue'
import CharGuessGame from '../components/games/CharGuessGame.vue'
import MeaningQuizGame from '../components/games/MeaningQuizGame.vue'
import RadicalQuizGame from '../components/games/RadicalQuizGame.vue'
import StrokeQuizGame from '../components/games/StrokeQuizGame.vue'
import StructureQuizGame from '../components/games/StructureQuizGame.vue'
import HskQuizGame from '../components/games/HskQuizGame.vue'
import ReversePinyinGame from '../components/games/ReversePinyinGame.vue'
import WordQuizGame from '../components/games/WordQuizGame.vue'
import FruitSliceWordGame from '../components/games/FruitSliceWordGame.vue'
import WordSnakeGame from '../components/games/WordSnakeGame.vue'
import CollocationMatchGame from '../components/games/CollocationMatchGame.vue'
import RadicalCompanionGame from '../components/games/RadicalCompanionGame.vue'
import SpeedTapGame from '../components/games/SpeedTapGame.vue'
import TimeAttackGame from '../components/games/TimeAttackGame.vue'
import WordScrambleGame from '../components/games/WordScrambleGame.vue'
import TrueFalseGame from '../components/games/TrueFalseGame.vue'
import FlashcardGame from '../components/games/FlashcardGame.vue'
import OddOneOutGame from '../components/games/OddOneOutGame.vue'
import TypoDetectGame from '../components/games/TypoDetectGame.vue'
import WordBomberGame from '../components/games/WordBomberGame.vue'
import WordRunGame from '../components/games/WordRunGame.vue'
import PoisonPinyinGame from '../components/games/PoisonPinyinGame.vue'

// 注册表：游戏元信息的 component 字段映射到实际组件。
const gameComponents = {
  OriginQuizGame,
  ComponentsQuizGame,
  PinyinInputGame,
  MemorySequenceGame,
  CharMatchGame,
  PinyinQuizGame,
  CharGuessGame,
  MeaningQuizGame,
  RadicalQuizGame,
  StrokeQuizGame,
  StructureQuizGame,
  HskQuizGame,
  ReversePinyinGame,
  WordQuizGame,
  FruitSliceWordGame,
  WordSnakeGame,
  CollocationMatchGame,
  RadicalCompanionGame,
  SpeedTapGame,
  TimeAttackGame,
  WordScrambleGame,
  TrueFalseGame,
  FlashcardGame,
  OddOneOutGame,
  TypoDetectGame,
  WordBomberGame,
  WordRunGame,
  PoisonPinyinGame,
}

const activeGame = ref(null)
const pageRoot = ref(null)
const categoryOrder = ['生词认读', '汉字理解']
const gameGroups = computed(() =>
  categoryOrder.map((category) => ({
    category,
    games: games
      .filter((game) => game.category === category)
      .slice()
      .sort((a, b) => Number(addedGameIds.has(b.id)) - Number(addedGameIds.has(a.id))),
  })),
)
const featuredGames = computed(() => games.filter((game) => addedGameIds.has(game.id)).slice(0, 4))
const totalTags = computed(() => new Set(games.flatMap((game) => game.tags)).size)
const heroMetrics = computed(() => [
  { value: games.length, label: '小游戏' },
  { value: gameGroups.value.length, label: '训练方向' },
  { value: totalTags.value, label: '知识标签' },
])

let animationContext

function open(game) {
  activeGame.value = game
  nextTick(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
}

function close() {
  activeGame.value = null
  nextTick(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
}

function hasReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

onMounted(() => {
  if (hasReducedMotion()) {
    return
  }

  animationContext = gsap.context(() => {
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

    timeline
      .from('.hero-copy > *', { y: 26, opacity: 0, duration: 0.72, stagger: 0.08 })
      .from('.hero-board', { y: 34, opacity: 0, duration: 0.78 }, '-=0.46')
      .from(
        '.spotlight-card',
        { y: 24, opacity: 0, duration: 0.58, stagger: 0.06 },
        '-=0.25',
      )
      .from('.category-section', { y: 22, opacity: 0, duration: 0.58, stagger: 0.08 }, '-=0.18')
  }, pageRoot.value)
})

watch(activeGame, async (game) => {
  if (!game || hasReducedMotion()) {
    return
  }

  await nextTick()
  gsap.from('.play-stage', { y: 24, opacity: 0, duration: 0.55, ease: 'power3.out' })
})

onUnmounted(() => {
  animationContext?.revert()
})
</script>

<style scoped>
.games {
  position: relative;
  z-index: 1;
}

.page-hero {
  max-width: 1180px;
  margin: 26px auto 0;
  padding: 38px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 24px;
  align-items: center;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.94), rgba(238, 245, 241, 0.88)),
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
  font-size: clamp(34px, 5vw, 58px);
  font-weight: 900;
  letter-spacing: 0;
  line-height: 1.08;
}

.page-hero p {
  max-width: 620px;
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

.hero-board {
  padding: 22px;
  border-radius: 8px;
  background:
    linear-gradient(145deg, rgba(23, 63, 56, 0.96), rgba(19, 37, 31, 0.94)),
    #173f38;
  color: white;
  box-shadow: 0 24px 52px rgba(23, 63, 56, 0.24);
}

.board-title {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 13px;
}

.board-title strong {
  color: white;
  font-weight: 800;
}

.board-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin: 22px 0;
}

.board-grid span {
  display: grid;
  min-height: 72px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  font-size: 36px;
  font-weight: 800;
}

.board-list {
  display: grid;
  gap: 10px;
}

.board-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
}

.board-item span {
  font-size: 24px;
}

.board-item p {
  margin: 0;
  color: white;
  font-size: 14px;
  line-height: 1.2;
}

.main {
  max-width: 1180px;
  margin: 0 auto;
  padding: 30px 24px 56px;
}

.game-browser {
  display: flex;
  flex-direction: column;
  gap: 34px;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.section-heading h2 {
  margin: 4px 0 0;
  color: #13251f;
  font-size: 28px;
  font-weight: 900;
  line-height: 1.2;
}

.section-heading p {
  max-width: 440px;
  margin: 0;
  color: #65716b;
  line-height: 1.7;
  text-align: right;
}

.section-heading.compact h2 {
  font-size: 24px;
}

.spotlight-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.spotlight-card {
  position: relative;
  min-height: 272px;
  padding: 22px;
  overflow: hidden;
  text-align: left;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(246, 248, 251, 0.94)),
    #ffffff;
  cursor: pointer;
  box-shadow: 0 20px 50px rgba(23, 33, 29, 0.1);
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease,
    border-color 0.22s ease;
}

.spotlight-card::before {
  position: absolute;
  inset: 0 0 auto;
  height: 4px;
  content: '';
  background: linear-gradient(90deg, #173f38, #8c1e22);
}

.spotlight-card:hover,
.game-card:hover {
  transform: translateY(-5px);
  border-color: rgba(23, 63, 56, 0.34);
  box-shadow: 0 28px 68px rgba(23, 33, 29, 0.15);
}

.spotlight-index {
  position: absolute;
  top: 18px;
  right: 20px;
  color: rgba(23, 63, 56, 0.12);
  font-size: 42px;
  font-weight: 900;
  line-height: 1;
}

.spotlight-card h3 {
  margin: 18px 0 10px;
  color: #13251f;
  font-size: 22px;
  font-weight: 900;
}

.spotlight-card p {
  margin: 0 0 16px;
  color: #52605a;
  line-height: 1.7;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

@media (max-width: 1024px) {
  .page-hero {
    grid-template-columns: 1fr;
  }

  .spotlight-grid,
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

.game-card {
  text-align: left;
  padding: 22px;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  box-shadow: 0 16px 42px rgba(23, 33, 29, 0.08);
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease,
    border-color 0.22s ease;
}

.emoji {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 8px;
  color: white;
  font-size: 28px;
  margin-bottom: 16px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24);
}

.game-card h3 {
  margin: 0 0 2px;
  color: #13251f;
  font-size: 19px;
  font-weight: 800;
}

.game-card .subtitle {
  margin: 0 0 12px;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0;
  color: #8c1e22;
}

.game-card .desc {
  margin: 0 0 8px;
  color: #4b5563;
  line-height: 1.6;
  font-size: 14px;
}

.game-card .desc-en {
  margin: 0 0 14px;
  color: #9ca3af;
  line-height: 1.55;
  font-size: 12.5px;
}

.tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tags span {
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(23, 63, 56, 0.08);
  color: #34453f;
  font-size: 12px;
  font-weight: 700;
}

.play-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.back {
  padding: 10px 16px;
  border: 1px solid rgba(25, 52, 48, 0.18);
  border-radius: 8px;
  background: white;
  color: #173f38;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: 0.2s;
}

.back:hover {
  border-color: #173f38;
  box-shadow: 0 12px 28px rgba(23, 63, 56, 0.12);
}

.play-bar h2 {
  margin: 0;
  color: #13251f;
  font-size: 22px;
  font-weight: 900;
}

.play-bar h2 small {
  display: block;
  margin-top: 2px;
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
}

.play-stage {
  padding: 28px;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background: white;
  box-shadow: 0 22px 58px rgba(23, 33, 29, 0.1);
}

@media (max-width: 640px) {
  .page-hero {
    margin: 18px 16px 0;
    padding: 24px;
  }

  .hero-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .hero-stats div {
    min-width: 0;
    padding: 12px 10px;
  }

  .board-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .main {
    padding: 24px 16px 44px;
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .section-heading p {
    text-align: left;
  }

  .spotlight-grid,
  .grid {
    grid-template-columns: 1fr;
  }

  .play-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
