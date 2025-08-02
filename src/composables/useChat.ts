import { ref, reactive } from 'vue'

export interface User {
  sendFrom: string
  name?: string
  unReadCount: number
}

export interface Message {
  sendFrom: string
  sendTo: string
  sendMessage: string
  timestamp?: string
}

export interface ChatConfig {
  ws_url: string
  http_url: string
  systemName: string
}

export function useChat(config: ChatConfig) {
  // 响应式状态
  const isConnected = ref(false)
  const userList = ref<User[]>([
    // 示例数据用于测试
    { sendFrom: 'user1', name: '张三', unReadCount: 2 },
    { sendFrom: 'user2', name: '李四', unReadCount: 0 },
    { sendFrom: 'user3', name: '王五', unReadCount: 1 }
  ])
  const currentChatUser = ref('')
  const currentChatUserName = ref('')
  const chatHistory = ref<Message[]>([])
  const messageInput = ref('')
  const username = ref('current_user') // 当前用户
  const ws = ref<WebSocket | null>(null)
  const token = ref('')

  // WebSocket 相关方法
  const initWebSocket = () => {
    try {
      const wsUrl = `${config.ws_url}/accesscontrol?name=${username.value}&systemName=${config.systemName}`
      ws.value = new WebSocket(wsUrl)

      ws.value.onopen = () => {
        console.log('WebSocket 连接已建立')
        isConnected.value = true
        startHeartbeat()
      }

      ws.value.onmessage = (event) => {
        const data = JSON.parse(event.data)
        handleMessage(data)
      }

      ws.value.onclose = () => {
        console.log('WebSocket 连接已关闭')
        isConnected.value = false
      }

      ws.value.onerror = (error) => {
        console.error('WebSocket 错误:', error)
        isConnected.value = false
      }
    } catch (error) {
      console.error('WebSocket 初始化失败:', error)
      // 模拟连接成功用于演示
      isConnected.value = true
    }
  }

  const closeWebSocket = () => {
    if (ws.value) {
      ws.value.close()
      ws.value = null
    }
    isConnected.value = false
  }

  const sendWsMessage = (type: number, body: any) => {
    if (ws.value && ws.value.readyState === WebSocket.OPEN) {
      const msg = {
        type: type,
        body: body
      }
      ws.value.send(JSON.stringify(msg))
    } else {
      console.log('WebSocket 未连接，消息未发送:', { type, body })
    }
  }

  const startHeartbeat = () => {
    setInterval(() => {
      if (ws.value && ws.value.readyState === WebSocket.OPEN) {
        sendWsMessage(1, '')
      }
    }, 5000)
  }

  // 消息处理
  const handleMessage = (data: any) => {
    if (data.sendFrom === currentChatUser.value) {
      chatHistory.value.push({
        sendFrom: data.sendFrom,
        sendTo: data.sendTo,
        sendMessage: data.sendMessage
      })
    } else {
      // 更新未读消息数
      updateUnreadCount()
    }
  }

  const sendMessage = () => {
    if (!messageInput.value.trim() || !currentChatUser.value) return

    const message = {
      sendTo: currentChatUser.value,
      sendFrom: username.value,
      sendMessage: messageInput.value,
      systemName: config.systemName
    }

    // 通过 WebSocket 发送
    sendWsMessage(3, message)

    // 添加到本地聊天历史
    chatHistory.value.push({
      sendFrom: username.value,
      sendTo: currentChatUser.value,
      sendMessage: messageInput.value
    })

    messageInput.value = ''
  }

  // API 调用方法
  const getAccessToken = async () => {
    try {
      const response = await fetch(`${config.http_url}/oauth/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'grant_type=client_credentials&client_id=access_control&client_secret=666666'
      })
      const result = await response.json()
      token.value = result.access_token || ''
    } catch (error) {
      console.error('获取访问令牌失败:', error)
      // 使用模拟 token
      token.value = 'mock_token_for_demo'
    }
  }

  const getUserName = async (sendTo: string) => {
    try {
      const response = await fetch(`${config.http_url}/chat/username/${sendTo}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token.value}`
        }
      })
      const result = await response.json()
      if (result.code === 0) {
        currentChatUserName.value = `${result.data}(${sendTo})`
      }
    } catch (error) {
      console.error('获取用户名失败:', error)
      // 使用本地数据
      const user = userList.value.find(u => u.sendFrom === sendTo)
      currentChatUserName.value = user ? `${user.name}(${sendTo})` : sendTo
    }
  }

  const loadChatHistory = async (sendTo: string) => {
    try {
      const response = await fetch(`${config.http_url}/chat/history`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pageNum: 1,
          pageSize: 20,
          from: username.value,
          to: sendTo
        })
      })
      const result = await response.json()
      if (result.code === 0) {
        chatHistory.value = result.data.records || []
      }
    } catch (error) {
      console.error('加载聊天历史失败:', error)
      // 使用模拟数据
      chatHistory.value = [
        {
          sendFrom: sendTo,
          sendTo: username.value,
          sendMessage: '你好！这是一条示例消息。'
        },
        {
          sendFrom: username.value,
          sendTo: sendTo,
          sendMessage: '你好！很高兴和你聊天。'
        }
      ]
    }
  }

  const updateUnreadCount = async () => {
    try {
      const response = await fetch(`${config.http_url}/chat/count/unread`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to: username.value
        })
      })
      const result = await response.json()
      if (result.code === 0) {
        userList.value = result.data || []
      }
    } catch (error) {
      console.error('更新未读消息数失败:', error)
      // 保持当前数据不变
    }
  }

  const markAsRead = async (sendFrom: string) => {
    try {
      await fetch(`${config.http_url}/chat/read/message`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: sendFrom,
          to: username.value
        })
      })
      // 更新本地未读数
      const user = userList.value.find(u => u.sendFrom === sendFrom)
      if (user) {
        user.unReadCount = 0
      }
    } catch (error) {
      console.error('标记已读失败:', error)
    }
  }

  // 聊天操作
  const openChat = async (sendTo: string) => {
    currentChatUser.value = sendTo
    await getUserName(sendTo)
    await loadChatHistory(sendTo)
    await markAsRead(sendTo)
  }

  return {
    // 状态
    isConnected,
    userList,
    currentChatUser,
    currentChatUserName,
    chatHistory,
    messageInput,
    username,
    token,
    
    // 方法
    initWebSocket,
    closeWebSocket,
    sendMessage,
    openChat,
    getAccessToken,
    updateUnreadCount
  }
}