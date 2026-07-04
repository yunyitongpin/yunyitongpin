<template>
  <div class="typo-game">
    <div class="hud">
      <div class="hud-item">
        <span>得分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>生命</span>
        <strong>{{ lives }}</strong>
      </div>
      <div class="hud-item">
        <span>剩余</span>
        <strong>{{ timeLeft }} 秒</strong>
      </div>
      <button class="reset" @click="resetGame">重新开始</button>
    </div>

    <div class="timer">
      <span :style="{ width: timerPercent + '%' }"></span>
    </div>

    <div class="sentence-card">
      <span>{{ sentenceParts.before }}</span>
      <button class="wrong-char" :disabled="!canAnswer" @click="markWrongChar">
        {{ currentQuestion.wrongChar }}
      </button>
      <span>{{ sentenceParts.after }}</span>
    </div>

    <div class="options">
      <button
        v-for="option in optionList"
        :key="option"
        class="option"
        :class="optionClass(option)"
        :disabled="!canAnswer"
        @click="selectOption(option)"
      >
        {{ option }}
      </button>
    </div>

    <div class="footer">
      <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
        {{ feedbackText }}
      </p>
      <button class="next" :disabled="isFinished" @click="skipQuestion">下一题</button>
    </div>

    <div v-if="isFinished" class="overlay">
      <div class="modal">
        <h3>{{ score >= 100 ? '胜利！' : '挑战结束' }}</h3>
        <p>{{ score >= 100 ? '你已经成为错别字侦探。' : '生命已用完，再来一局继续练习。' }}</p>
        <strong>{{ score }} 分</strong>
        <button @click="resetGame">再玩一次</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { typoDistractors, typoQuestions } from '../../data/addedGameData'
import { distractors, shuffle } from '../../utils/random'

const QUESTION_SECONDS = 10

const score = ref(0)
const lives = ref(3)
const timeLeft = ref(QUESTION_SECONDS)
const currentQuestion = ref(typoQuestions[0])
const optionList = ref([])
const picked = ref(null)
const canAnswer = ref(false)
const feedbackText = ref('先找出句子里的错别字，再选择正确汉字。')
const feedbackKind = ref('')
const remainingIndexes = ref([])
let timerId = null
let nextTimerId = null

const timerPercent = computed(() => Math.max(0, (timeLeft.value / QUESTION_SECONDS) * 100))
const isFinished = computed(() => score.value >= 100 || lives.value <= 0)
const sentenceParts = computed(() => {
  const { text, wrongChar } = currentQuestion.value
  const index = text.indexOf(wrongChar)
  if (index === -1) {
    return { before: text, after: '' }
  }
  return {
    before: text.slice(0, index),
    after: text.slice(index + wrongChar.length),
  }
})

function refillRemainingIndexes() {
  remainingIndexes.value = shuffle(typoQuestions.map((_, index) => index))
}

function clearTimers() {
  window.clearInterval(timerId)
  window.clearTimeout(nextTimerId)
  timerId = null
  nextTimerId = null
}

function startTimer() {
  window.clearInterval(timerId)
  timerId = window.setInterval(() => {
    timeLeft.value -= 1
    if (timeLeft.value <= 0) {
      handleTimeout()
    }
  }, 1000)
}

function buildQuestion() {
  if (!remainingIndexes.value.length) {
    refillRemainingIndexes()
  }
  const [index, ...rest] = remainingIndexes.value
  remainingIndexes.value = rest
  currentQuestion.value = typoQuestions[index]
  optionList.value = shuffle([
    currentQuestion.value.correctChar,
    ...distractors(typoDistractors, currentQuestion.value.correctChar, 3),
  ])
  picked.value = null
  canAnswer.value = true
  timeLeft.value = QUESTION_SECONDS
  feedbackKind.value = ''
  feedbackText.value = '点击红色错别字，再选择正确汉字。'
  startTimer()
}

function scheduleNext() {
  window.clearTimeout(nextTimerId)
  nextTimerId = window.setTimeout(() => {
    if (!isFinished.value) {
      buildQuestion()
    }
  }, 900)
}

function handleTimeout() {
  if (!canAnswer.value) {
    return
  }
  canAnswer.value = false
  lives.value -= 1
  feedbackKind.value = 'bad'
  feedbackText.value = `时间到，正确答案是“${currentQuestion.value.correctChar}”。`
  window.clearInterval(timerId)
  scheduleNext()
}

function markWrongChar() {
  if (!canAnswer.value) {
    return
  }
  feedbackKind.value = ''
  feedbackText.value = '找到了错别字，现在选择正确汉字。'
}

function selectOption(option) {
  if (!canAnswer.value) {
    return
  }
  picked.value = option
  canAnswer.value = false
  window.clearInterval(timerId)

  if (option === currentQuestion.value.correctChar) {
    score.value += 10
    feedbackKind.value = 'ok'
    feedbackText.value = '答对了！'
  } else {
    lives.value -= 1
    feedbackKind.value = 'bad'
    feedbackText.value = `答错了，正确答案是“${currentQuestion.value.correctChar}”。`
  }
  scheduleNext()
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option === currentQuestion.value.correctChar) {
    return 'correct'
  }
  if (option === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

function skipQuestion() {
  if (isFinished.value) {
    return
  }
  window.clearInterval(timerId)
  buildQuestion()
}

function resetGame() {
  clearTimers()
  score.value = 0
  lives.value = 3
  refillRemainingIndexes()
  buildQuestion()
}

onMounted(resetGame)
onBeforeUnmount(clearTimers)
</script>

<style scoped>
.typo-game {
  position: relative;
}

.hud {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.hud-item {
  display: flex;
  flex-direction: column;
  min-width: 82px;
  padding: 8px 16px;
  border-radius: 12px;
  background: #f0f7f4;
}

.hud-item span {
  font-size: 12px;
  color: #6b7280;
}

.hud-item strong {
  font-size: 18px;
  color: #2f5d50;
}

.reset,
.next,
.modal button {
  border: none;
  border-radius: 12px;
  background: #2f5d50;
  color: white;
  cursor: pointer;
  transition: 0.2s;
}

.reset {
  margin-left: auto;
  padding: 10px 18px;
  font-size: 14px;
}

.timer {
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: #e5e7eb;
  margin-bottom: 22px;
}

.timer span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #f59e0b;
  transition: width 0.2s;
}

.sentence-card {
  max-width: 720px;
  min-height: 122px;
  margin: 0 auto 24px;
  padding: 24px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #fffdf3;
  color: #1f2937;
  font-size: 28px;
  line-height: 1.8;
  text-align: center;
}

.wrong-char {
  display: inline-grid;
  place-items: center;
  width: 1.6em;
  height: 1.6em;
  border: 2px solid #ef4444;
  border-radius: 10px;
  background: #fee2e2;
  color: #b91c1c;
  font: inherit;
  cursor: pointer;
}

.options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  max-width: 520px;
  margin: 0 auto;
}

.option {
  aspect-ratio: 1 / 1;
  border: 1px solid #d1d5db;
  border-radius: 16px;
  background: white;
  color: #174236;
  font-size: 36px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.15s;
}

.option:hover:not(:disabled) {
  border-color: #2f5d50;
  transform: translateY(-2px);
}

.option.correct {
  background: #dcfce7;
  border-color: #16a34a;
  color: #166534;
}

.option.wrong {
  background: #fee2e2;
  border-color: #dc2626;
  color: #991b1b;
}

.option.dimmed {
  opacity: 0.45;
}

.footer {
  min-height: 76px;
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.feedback {
  margin: 0;
  color: #6b7280;
}

.feedback.ok {
  color: #16a34a;
}

.feedback.bad {
  color: #dc2626;
}

.next {
  padding: 10px 22px;
  font-size: 15px;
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
  width: min(360px, calc(100% - 32px));
  padding: 26px;
  border-radius: 18px;
  background: white;
  text-align: center;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin: 0 0 10px;
  color: #174236;
  font-size: 26px;
}

.modal p {
  margin: 0 0 14px;
  color: #4b5563;
}

.modal strong {
  display: block;
  margin-bottom: 18px;
  color: #2f5d50;
  font-size: 28px;
}

.modal button {
  padding: 10px 20px;
  font-size: 15px;
}

@media (max-width: 640px) {
  .sentence-card {
    font-size: 22px;
  }

  .options {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
