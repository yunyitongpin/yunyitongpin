<template>
  <div class="bomber-game">
    <canvas ref="canvasRef" class="game-canvas" width="900" height="550"></canvas>

    <div class="panel">
      <div class="mission">
        <span>轰炸目标</span>
        <strong>{{ targetWord.word }}</strong>
        <small>{{ currentLessonTitle }}</small>
      </div>
      <div class="stat">得分：{{ score }}</div>
      <div class="stat">生命：{{ lives }}</div>
      <div class="lessons">
        <button
          v-for="lesson in vocabularyLessons"
          :key="lesson.id"
          :class="{ active: currentLesson === lesson.id }"
          @click="switchLesson(lesson.id)"
        >
          {{ lesson.title }}
        </button>
      </div>
      <button class="restart" @click="resetGame">重新出击</button>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="gameOver" class="overlay">
      <div class="modal">
        <h3>任务结束</h3>
        <p>最终得分：{{ score }}</p>
        <button @click="resetGame">重新出击</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { vocabularyLessons } from '../../data/addedGameData'
import { distractors, sample, shuffle } from '../../utils/random'

const W = 900
const H = 550
const PLANE_X = W / 2
const PLANE_Y = H - 58

const canvasRef = ref(null)
const currentLesson = ref(1)
const targetWord = ref(vocabularyLessons[0].words[0])
const score = ref(0)
const lives = ref(3)
const feedback = ref('点击与目标词语匹配的拼音砖块。')
const feedbackKind = ref('')
const gameOver = ref(false)
let canvas = null
let ctx = null
let tiles = []
let animationId = null
let nextRoundTimer = null
let roundLocked = false

const currentLessonTitle = computed(
  () => vocabularyLessons.find((lesson) => lesson.id === currentLesson.value)?.title || '',
)

function getCurrentWords() {
  return vocabularyLessons.find((lesson) => lesson.id === currentLesson.value).words
}

function makeTile(item, correct, index) {
  const text = item.pinyin
  return {
    text,
    word: item.word,
    correct,
    x: 80 + index * 205 + Math.random() * 34,
    y: -70 - Math.random() * 170,
    w: Math.max(112, text.length * 10 + 36),
    h: 42,
    speed: 1.1 + Math.random() * 0.7,
  }
}

function loadRound() {
  if (gameOver.value) {
    return
  }
  const words = getCurrentWords()
  targetWord.value = sample(words)
  const options = shuffle([
    targetWord.value,
    ...distractors(words, targetWord.value, 3),
  ])
  tiles = options.map((item, index) => makeTile(item, item.word === targetWord.value.word, index))
  roundLocked = false
}

function drawPlane() {
  ctx.save()
  ctx.translate(PLANE_X, PLANE_Y)
  ctx.fillStyle = '#174236'
  ctx.beginPath()
  ctx.moveTo(0, -28)
  ctx.lineTo(34, 24)
  ctx.lineTo(0, 12)
  ctx.lineTo(-34, 24)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#f59e0b'
  ctx.beginPath()
  ctx.arc(0, 0, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawTiles() {
  ctx.font = '20px "Segoe UI", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  tiles.forEach((tile) => {
    ctx.fillStyle = tile.correct ? '#fef3c7' : '#ffffff'
    ctx.strokeStyle = tile.correct ? '#f59e0b' : '#cbd5e1'
    ctx.lineWidth = 2
    roundRect(ctx, tile.x, tile.y, tile.w, tile.h, 12)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#174236'
    ctx.fillText(tile.text, tile.x + tile.w / 2, tile.y + tile.h / 2)
  })
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath()
  context.moveTo(x + radius, y)
  context.lineTo(x + width - radius, y)
  context.quadraticCurveTo(x + width, y, x + width, y + radius)
  context.lineTo(x + width, y + height - radius)
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  context.lineTo(x + radius, y + height)
  context.quadraticCurveTo(x, y + height, x, y + height - radius)
  context.lineTo(x, y + radius)
  context.quadraticCurveTo(x, y, x + radius, y)
  context.closePath()
}

function drawScene() {
  if (!ctx) {
    return
  }
  ctx.clearRect(0, 0, W, H)
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#e0f2fe')
  bg.addColorStop(1, '#f0fdf4')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = 'rgba(47, 93, 80, 0.1)'
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath()
    ctx.arc(110 + i * 160, 110 + ((i % 2) * 60), 42, 0, Math.PI * 2)
    ctx.fill()
  }

  drawPlane()
  drawTiles()
}

function loop() {
  tiles.forEach((tile) => {
    tile.y += tile.speed
  })

  const missedCorrect = tiles.find((tile) => tile.correct && tile.y > H)
  if (missedCorrect && !roundLocked) {
    handleMiss()
  }

  drawScene()
  animationId = window.requestAnimationFrame(loop)
}

function speak(word) {
  if (!window.speechSynthesis) {
    return
  }
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'zh-CN'
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  }
}

function handleClick(event) {
  if (gameOver.value || roundLocked) {
    return
  }
  const point = canvasPoint(event)
  const tile = tiles.find(
    (item) =>
      point.x >= item.x &&
      point.x <= item.x + item.w &&
      point.y >= item.y &&
      point.y <= item.y + item.h,
  )
  if (!tile) {
    return
  }

  roundLocked = true
  if (tile.correct) {
    score.value += 10
    feedback.value = `命中：${tile.word} / ${tile.text}`
    feedbackKind.value = 'ok'
    speak(tile.word)
  } else {
    lives.value -= 1
    feedback.value = `误击：${tile.word}。目标是 ${targetWord.value.word}。`
    feedbackKind.value = 'bad'
  }
  scheduleNextRound()
}

function handleMiss() {
  roundLocked = true
  lives.value -= 1
  feedback.value = `目标 ${targetWord.value.word} 漏掉了。`
  feedbackKind.value = 'bad'
  scheduleNextRound()
}

function scheduleNextRound() {
  if (lives.value <= 0) {
    gameOver.value = true
    return
  }
  window.clearTimeout(nextRoundTimer)
  nextRoundTimer = window.setTimeout(loadRound, 750)
}

function switchLesson(id) {
  currentLesson.value = id
  resetGame()
}

function resetGame() {
  window.clearTimeout(nextRoundTimer)
  score.value = 0
  lives.value = 3
  gameOver.value = false
  feedback.value = '点击与目标词语匹配的拼音砖块。'
  feedbackKind.value = ''
  loadRound()
}

onMounted(() => {
  canvas = canvasRef.value
  ctx = canvas.getContext('2d')
  canvas.addEventListener('click', handleClick)
  resetGame()
  loop()
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(animationId)
  window.clearTimeout(nextRoundTimer)
  if (canvas) {
    canvas.removeEventListener('click', handleClick)
  }
})
</script>

<style scoped>
.bomber-game {
  position: relative;
}

.game-canvas {
  display: block;
  width: 100%;
  max-width: 900px;
  aspect-ratio: 900 / 550;
  margin: 0 auto 16px;
  border: 1px solid #d1d5db;
  border-radius: 18px;
  cursor: crosshair;
}

.panel {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.mission {
  display: flex;
  flex-direction: column;
  min-width: 150px;
  padding: 10px 14px;
  border-radius: 14px;
  background: #f0f7f4;
}

.mission span,
.mission small {
  color: #6b7280;
  font-size: 12px;
}

.mission strong {
  color: #174236;
  font-size: 26px;
}

.stat {
  padding: 10px 14px;
  border-radius: 12px;
  background: #f9fafb;
  color: #2f5d50;
  font-weight: 700;
}

.lessons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.lessons button,
.restart,
.modal button {
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  background: white;
  color: #374151;
  cursor: pointer;
}

.lessons button.active,
.restart,
.modal button {
  border-color: #2f5d50;
  background: #2f5d50;
  color: white;
}

.feedback {
  min-height: 24px;
  margin: 16px 0 0;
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
</style>
