<template>
  <div v-if="hasError" class="error-boundary">
    <div class="error-container">
      <h2>🚨 页面出现异常</h2>
      <p class="error-message">{{ errorMessage }}</p>
      <details class="error-details" v-if="showDetails">
        <summary>查看详细信息</summary>
        <pre class="error-stack">{{ errorStack }}</pre>
        <div class="error-info">
          <p><strong>错误时间:</strong> {{ errorTime }}</p>
          <p><strong>页面路径:</strong> {{ currentUrl }}</p>
          <p><strong>用户代理:</strong> {{ userAgent }}</p>
        </div>
      </details>
      <div class="error-actions">
        <button @click="reload" class="btn-primary">刷新页面</button>
        <button @click="goHome" class="btn-secondary">回到首页</button>
        <button @click="reportError" class="btn-secondary">反馈问题</button>
      </div>
    </div>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
import { ref, onErrorCaptured, nextTick } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const hasError = ref(false)
const errorMessage = ref('')
const errorStack = ref('')
const errorTime = ref('')
const currentUrl = ref('')
const userAgent = ref('')
const showDetails = ref(false)

// 捕获组件错误
onErrorCaptured((error: Error, instance, info) => {
  console.error('Vue Error Boundary捕获到错误:', error, info)
  
  hasError.value = true
  errorMessage.value = error.message
  errorStack.value = error.stack || ''
  errorTime.value = new Date().toLocaleString()
  currentUrl.value = window.location.href
  userAgent.value = navigator.userAgent
  
  // 在开发环境显示详细信息
  showDetails.value = import.meta.env.DEV
  
  // 上报错误到监控系统
  if (window.monitor) {
    window.monitor.captureError(error, {
      componentInfo: info,
      errorBoundary: true
    })
  }
  
  // 阻止错误继续向上传播
  return false
})

// 刷新页面
const reload = () => {
  window.location.reload()
}

// 回到首页
const goHome = () => {
  hasError.value = false
  router.push('/')
}

// 反馈问题
const reportError = () => {
  // 这里可以集成反馈系统，比如打开反馈页面或发送邮件
  const subject = encodeURIComponent('前端错误反馈')
  const body = encodeURIComponent(`
错误信息: ${errorMessage.value}
错误时间: ${errorTime.value}
页面路径: ${currentUrl.value}
错误堆栈: ${errorStack.value}
  `)
  window.open(`mailto:support@example.com?subject=${subject}&body=${body}`)
}
</script>

<style scoped>
.error-boundary {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
  padding: 20px;
}

.error-container {
  max-width: 600px;
  background: white;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.error-container h2 {
  color: #dc3545;
  margin-bottom: 1rem;
}

.error-message {
  color: #6c757d;
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
}

.error-details {
  text-align: left;
  margin: 1.5rem 0;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  padding: 1rem;
}

.error-details summary {
  cursor: pointer;
  font-weight: bold;
  color: #495057;
}

.error-stack {
  background-color: #f8f9fa;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 0.875rem;
  margin: 1rem 0;
}

.error-info {
  font-size: 0.875rem;
  color: #6c757d;
}

.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary, .btn-secondary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.2s;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover {
  background-color: #0056b3;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background-color: #545b62;
}

@media (max-width: 768px) {
  .error-container {
    margin: 1rem;
    padding: 1.5rem;
  }
  
  .error-actions {
    flex-direction: column;
  }
}
</style>