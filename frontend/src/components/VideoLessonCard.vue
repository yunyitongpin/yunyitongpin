<template>
  <button class="video-card" :class="{ active: isActive }" @click="$emit('select', lesson)">
    <div class="cover-wrap">
      <img :src="lesson.cover" :alt="lesson.title" />
      <span class="target-mark">{{ lesson.targetText }}</span>
    </div>

    <div class="content">
      <div class="top-line">
        <span>{{ lesson.type }}</span>
        <span>{{ lesson.duration }}</span>
      </div>

      <h3>{{ lesson.title }}</h3>

      <p class="target">教学对象：{{ lesson.targetText }}</p>

      <div class="tags">
        <span>{{ lesson.level }}</span>
        <span>{{ lesson.aiTool }}</span>
      </div>
    </div>
  </button>
</template>

<script setup>
defineProps({
  lesson: {
    type: Object,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['select'])
</script>

<style scoped>
.video-card {
  width: 100%;
  padding: 0;
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.92);
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  box-shadow: 0 16px 42px rgba(23, 33, 29, 0.08);
  transition:
    transform 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.22s ease,
    background 0.22s ease;
}

.video-card:hover {
  transform: translateY(-4px);
  border-color: rgba(23, 63, 56, 0.34);
  box-shadow: 0 24px 58px rgba(23, 33, 29, 0.14);
}

.video-card.active {
  border-color: rgba(140, 30, 34, 0.45);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 241, 232, 0.72)),
    white;
}

.cover-wrap {
  position: relative;
  overflow: hidden;
  background: #13251f;
}

.cover-wrap::after {
  position: absolute;
  inset: auto 0 0;
  height: 46%;
  content: '';
  background: linear-gradient(180deg, transparent, rgba(19, 37, 31, 0.68));
}

.video-card img {
  width: 100%;
  aspect-ratio: 16 / 9;
  display: block;
  object-fit: cover;
  transition: transform 0.28s ease;
}

.video-card:hover img {
  transform: scale(1.04);
}

.target-mark {
  position: absolute;
  left: 14px;
  bottom: 12px;
  z-index: 1;
  color: white;
  font-size: 42px;
  font-weight: 900;
  line-height: 1;
  text-shadow: 0 10px 26px rgba(0, 0, 0, 0.42);
}

.content {
  padding: 16px;
}

.top-line {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #6b756f;
  font-size: 12px;
  font-weight: 700;
}

.top-line span {
  font-weight: 700;
}

h3 {
  margin: 10px 0;
  color: #13251f;
  font-size: 18px;
  font-weight: 900;
  line-height: 1.4;
}

.target {
  margin: 0 0 10px;
  color: #46554e;
}

.tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tags span {
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(23, 63, 56, 0.08);
  color: #34453f;
  font-size: 12px;
  font-weight: 700;
}
</style>
