<template>
  <div class="fruit-game">
    <aside class="panel">
      <div class="score-card">
        <span>当前得分</span>
        <strong>{{ score }}</strong>
        <small>最高分 {{ highScore }}</small>
      </div>

      <div class="target-card">
        <span>挑战词汇</span>
        <strong>{{ currentTarget.word }}</strong>
        <small>切中正确词语 +20 分，漏掉目标记 1 次失误</small>
      </div>

      <div class="controls">
        <button @click="startGame">开始</button>
        <button @click="pauseGame">{{ running ? '暂停' : '继续' }}</button>
        <button @click="fullReset">重置</button>
      </div>

      <div class="voice">
        <span>切开自动读词</span>
        <button :class="{ active: voiceEnabled }" @click="voiceEnabled = true">开启</button>
        <button :class="{ active: !voiceEnabled }" @click="voiceEnabled = false">关闭</button>
        <button @click="speakWord(currentTarget.word)">试听</button>
      </div>

      <p class="misses">失误：{{ misses }} / 3</p>
    </aside>

    <div class="canvas-wrap">
      <canvas ref="canvasRef" class="game-canvas" width="760" height="520"></canvas>
      <div v-if="gameOver" class="overlay">
        <div class="modal">
          <h3>游戏结束</h3>
          <p>最终得分：{{ score }}</p>
          <button @click="fullReset">重新开局</button>
        </div>
      </div>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { allVocabulary } from '../../data/addedGameData'
import { distractors, sample, shuffle } from '../../utils/random'

const W = 760
const H = 520
const colors = ['#f97316', '#16a34a', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6']

const canvasRef = ref(null)
const score = ref(0)
const highScore = ref(0)
const misses = ref(0)
const currentTarget = ref(allVocabulary[0])
const running = ref(false)
const gameOver = ref(false)
const voiceEnabled = ref(true)
const feedback = ref('点击画布中飞出的目标词语。')
const feedbackKind = ref('')
let canvas = null
let ctx = null
let fruits = []
let animationId = null
let nextFruitTimer = null

function makeFruit(item, correct, index) {
  return {
    word: item.word,
    correct,
    x: 90 + index * 130 + Math.random() * 36,
    y: H + 45 + Math.random() * 70,
    vx: -1.4 + Math.random() * 2.8,
    vy: -(7.5 + Math.random() * 2.8),
    gravity: 0.13,
    r: 38,
    color: colors[index % colors.length],
    sliced: false,
  }
}

function createFruits() {
  currentTarget.value = sample(allVocabulary)
  const options = shuffle([
    currentTarget.value,
    ...distractors(allVocabulary, currentTarget.value, 4),
  ])
  fruits = options.map((item, index) => makeFruit(item, item.word === currentTarget.value.word, index))
}

function drawFruit(fruit) {
  if (fruit.sliced) {
    return
  }
  ctx.save()
  ctx.fillStyle = fruit.color
  ctx.beginPath()
  ctx.arc(fruit.x, fruit.y, fruit.r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.28)'
  ctx.beginPath()
  ctx.arc(fruit.x - 12, fruit.y - 12, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'white'
  ctx.font = '700 22px "Segoe UI", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(fruit.word, fruit.x, fruit.y)
  ctx.restore()
}

function drawScene() {
  if (!ctx) {
    return
  }
  ctx.clearRect(0, 0, W, H)
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#ecfeff')
  bg.addColorStop(1, '#f7fee7')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = '#174236'
  ctx.font = '16px "Segoe UI", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(`目标：${currentTarget.value.word}`, 22, 30)

  fruits.forEach(drawFruit)
}

function updateFruits() {
  if (!running.value || gameOver.value) {
    return
  }
  fruits.forEach((fruit) => {
    if (fruit.sliced) {
      return
    }
    fruit.x += fruit.vx
    fruit.y += fruit.vy
    fruit.vy += fruit.gravity
  })

  const target = fruits.find((fruit) => fruit.correct)
  if (target && !target.sliced && target.y - target.r > H + 30) {
    misses.value += 1
    feedback.value = `漏掉目标词语“${target.word}”。`
    feedbackKind.value = 'bad'
    if (misses.value >= 3) {
      gameOver.value = true
      running.value = false
      highScore.value = Math.max(highScore.value, score.value)
    } else {
      createFruits()
    }
  }

  if (fruits.every((fruit) => fruit.sliced || fruit.y - fruit.r > H + 30)) {
    createFruits()
  }
}

function loop() {
  updateFruits()
  drawScene()
  animationId = window.requestAnimationFrame(loop)
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  }
}

function handlePointer(event) {
  if (!running.value || gameOver.value) {
    return
  }
  const point = canvasPoint(event)
  const fruit = fruits.find((item) => {
    if (item.sliced) {
      return false
    }
    return Math.hypot(point.x - item.x, point.y - item.y) <= item.r
  })
  if (!fruit) {
    return
  }

  fruit.sliced = true
  if (fruit.correct) {
    score.value += 20
    highScore.value = Math.max(highScore.value, score.value)
    feedback.value = `切中目标：${fruit.word}`
    feedbackKind.value = 'ok'
    if (voiceEnabled.value) {
      speakWord(fruit.word)
    }
    window.clearTimeout(nextFruitTimer)
    nextFruitTimer = window.setTimeout(createFruits, 320)
  } else {
    score.value = Math.max(0, score.value - 5)
    feedback.value = `切错了：${fruit.word}`
    feedbackKind.value = 'bad'
  }
}

function speakWord(word) {
  if (!window.speechSynthesis) {
    return
  }
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'zh-CN'
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

function startGame() {
  if (gameOver.value) {
    fullReset()
  }
  running.value = true
  feedback.value = '点击飞出的目标词语。'
  feedbackKind.value = ''
}

function pauseGame() {
  if (gameOver.value) {
    return
  }
  running.value = !running.value
}

function fullReset() {
  window.clearTimeout(nextFruitTimer)
  score.value = 0
  misses.value = 0
  running.value = false
  gameOver.value = false
  feedback.value = '点击画布中飞出的目标词语。'
  feedbackKind.value = ''
  createFruits()
}

onMounted(() => {
  canvas = canvasRef.value
  ctx = canvas.getContext('2d')
  canvas.addEventListener('pointerdown', handlePointer)
  createFruits()
  loop()
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(animationId)
  window.clearTimeout(nextFruitTimer)
  if (canvas) {
    canvas.removeEventListener('pointerdown', handlePointer)
  }
})
</script>

<style scoped>
.fruit-game {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 18px;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.score-card,
.target-card,
.voice {
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #f9fafb;
}

.score-card span,
.target-card span,
.voice span {
  display: block;
  color: #6b7280;
  font-size: 13px;
}

.score-card strong,
.target-card strong {
  display: block;
  margin: 6px 0;
  color: #174236;
  font-size: 32px;
}

.score-card small,
.target-card small {
  color: #6b7280;
  line-height: 1.5;
}

.controls,
.voice {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.voice span {
  flex-basis: 100%;
}

.controls button,
.voice button,
.modal button {
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  background: white;
  color: #374151;
  cursor: pointer;
}

.controls button:first-child,
.voice button.active,
.modal button {
  border-color: #2f5d50;
  background: #2f5d50;
  color: white;
}

.misses {
  margin: 0;
  color: #6b7280;
}

.canvas-wrap {
  position: relative;
}

.game-canvas {
  display: block;
  width: 100%;
  aspect-ratio: 760 / 520;
  border: 1px solid #d1d5db;
  border-radius: 18px;
  cursor: crosshair;
}

.feedback {
  grid-column: 1 / -1;
  min-height: 24px;
  margin: 0;
  color: #6b7280;
  text-align: center;
}

.feedback.ok {
  color: #16a34a;
}

.feedback.bad {
  color: #dc2626;
}

.overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.54);
}

.modal {
  width: min(340px, calc(100% - 32px));
  padding: 26px;
  border-radius: 18px;
  background: white;
  text-align: center;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin: 0 0 10px;
  color: #174236;
}

.modal p {
  margin: 0 0 16px;
  color: #4b5563;
}

@media (max-width: 820px) {
  .fruit-game {
    grid-template-columns: 1fr;
  }
}
</style>
