<template>
  <div class="run-game">
    <div class="hud">
      <div class="hud-item">
        <span>当前分数</span>
        <strong>{{ score }} / 20</strong>
      </div>
      <div class="hud-item">
        <span>生命</span>
        <strong>{{ life }}</strong>
      </div>
      <button class="reset" @click="resetGame">重新开始</button>
    </div>

    <div class="track">
      <div class="lane"></div>
      <div class="finish-line"></div>
      <div class="runner" :class="{ jump: runnerState === 'jump', fall: runnerState === 'fall' }">
        字
      </div>
      <div class="question">
        <span>{{ questionParts.before }}</span>
        <strong>____</strong>
        <span>{{ questionParts.after }}</span>
      </div>
    </div>

    <div class="options">
      <button
        v-for="option in currentQuestion.options"
        :key="option"
        class="option"
        :class="optionClass(option)"
        :disabled="!gameRunning || picked !== null || isFinished"
        @click="check(option)"
      >
        {{ option }}
      </button>
    </div>

    <div class="footer">
      <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
        {{ feedback }}
      </p>
      <button v-if="!gameRunning && !isFinished" class="start" @click="startGame">开始闯关练习</button>
      <button v-if="picked !== null && !isFinished" class="start" @click="nextQuestion">下一题</button>
    </div>

    <div v-if="isFinished" class="result">
      <h3>{{ score >= 20 ? '通关成功' : '闯关结束' }}</h3>
      <p>最终分数：{{ score }} / 20</p>
      <button @click="resetGame">再来一局</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { runQuestions } from '../../data/addedGameData'
import { sample } from '../../utils/random'

const score = ref(10)
const life = ref(3)
const currentQuestion = ref(runQuestions[0])
const picked = ref(null)
const feedback = ref('选择“如何 / 怎么 / 均可”，答对前进一步。')
const feedbackKind = ref('')
const gameRunning = ref(false)
const runnerState = ref('')

const isFinished = computed(() => score.value >= 20 || life.value <= 0)
const questionParts = computed(() => {
  const [before = '', after = ''] = currentQuestion.value.sentence.split('__')
  return { before, after }
})

function startGame() {
  gameRunning.value = true
  feedback.value = '看清语境后再选择。'
  feedbackKind.value = ''
}

function nextQuestion() {
  currentQuestion.value = sample(runQuestions)
  picked.value = null
  runnerState.value = ''
  feedback.value = '看清语境后再选择。'
  feedbackKind.value = ''
}

function check(option) {
  if (!gameRunning.value || picked.value !== null || isFinished.value) {
    return
  }
  picked.value = option
  if (option === currentQuestion.value.answer) {
    score.value = Math.min(20, score.value + 1)
    runnerState.value = 'jump'
    feedbackKind.value = 'ok'
    feedback.value = '判断正确，继续前进。'
  } else {
    life.value -= 1
    score.value = Math.max(0, score.value - 1)
    runnerState.value = 'fall'
    feedbackKind.value = 'bad'
    feedback.value = `判断错误，答案是“${currentQuestion.value.answer}”。`
  }
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option === currentQuestion.value.answer) {
    return 'correct'
  }
  if (option === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

function resetGame() {
  score.value = 10
  life.value = 3
  gameRunning.value = false
  nextQuestion()
  feedback.value = '选择“如何 / 怎么 / 均可”，答对前进一步。'
}
</script>

<style scoped>
.run-game {
  position: relative;
}

.hud {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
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
  font-size: 18px;
  color: #2f5d50;
}

.reset,
.start,
.result button {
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

.track {
  position: relative;
  overflow: hidden;
  max-width: 440px;
  height: 520px;
  margin: 0 auto 22px;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  background: linear-gradient(180deg, #f8fafc 0%, #e0f2fe 100%);
}

.lane {
  position: absolute;
  left: 50%;
  top: 0;
  width: 120px;
  height: 100%;
  transform: translateX(-50%);
  background: repeating-linear-gradient(
    180deg,
    #d1d5db 0,
    #d1d5db 28px,
    #f9fafb 28px,
    #f9fafb 56px
  );
}

.finish-line {
  position: absolute;
  left: 0;
  right: 0;
  top: 74px;
  height: 4px;
  background: #2f5d50;
}

.runner {
  position: absolute;
  left: calc(50% - 34px);
  bottom: 54px;
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 16px;
  background: #174236;
  color: white;
  font-size: 32px;
  font-weight: 700;
  box-shadow: 0 14px 30px rgba(23, 66, 54, 0.28);
}

.runner.jump {
  animation: jump 0.55s ease;
}

.runner.fall {
  animation: fall 0.55s ease;
}

.question {
  position: absolute;
  left: 24px;
  right: 24px;
  top: 118px;
  padding: 18px;
  border-radius: 16px;
  background: white;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.1);
  color: #1f2937;
  font-size: 22px;
  line-height: 1.65;
  text-align: center;
}

.question strong {
  color: #2f5d50;
}

.options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  max-width: 520px;
  margin: 0 auto;
}

.option {
  padding: 16px;
  border: 1px solid #d1d5db;
  border-radius: 14px;
  background: white;
  color: #174236;
  font-size: 20px;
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
  min-height: 78px;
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

.start,
.result button {
  padding: 10px 22px;
  font-size: 15px;
}

.result {
  margin: 20px auto 0;
  max-width: 360px;
  padding: 22px;
  border-radius: 16px;
  background: #f0f7f4;
  text-align: center;
}

.result h3 {
  margin: 0 0 8px;
  color: #174236;
}

.result p {
  margin: 0 0 14px;
  color: #4b5563;
}

@keyframes jump {
  50% {
    transform: translateY(-62px);
  }
}

@keyframes fall {
  35% {
    transform: translateY(18px) rotate(-6deg);
  }
  70% {
    transform: translateY(0) rotate(6deg);
  }
}

@media (max-width: 560px) {
  .track {
    height: 440px;
  }

  .question {
    font-size: 18px;
  }

  .options {
    grid-template-columns: 1fr;
  }
}
</style>
