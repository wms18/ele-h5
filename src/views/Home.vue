<template>
  <div class="home">
    <div class="hero">
      <h1>欢迎使用 Vue 3 应用</h1>
      <p>这是一个现代化的 Vue 3 + TypeScript + Vite 项目</p>
      <div class="actions">
        <router-link to="/chat" class="btn btn-primary">
          进入聊天室
        </router-link>
      </div>
    </div>
    
    <div class="features">
      <div class="feature-card">
        <h3>⚡ 快速开发</h3>
        <p>基于 Vite 的极速热重载</p>
      </div>
      <div class="feature-card">
        <h3>🔧 TypeScript</h3>
        <p>完整的类型安全支持</p>
      </div>
      <div class="feature-card">
        <h3>📱 响应式设计</h3>
        <p>适配各种设备屏幕</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 页面逻辑
</script>

<style scoped>
.home {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.hero {
  text-align: center;
  padding: 4rem 0;
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  background: linear-gradient(45deg, #42b883, #35495e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero p {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 2rem;
}

.actions {
  margin-top: 2rem;
}

.btn {
  padding: 12px 24px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-primary:hover {
  background: #369870;
  transform: translateY(-2px);
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 4rem;
}

.feature-card {
  padding: 2rem;
  border-radius: 12px;
  background: white;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-4px);
}

.feature-card h3 {
  margin-bottom: 1rem;
  color: #35495e;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
}
</style>