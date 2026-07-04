<template>
  <div class="poison-game">
    <div class="hud">
      <div class="hud-item">
        <span>得分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>答对</span>
        <strong>{{ rightCount }} / {{ total }}</strong>
      </div>
      <button class="reset" @click="initGame">重新开始</button>
    </div>

    <div class="poison-wrap">
      <span :style="{ width: poisonRate + '%' }"></span>
    </div>
    <p class="poison-text">毒药浓度：{{ poisonRate }}%</p>

    <div class="word-box" :class="feedbackKind">
      <div class="target-word">{{ currentWord.word }}</div>
      <p>{{ faceTip }}</p>
    </div>

    <div class="options">
      <button
        v-for="option in optionList"
        :key="option"
        class="option"
        :class="optionClass(option)"
        :disabled="picked !== null || showModal"
        @click="selectAnswer(option)"
      >
        {{ option }}
      </button>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="showModal" class="overlay">
      <div class="modal">
        <h3 :class="{ win: isWin }">{{ modalTitle }}</h3>
        <p>最终得分：{{ score }}</p>
        <p>答对：{{ rightCount }} / {{ total }}</p>
        <p>毒药浓度：{{ poisonRate }}%</p>
        <button @click="initGame">再来一局</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { allVocabulary } from '../../data/addedGameData'
import { distractors, sample, shuffle } from '../../utils/random'

const total = 12
const allPinyin = [...new Set(allVocabulary.map((item) => item.pinyin))]

const score = ref(0)
const rightCount = ref(0)
const answered = ref(0)
const poisonRate = ref(50)
const currentWord = ref(allVocabulary[0])
const optionList = ref([])
const picked = ref(null)
const feedback = ref('选出词语的正确拼音，答对会降低毒药浓度。')
const feedbackKind = ref('')
const showModal = ref(false)
const isWin = ref(false)
const usedWords = ref([])
let nextTimer = null

const faceTip = computed(() => {
  if (poisonRate.value >= 80) {
    return '浓度危险，下一题要谨慎。'
  }
  if (poisonRate.value <= 25) {
    return '状态稳定，继续保持。'
  }
  return '读准声母和韵母再选择。'
})
const modalTitle = computed(() => (isWin.value ? '解毒成功' : '挑战失败'))

function nextWord() {
  picked.value = null
  feedbackKind.value = ''
  if (usedWords.value.length >= allVocabulary.length) {
    usedWords.value = []
  }
  let item = sample(allVocabulary)
  while (usedWords.value.includes(item.word) && usedWords.value.length < allVocabulary.length) {
    item = sample(allVocabulary)
  }
  usedWords.value = [...usedWords.value, item.word]
  currentWord.value = item
  optionList.value = shuffle([item.pinyin, ...distractors(allPinyin, item.pinyin, 3)])
}

function finish(win) {
  isWin.value = win
  showModal.value = true
}

function selectAnswer(option) {
  if (picked.value !== null || showModal.value) {
    return
  }

  picked.value = option
  answered.value += 1
  if (option === currentWord.value.pinyin) {
    score.value += 10
    rightCount.value += 1
    poisonRate.value = Math.max(0, poisonRate.value - 8)
    feedbackKind.value = 'ok'
    feedback.value = '答对了，毒药浓度下降。'
  } else {
    poisonRate.value = Math.min(100, poisonRate.value + 12)
    feedbackKind.value = 'bad'
    feedback.value = `答错了，正确拼音是 ${currentWord.value.pinyin}。`
  }

  if (poisonRate.value >= 100) {
    finish(false)
    return
  }
  if (answered.value >= total) {
    finish(poisonRate.value < 100)
    return
  }

  window.clearTimeout(nextTimer)
  nextTimer = window.setTimeout(nextWord, 850)
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option === currentWord.value.pinyin) {
    return 'correct'
  }
  if (option === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

function initGame() {
  window.clearTimeout(nextTimer)
  score.value = 0
  rightCount.value = 0
  answered.value = 0
  poisonRate.value = 50
  showModal.value = false
  isWin.value = false
  usedWords.value = []
  feedback.value = '选出词语的正确拼音，答对会降低毒药浓度。'
  nextWord()
}

initGame()
onBeforeUnmount(() => window.clearTimeout(nextTimer))
</script>

<style scoped>
.poison-game {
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
.modal button {
  margin-left: auto;
  padding: 10px 18px;
  border: none;
  border-radius: 12px;
  background: #2f5d50;
  color: white;
  font-size: 14px;
  cursor: pointer;
}

.poison-wrap {
  height: 18px;
  overflow: hidden;
  border-radius: 999px;
  background: #dcfce7;
}

.poison-wrap span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #f59e0b, #dc2626);
  transition: width 0.25s;
}

.poison-text {
  margin: 8px 0 22px;
  color: #6b7280;
  text-align: center;
}

.word-box {
  max-width: 420px;
  margin: 0 auto 24px;
  padding: 28px 22px;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  background: #fffdf3;
  text-align: center;
  transition: 0.2s;
}

.word-box.ok {
  border-color: #16a34a;
  background: #f0fdf4;
}

.word-box.bad {
  border-color: #dc2626;
  background: #fef2f2;
}

.target-word {
  color: #174236;
  font-size: 52px;
  font-weight: 800;
  line-height: 1.1;
}

.word-box p {
  margin: 12px 0 0;
  color: #6b7280;
}

.options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  max-width: 560px;
  margin: 0 auto;
}

.option {
  padding: 16px;
  border: 1px solid #d1d5db;
  border-radius: 14px;
  background: white;
  color: #174236;
  font-size: 20px;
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

.feedback {
  min-height: 24px;
  margin: 18px 0 0;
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
  width: min(360px, calc(100% - 32px));
  padding: 26px;
  border-radius: 18px;
  background: white;
  text-align: center;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin: 0 0 12px;
  color: #dc2626;
  font-size: 26px;
}

.modal h3.win {
  color: #16a34a;
}

.modal p {
  margin: 8px 0;
  color: #4b5563;
}

.modal button {
  margin: 16px 0 0;
}

@media (max-width: 560px) {
  .options {
    grid-template-columns: 1fr;
  }

  .target-word {
    font-size: 42px;
  }
}
</style>
