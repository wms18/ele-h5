<template>
  <div class="chat-page">
    <div class="chat-header">
      <router-link to="/" class="back-btn">← 返回首页</router-link>
      <h2>聊天室</h2>
      <div class="connection-status" :class="{ connected: isConnected }">
        {{ isConnected ? '已连接' : '未连接' }}
      </div>
    </div>

    <div class="chat-container">
      <!-- 用户列表 -->
      <div class="user-list">
        <h3>在线用户</h3>
        <div class="user-item" 
             v-for="user in userList" 
             :key="user.sendFrom"
             @click="openChat(user.sendFrom)"
             :class="{ active: currentChatUser === user.sendFrom }">
          <div class="user-info">
            <div class="user-name">{{ user.name || user.sendFrom }}</div>
            <div class="user-account">{{ user.sendFrom }}</div>
          </div>
          <div v-if="user.unReadCount > 0" class="unread-count">
            {{ user.unReadCount }}
          </div>
        </div>
      </div>

      <!-- 聊天区域 -->
      <div class="chat-area" v-if="currentChatUser">
        <div class="chat-header-info">
          <h4>{{ currentChatUserName }}</h4>
        </div>
        
        <div class="chat-messages" ref="chatMessages">
          <div v-for="(message, index) in chatHistory" 
               :key="index" 
               class="message-item"
               :class="{ 'message-right': message.sendFrom === username, 'message-left': message.sendFrom !== username }">
            <div class="message-content">
              {{ message.sendMessage }}
            </div>
          </div>
        </div>

        <div class="chat-input">
          <textarea 
            v-model="messageInput"
            @keydown="handleKeyDown"
            placeholder="输入消息..."
            class="message-textarea"></textarea>
          <button @click="sendMessage" class="send-btn">发送</button>
        </div>
      </div>

      <!-- 无选中用户时的提示 -->
      <div v-else class="no-chat-selected">
        <p>请选择一个用户开始聊天</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useChat } from '../composables/useChat'

// 聊天消息容器引用
const chatMessages = ref<HTMLElement>()

// 使用聊天组合式函数
const {
  isConnected,
  userList,
  currentChatUser,
  currentChatUserName,
  chatHistory,
  messageInput,
  username,
  initWebSocket,
  closeWebSocket,
  sendMessage: sendChatMessage,
  openChat,
  getAccessToken,
  updateUnreadCount
} = useChat({
  ws_url: 'ws://localhost:8080',
  http_url: 'http://localhost:8080',
  systemName: 'chat-system'
})

// 发送消息
const sendMessage = () => {
  sendChatMessage()
  scrollToBottom()
}

// 处理键盘事件
const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage()
  }
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatMessages.value) {
      chatMessages.value.scrollTop = chatMessages.value.scrollHeight
    }
  })
}

// 组件挂载
onMounted(async () => {
  await getAccessToken()
  initWebSocket()
  updateUnreadCount()
})

// 组件卸载
onUnmounted(() => {
  closeWebSocket()
})
</script>

<style scoped>
.chat-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  background: #42b883;
  color: white;
}

.back-btn {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.back-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.connection-status {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  background: #f56565;
  font-size: 0.875rem;
}

.connection-status.connected {
  background: #48bb78;
}

.chat-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.user-list {
  width: 300px;
  border-right: 1px solid #e2e8f0;
  background: #f7fafc;
}

.user-list h3 {
  padding: 1rem;
  margin: 0;
  background: #edf2f7;
  border-bottom: 1px solid #e2e8f0;
}

.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.user-item:hover {
  background: #edf2f7;
}

.user-item.active {
  background: #bee3f8;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 500;
  color: #2d3748;
}

.user-account {
  font-size: 0.875rem;
  color: #718096;
}

.unread-count {
  background: #f56565;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: bold;
}

.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chat-header-info {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f7fafc;
}

.chat-header-info h4 {
  margin: 0;
  color: #2d3748;
}

.chat-messages {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  background: white;
}

.message-item {
  margin-bottom: 1rem;
  display: flex;
}

.message-right {
  justify-content: flex-end;
}

.message-left {
  justify-content: flex-start;
}

.message-content {
  max-width: 70%;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  word-wrap: break-word;
}

.message-right .message-content {
  background: #42b883;
  color: white;
}

.message-left .message-content {
  background: #f1f5f9;
  color: #334155;
}

.chat-input {
  display: flex;
  padding: 1rem;
  border-top: 1px solid #e2e8f0;
  background: #f7fafc;
}

.message-textarea {
  flex: 1;
  min-height: 60px;
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  resize: none;
  outline: none;
  margin-right: 1rem;
}

.message-textarea:focus {
  border-color: #42b883;
}

.send-btn {
  padding: 0.75rem 1.5rem;
  background: #42b883;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.send-btn:hover {
  background: #369870;
}

.no-chat-selected {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #718096;
  font-size: 1.125rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-container {
    flex-direction: column;
  }
  
  .user-list {
    width: 100%;
    height: 200px;
  }
}
</style>