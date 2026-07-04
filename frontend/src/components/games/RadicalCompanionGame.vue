<template>
  <div class="companion-game">
    <div class="hud">
      <div class="score">得分：{{ score }}</div>
      <button @click="newRound">新的一局</button>
    </div>

    <div class="categories">
      <button
        v-for="(category, index) in radicalCategories"
        :key="category.radical"
        class="category-card"
        :class="{ completed: isCatComplete(index) }"
        @click="clickCategory(index)"
      >
        <strong>{{ category.radical }}</strong>
        <span>{{ category.name }}</span>
        <small>剩余 {{ getRemain(index) }}</small>
      </button>
    </div>

    <div class="characters-area">
      <p>点击汉字，再点击上方对应偏旁归类。</p>
      <div class="chars-grid">
        <button
          v-for="char in currentRoundChars"
          :key="char"
          class="char-card"
          :class="{ selected: selectedChar === char, hidden: charState[char]?.correct }"
          :disabled="charState[char]?.correct"
          @click="clickChar(char)"
        >
          {{ char }}
        </button>
      </div>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="winFlag" class="overlay">
      <div class="modal">
        <h3>归类完成</h3>
        <p>得分：{{ score }}</p>
        <button @click="newRound">再来一局</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { radicalCategories } from '../../data/addedGameData'
import { shuffle } from '../../utils/random'

const charToCat = new Map()
radicalCategories.forEach((category, index) => {
  category.chars.forEach((char) => charToCat.set(char, index))
})

const allChars = radicalCategories.flatMap((category) => category.chars)
const score = ref(0)
const selectedChar = ref(null)
const currentRoundChars = ref([])
const charState = ref({})
const feedback = ref('点击汉字，再点击对应偏旁归类。')
const feedbackKind = ref('')

const winFlag = computed(
  () =>
    currentRoundChars.value.length > 0 &&
    currentRoundChars.value.every((char) => charState.value[char]?.correct),
)

function newRound() {
  score.value = 0
  selectedChar.value = null
  currentRoundChars.value = shuffle(allChars)
  charState.value = Object.fromEntries(
    currentRoundChars.value.map((char) => [char, { correct: false, penalized: false }]),
  )
  feedback.value = '点击汉字，再点击对应偏旁归类。'
  feedbackKind.value = ''
}

function clickChar(char) {
  if (charState.value[char]?.correct) {
    return
  }
  selectedChar.value = selectedChar.value === char ? null : char
}

function clickCategory(categoryIndex) {
  if (!selectedChar.value) {
    feedback.value = '请先点击一个汉字。'
    feedbackKind.value = 'bad'
    return
  }

  const char = selectedChar.value
  const state = charState.value[char]
  if (charToCat.get(char) === categoryIndex) {
    state.correct = true
    if (!state.penalized) {
      score.value += 5
    }
    feedback.value = `“${char}”归类正确。`
    feedbackKind.value = 'ok'
  } else {
    if (!state.penalized) {
      state.penalized = true
      score.value = Math.max(0, score.value - 5)
    }
    feedback.value = `“${char}”不属于这个偏旁。`
    feedbackKind.value = 'bad'
  }
  selectedChar.value = null
}

function isCatComplete(index) {
  const category = radicalCategories[index]
  return category.chars.every((char) => charState.value[char]?.correct)
}

function getRemain(index) {
  const category = radicalCategories[index]
  return category.chars.filter((char) => !charState.value[char]?.correct).length
}

newRound()
</script>

<style scoped>
.companion-game {
  position: relative;
}

.hud {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.score {
  padding: 9px 14px;
  border-radius: 12px;
  background: #f0f7f4;
  color: #2f5d50;
  font-weight: 700;
}

.hud button,
.modal button {
  padding: 10px 16px;
  border: none;
  border-radius: 12px;
  background: #2f5d50;
  color: white;
  cursor: pointer;
}

.categories {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 22px;
}

.category-card {
  display: flex;
  min-height: 124px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid #d1d5db;
  border-radius: 16px;
  background: white;
  color: #174236;
  cursor: pointer;
  transition: 0.15s;
}

.category-card:hover {
  border-color: #2f5d50;
  transform: translateY(-2px);
}

.category-card.completed {
  border-color: #16a34a;
  background: #dcfce7;
}

.category-card strong {
  font-size: 42px;
  line-height: 1;
}

.category-card span {
  font-weight: 700;
}

.category-card small {
  color: #6b7280;
}

.characters-area {
  padding: 18px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #f9fafb;
}

.characters-area p {
  margin: 0 0 14px;
  color: #6b7280;
  text-align: center;
}

.chars-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 10px;
}

.char-card {
  aspect-ratio: 1 / 1;
  border: 1px solid #d1d5db;
  border-radius: 14px;
  background: white;
  color: #174236;
  font-size: 32px;
  font-weight: 800;
  cursor: pointer;
  transition: 0.15s;
}

.char-card.selected {
  border-color: #2f5d50;
  background: #f0f7f4;
  transform: translateY(-2px);
}

.char-card.hidden {
  visibility: hidden;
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

@media (max-width: 760px) {
  .categories {
    grid-template-columns: repeat(2, 1fr);
  }

  .chars-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
