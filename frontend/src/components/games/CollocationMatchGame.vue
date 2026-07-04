<template>
  <div class="collocation-game">
    <div class="topbar">
      <label>
        <span>学习话题</span>
        <select v-model="currentTopic" @change="initGame">
          <option v-for="topic in topicOptions" :key="topic.key" :value="topic.key">
            {{ topic.title }}
          </option>
        </select>
      </label>
      <div class="score">当前得分：{{ score }}</div>
      <button @click="shuffleWords">重新洗牌</button>
      <button @click="initGame">重新开局</button>
    </div>

    <div class="match-board">
      <section>
        <h3>左侧词语</h3>
        <button
          v-for="(item, index) in leftWords"
          :key="item.id"
          class="word-item"
          :class="{ selected: selectedLeft === index, done: item.done }"
          :disabled="item.done"
          @click="selectLeft(index)"
        >
          {{ item.text }}
        </button>
      </section>

      <section>
        <h3>右侧搭配</h3>
        <button
          v-for="(item, index) in rightWords"
          :key="item.id"
          class="word-item"
          :class="{ selected: selectedRight === index, done: item.done }"
          :disabled="item.done"
          @click="selectRight(index)"
        >
          {{ item.text }}
        </button>
      </section>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="winFlag" class="overlay">
      <div class="modal">
        <h3>本话题全部搭配完成</h3>
        <p>本次总得分：{{ score }} 分</p>
        <button @click="initGame">重新开始</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { collocationTopics } from '../../data/addedGameData'
import { shuffle } from '../../utils/random'

const topicOptions = Object.entries(collocationTopics).map(([key, value]) => ({
  key,
  title: value.title,
}))

const currentTopic = ref(topicOptions[0].key)
const score = ref(0)
const leftWords = ref([])
const rightWords = ref([])
const selectedLeft = ref(null)
const selectedRight = ref(null)
const feedback = ref('点击左侧词语，再点击右侧正确搭配。')
const feedbackKind = ref('')

const winFlag = computed(() => leftWords.value.length > 0 && leftWords.value.every((item) => item.done))

function buildWords() {
  const topic = collocationTopics[currentTopic.value]
  const pairs = topic.pairs.map(([left, right], id) => ({ id, left, right }))
  leftWords.value = pairs.map((item) => ({ id: item.id, text: item.left, done: false }))
  rightWords.value = shuffle(pairs).map((item) => ({ id: item.id, text: item.right, done: false }))
}

function initGame() {
  score.value = 0
  selectedLeft.value = null
  selectedRight.value = null
  feedback.value = '点击左侧词语，再点击右侧正确搭配。'
  feedbackKind.value = ''
  buildWords()
}

function shuffleWords() {
  const unfinished = shuffle(rightWords.value.filter((item) => !item.done))
  const done = rightWords.value.filter((item) => item.done)
  rightWords.value = [...unfinished, ...done]
  selectedRight.value = null
}

function selectLeft(index) {
  if (leftWords.value[index].done) {
    return
  }
  selectedLeft.value = selectedLeft.value === index ? null : index
  tryMatch()
}

function selectRight(index) {
  if (rightWords.value[index].done) {
    return
  }
  selectedRight.value = selectedRight.value === index ? null : index
  tryMatch()
}

function tryMatch() {
  if (selectedLeft.value === null || selectedRight.value === null) {
    return
  }

  const left = leftWords.value[selectedLeft.value]
  const right = rightWords.value[selectedRight.value]
  if (left.id === right.id) {
    left.done = true
    right.done = true
    score.value += 10
    feedback.value = `搭配正确：${left.text}${right.text}`
    feedbackKind.value = 'ok'
  } else {
    feedback.value = '搭配不对，再观察词义关系。'
    feedbackKind.value = 'bad'
  }
  selectedLeft.value = null
  selectedRight.value = null
}

initGame()
</script>

<style scoped>
.collocation-game {
  position: relative;
}

.topbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.topbar label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4b5563;
}

.topbar select {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: white;
  color: #1f2937;
}

.score {
  padding: 9px 14px;
  border-radius: 12px;
  background: #f0f7f4;
  color: #2f5d50;
  font-weight: 700;
}

.topbar button,
.modal button {
  padding: 10px 16px;
  border: none;
  border-radius: 12px;
  background: #2f5d50;
  color: white;
  cursor: pointer;
}

.match-board {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.match-board section {
  padding: 18px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #f9fafb;
}

.match-board h3 {
  margin: 0 0 14px;
  color: #174236;
  font-size: 18px;
}

.word-item {
  display: block;
  width: 100%;
  min-height: 48px;
  margin-bottom: 10px;
  padding: 12px 14px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  background: white;
  color: #1f2937;
  font-size: 17px;
  text-align: left;
  cursor: pointer;
  transition: 0.15s;
}

.word-item:hover:not(:disabled),
.word-item.selected {
  border-color: #2f5d50;
  background: #f0f7f4;
}

.word-item.done {
  border-color: #16a34a;
  background: #dcfce7;
  color: #166534;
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
  margin: 0 0 10px;
  color: #174236;
}

.modal p {
  margin: 0 0 16px;
  color: #4b5563;
}

@media (max-width: 680px) {
  .match-board {
    grid-template-columns: 1fr;
  }
}
</style>
