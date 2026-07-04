<template>
  <section v-if="lesson" class="detail-panel">
    <div class="video-box">
      <div v-if="lesson.videoUrl" class="video-player">
        <video controls :src="lesson.videoUrl"></video>
      </div>

      <div v-else class="video-placeholder">
        <div>
          <div class="play-icon">▶</div>
          <p>这里将展示 AIGC 生成后的短视频</p>
        </div>
        <strong>{{ lesson.targetText }}</strong>
      </div>
    </div>

    <div class="detail-header">
      <div class="target-text">{{ lesson.targetText }}</div>

      <div>
        <h2>{{ lesson.title }}</h2>
        <p>{{ lesson.type }} ｜ {{ lesson.level }} ｜ {{ lesson.duration }}</p>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-box">
        <h3>教学目标</h3>
        <p>{{ lesson.teachingGoal }}</p>
      </div>

      <div class="info-box">
        <h3>AIGC 工具定位</h3>
        <p>{{ lesson.aiTool }}</p>
      </div>
    </div>

    <div class="section">
      <h3>AIGC 视频脚本</h3>
      <ol>
        <li v-for="item in lesson.script" :key="item">
          {{ item }}
        </li>
      </ol>
    </div>

    <div class="section">
      <h3>生成提示词 Prompt</h3>
      <p class="prompt">{{ lesson.prompt }}</p>
    </div>

    <div class="section">
      <h3>课后任务</h3>
      <ul>
        <li v-for="task in lesson.tasks" :key="task">
          {{ task }}
        </li>
      </ul>
    </div>

    <div class="section">
      <h3>关键词</h3>
      <div class="tag-list">
        <span v-for="item in lesson.keywords" :key="item">
          {{ item }}
        </span>
      </div>
    </div>
  </section>

  <section v-else class="empty-panel">
    <h2>请选择一个短视频教学资源</h2>
    <p>点击左侧卡片后，这里会显示脚本、提示词、教学目标和课后任务。</p>
  </section>
</template>

<script setup>
defineProps({
  lesson: {
    type: Object,
    default: null,
  },
})
</script>

<style scoped>
.detail-panel,
.empty-panel {
  border: 1px solid rgba(25, 52, 48, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.94);
  padding: 28px;
  box-shadow: 0 22px 58px rgba(23, 33, 29, 0.1);
}

.video-box {
  margin-bottom: 24px;
}

.video-player video {
  width: 100%;
  border-radius: 8px;
}

.video-placeholder {
  position: relative;
  height: 280px;
  overflow: hidden;
  border-radius: 8px;
  background:
    linear-gradient(135deg, rgba(23, 63, 56, 0.96), rgba(140, 30, 34, 0.9)),
    #173f38;
  color: white;
  display: grid;
  place-items: center;
  text-align: center;
}

.video-placeholder::before {
  position: absolute;
  inset: 0;
  content: '';
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    linear-gradient(180deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 34px 34px;
  opacity: 0.24;
}

.video-placeholder > div {
  position: relative;
  z-index: 1;
}

.video-placeholder strong {
  position: absolute;
  right: 28px;
  bottom: -16px;
  color: rgba(255, 255, 255, 0.18);
  font-size: 132px;
  font-weight: 900;
  line-height: 1;
}

.play-icon {
  width: 68px;
  height: 68px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.16);
  font-size: 30px;
  margin: 0 auto 12px;
}

.video-placeholder p {
  margin: 0;
  color: rgba(255, 255, 255, 0.84);
  font-weight: 700;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
}

.target-text {
  width: 90px;
  height: 90px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(23, 63, 56, 0.1);
  border-radius: 8px;
  background: linear-gradient(180deg, #f2f7f4, #ffffff);
  color: #173f38;
  font-size: 54px;
  font-weight: 900;
  box-shadow: inset 0 -10px 24px rgba(23, 63, 56, 0.08);
}

.detail-header h2 {
  margin: 0 0 8px;
  color: #13251f;
  font-size: 26px;
  font-weight: 900;
  line-height: 1.28;
}

.detail-header p {
  margin: 0;
  color: #6b756f;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 24px;
}

.info-box {
  border: 1px solid rgba(25, 52, 48, 0.1);
  border-radius: 8px;
  background: #f8fafc;
  padding: 18px;
}

.info-box h3,
.section h3 {
  margin-top: 0;
  color: #13251f;
  font-weight: 900;
}

.info-box p,
.section li {
  color: #46554e;
  line-height: 1.8;
}

.section {
  margin-top: 24px;
}

.section ol,
.section ul {
  margin-bottom: 0;
  padding-left: 22px;
}

.prompt {
  background:
    linear-gradient(180deg, rgba(248, 250, 252, 0.94), rgba(247, 241, 232, 0.45)),
    #f8fafc;
  border-left: 4px solid #8c1e22;
  padding: 16px;
  border-radius: 8px;
  color: #46554e;
  line-height: 1.8;
}

.tag-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tag-list span {
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(23, 63, 56, 0.08);
  color: #34453f;
  font-weight: 700;
}

@media (max-width: 800px) {
  .info-grid {
    grid-template-columns: 1fr;
  }

  .detail-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
