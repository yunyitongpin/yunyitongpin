<template>
  <div class="snake-game">
    <div class="hud">
      <div class="hud-item">
        <span>当前积分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>生命</span>
        <strong>{{ life }}</strong>
      </div>
      <div class="hud-item target">
        <span>目标组词</span>
        <strong>{{ targetWord[0] }} + ? = {{ targetWord }}</strong>
      </div>
    </div>

    <div class="speed-box">
      <span>速度</span>
      <button :class="{ active: currentSpeed === 550 }" @click="setSpeed(550)">超慢速</button>
      <button :class="{ active: currentSpeed === 400 }" @click="setSpeed(400)">慢速</button>
      <button :class="{ active: currentSpeed === 280 }" @click="setSpeed(280)">中速</button>
    </div>

    <canvas ref="canvasRef" class="snake-canvas" width="600" height="600"></canvas>

    <div class="buttons">
      <button @click="startGame">开始游戏</button>
      <button @click="resetAll">重新开局</button>
    </div>

    <div class="dpad">
      <button @click="setDirection('up')">↑</button>
      <button @click="setDirection('left')">←</button>
      <button @click="setDirection('down')">↓</button>
      <button @click="setDirection('right')">→</button>
    </div>

    <p class="tip" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="isFinished" class="overlay">
      <div class="modal">
        <h3>{{ score >= 100 ? '通关成功' : '游戏结束' }}</h3>
        <p>最终积分：{{ score }}</p>
        <button @click="resetAll">再来一局</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { snakeWords } from '../../data/addedGameData'
import { distractors, sample, shuffle } from '../../utils/random'

const W = 600
const H = 600
const CELL = 30
const COLS = W / CELL
const ROWS = H / CELL

const canvasRef = ref(null)
const score = ref(0)
const life = ref(3)
const targetWord = ref(snakeWords[0])
const currentSpeed = ref(400)
const gameRunning = ref(false)
const feedback = ref('方向键或屏幕按钮控制小蛇，吃到能组成目标词语的汉字。')
const feedbackKind = ref('')
let canvas = null
let ctx = null
let snake = []
let direction = 'right'
let nextDirection = 'right'
let foods = []
let moveTimer = null

const isFinished = computed(() => score.value >= 100 || life.value <= 0)

function randomCell() {
  return {
    x: Math.floor(Math.random() * COLS),
    y: Math.floor(Math.random() * ROWS),
  }
}

function sameCell(a, b) {
  return a.x === b.x && a.y === b.y
}

function resetSnake() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ]
  direction = 'right'
  nextDirection = 'right'
}

function pickRandomWord() {
  let word = sample(snakeWords)
  while (word === targetWord.value && snakeWords.length > 1) {
    word = sample(snakeWords)
  }
  targetWord.value = word
}

function createFoods() {
  const correctChar = targetWord.value[1]
  const pool = [...new Set(snakeWords.map((word) => word[1]))]
  const chars = shuffle([correctChar, ...distractors(pool, correctChar, 3)])
  foods = chars.map((char) => {
    let cell = randomCell()
    while (snake.some((part) => sameCell(part, cell)) || foods.some((food) => sameCell(food, cell))) {
      cell = randomCell()
    }
    return {
      ...cell,
      char,
      correct: char === correctChar,
    }
  })
}

function drawBoard() {
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 1
  for (let i = 0; i <= COLS; i += 1) {
    ctx.beginPath()
    ctx.moveTo(i * CELL, 0)
    ctx.lineTo(i * CELL, H)
    ctx.stroke()
  }
  for (let i = 0; i <= ROWS; i += 1) {
    ctx.beginPath()
    ctx.moveTo(0, i * CELL)
    ctx.lineTo(W, i * CELL)
    ctx.stroke()
  }
}

function drawSnake() {
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? '#174236' : '#2f5d50'
    roundCell(part.x, part.y, 8)
    ctx.fill()
    if (index === 0) {
      ctx.fillStyle = 'white'
      ctx.font = '700 22px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(targetWord.value[0], part.x * CELL + CELL / 2, part.y * CELL + CELL / 2)
    }
  })
}

function drawFoods() {
  foods.forEach((food) => {
    ctx.fillStyle = food.correct ? '#f59e0b' : '#ffffff'
    ctx.strokeStyle = food.correct ? '#d97706' : '#cbd5e1'
    ctx.lineWidth = 2
    roundCell(food.x, food.y, 10)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = food.correct ? 'white' : '#174236'
    ctx.font = '700 22px "Segoe UI", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(food.char, food.x * CELL + CELL / 2, food.y * CELL + CELL / 2)
  })
}

function roundCell(x, y, radius) {
  const px = x * CELL + 3
  const py = y * CELL + 3
  const size = CELL - 6
  ctx.beginPath()
  ctx.moveTo(px + radius, py)
  ctx.lineTo(px + size - radius, py)
  ctx.quadraticCurveTo(px + size, py, px + size, py + radius)
  ctx.lineTo(px + size, py + size - radius)
  ctx.quadraticCurveTo(px + size, py + size, px + size - radius, py + size)
  ctx.lineTo(px + radius, py + size)
  ctx.quadraticCurveTo(px, py + size, px, py + size - radius)
  ctx.lineTo(px, py + radius)
  ctx.quadraticCurveTo(px, py, px + radius, py)
  ctx.closePath()
}

function render() {
  if (!ctx) {
    return
  }
  drawBoard()
  drawFoods()
  drawSnake()
}

function moveSnake() {
  if (!gameRunning.value || isFinished.value) {
    return
  }

  direction = nextDirection
  const head = { ...snake[0] }
  if (direction === 'up') head.y -= 1
  if (direction === 'down') head.y += 1
  if (direction === 'left') head.x -= 1
  if (direction === 'right') head.x += 1
  head.x = (head.x + COLS) % COLS
  head.y = (head.y + ROWS) % ROWS

  if (snake.some((part) => sameCell(part, head))) {
    life.value -= 1
    feedback.value = '撞到自己的身体，扣 1 点生命。'
    feedbackKind.value = 'bad'
    if (life.value <= 0) {
      gameRunning.value = false
      clearInterval(moveTimer)
    }
    resetSnake()
    render()
    return
  }

  snake.unshift(head)
  const foodIndex = foods.findIndex((food) => sameCell(food, head))
  if (foodIndex >= 0) {
    handleFood(foods[foodIndex])
  } else {
    snake.pop()
  }
  render()
}

function handleFood(food) {
  if (food.correct) {
    score.value += 10
    feedback.value = `吃对了：${targetWord.value}`
    feedbackKind.value = 'ok'
    if (score.value >= 100) {
      gameRunning.value = false
      clearInterval(moveTimer)
      return
    }
    pickRandomWord()
    createFoods()
  } else {
    life.value -= 1
    snake.pop()
    feedback.value = `吃错了，目标是“${targetWord.value[1]}”。`
    feedbackKind.value = 'bad'
    createFoods()
    if (life.value <= 0) {
      gameRunning.value = false
      clearInterval(moveTimer)
    }
  }
}

function setDirection(next) {
  const blocked =
    (direction === 'up' && next === 'down') ||
    (direction === 'down' && next === 'up') ||
    (direction === 'left' && next === 'right') ||
    (direction === 'right' && next === 'left')
  if (!blocked) {
    nextDirection = next
  }
}

function keyHandler(event) {
  const map = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
  }
  if (map[event.key]) {
    event.preventDefault()
    setDirection(map[event.key])
  }
}

function startGame() {
  if (isFinished.value) {
    resetAll()
  }
  gameRunning.value = true
  clearInterval(moveTimer)
  moveTimer = window.setInterval(moveSnake, currentSpeed.value)
}

function setSpeed(speed) {
  currentSpeed.value = speed
  if (gameRunning.value) {
    startGame()
  }
}

function resetAll() {
  clearInterval(moveTimer)
  score.value = 0
  life.value = 3
  gameRunning.value = false
  feedback.value = '方向键或屏幕按钮控制小蛇，吃到能组成目标词语的汉字。'
  feedbackKind.value = ''
  resetSnake()
  pickRandomWord()
  createFoods()
  render()
}

onMounted(() => {
  canvas = canvasRef.value
  ctx = canvas.getContext('2d')
  window.addEventListener('keydown', keyHandler)
  resetAll()
})

onBeforeUnmount(() => {
  clearInterval(moveTimer)
  window.removeEventListener('keydown', keyHandler)
})
</script>

<style scoped>
.snake-game {
  position: relative;
}

.hud,
.speed-box,
.buttons,
.dpad {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.hud {
  margin-bottom: 14px;
}

.hud-item {
  display: flex;
  flex-direction: column;
  padding: 8px 16px;
  border-radius: 12px;
  background: #f0f7f4;
}

.hud-item span {
  font-size: 12px;
  color: #6b7280;
}

.hud-item strong {
  color: #2f5d50;
  font-size: 18px;
}

.hud-item.target {
  min-width: 220px;
}

.speed-box {
  margin-bottom: 12px;
  color: #6b7280;
}

.speed-box button,
.buttons button,
.dpad button,
.modal button {
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  background: white;
  color: #374151;
  cursor: pointer;
}

.speed-box button.active,
.buttons button:first-child,
.modal button {
  border-color: #2f5d50;
  background: #2f5d50;
  color: white;
}

.snake-canvas {
  display: block;
  width: min(100%, 600px);
  aspect-ratio: 1 / 1;
  margin: 0 auto 14px;
  border: 1px solid #d1d5db;
  border-radius: 18px;
  background: #f8fafc;
}

.buttons,
.dpad {
  justify-content: center;
  margin-bottom: 12px;
}

.dpad button {
  min-width: 46px;
  font-size: 18px;
}

.tip {
  min-height: 24px;
  margin: 0;
  color: #6b7280;
  text-align: center;
}

.tip.ok {
  color: #16a34a;
}

.tip.bad {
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
