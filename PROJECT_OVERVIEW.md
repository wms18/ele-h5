# Vue 3 聊天应用项目概览

## 📋 项目简介

这是一个基于 Vue 3 + TypeScript + Vite 构建的现代化聊天应用。项目将原有的 JavaScript 聊天功能重构为 Vue 3 组件，采用 Composition API 和现代化的开发模式。

## 🚀 技术栈

- **前端框架**: Vue 3 (Composition API)
- **开发语言**: TypeScript
- **构建工具**: Vite
- **路由管理**: Vue Router 4
- **包管理器**: pnpm
- **实时通信**: WebSocket

## 📁 项目结构

```
src/
├── App.vue                 # 主应用组件
├── main.ts                 # 应用入口文件
├── style.css              # 全局样式
├── router/
│   └── index.ts           # 路由配置
├── views/
│   ├── Home.vue           # 首页组件
│   └── Chat.vue           # 聊天页面组件
├── components/
│   └── HelloWorld.vue     # 示例组件
├── composables/
│   └── useChat.ts         # 聊天功能组合式函数
└── assets/                # 静态资源
```

## ✨ 主要功能

### 🏠 首页 (Home.vue)
- 现代化的欢迎界面
- 项目特性展示
- 导航到聊天室

### 💬 聊天室 (Chat.vue)
- 实时聊天功能
- 用户列表显示
- 未读消息提醒
- 聊天历史记录
- 响应式设计

### 🔧 组合式函数 (useChat.ts)
- WebSocket 连接管理
- 消息发送和接收
- 用户状态管理
- API 调用封装
- 错误处理和降级

## 🛠️ 开发指南

### 安装依赖
```bash
pnpm install
```

### 启动开发服务器
```bash
pnpm dev
```

### 构建生产版本
```bash
pnpm build
```

### 预览生产构建
```bash
pnpm preview
```

## 🔌 API 接口

项目设计了以下 API 接口（需要后端支持）：

- `POST /oauth/token` - 获取访问令牌
- `GET /chat/username/:userId` - 获取用户名
- `POST /chat/history` - 获取聊天历史
- `POST /chat/count/unread` - 获取未读消息数
- `POST /chat/read/message` - 标记消息为已读
- `WebSocket /accesscontrol` - 实时消息通信

## 🎨 样式特性

- 现代化的 UI 设计
- 响应式布局
- 深色/浅色主题适配
- 平滑的动画过渡
- 自定义滚动条

## 📱 响应式设计

- 桌面端：完整的双栏布局
- 移动端：堆叠式布局
- 自适应字体和间距
- 触摸友好的交互

## 🔧 配置说明

### WebSocket 配置
在 `src/views/Chat.vue` 中修改 WebSocket 配置：

```typescript
const {
  // ... other properties
} = useChat({
  ws_url: 'ws://your-websocket-server',
  http_url: 'http://your-api-server',
  systemName: 'your-system-name'
})
```

### 路由配置
在 `src/router/index.ts` 中添加新路由：

```typescript
const routes: RouteRecordRaw[] = [
  // 现有路由...
  {
    path: '/new-page',
    name: 'NewPage',
    component: () => import('../views/NewPage.vue')
  }
]
```

## 🚀 部署建议

1. **开发环境**: 使用 `pnpm dev` 启动本地开发服务器
2. **测试环境**: 使用 `pnpm build && pnpm preview` 测试生产构建
3. **生产环境**: 将 `dist` 目录部署到静态文件服务器

## 🔄 从原始 JavaScript 的迁移

原始的 JavaScript 聊天功能已经重构为：

1. **模块化**: 分离为独立的 Vue 组件和组合式函数
2. **类型安全**: 使用 TypeScript 提供完整的类型检查
3. **响应式**: 利用 Vue 3 的响应式系统管理状态
4. **可维护性**: 采用现代化的代码组织方式
5. **可扩展性**: 便于添加新功能和组件

## 📝 开发注意事项

1. 确保后端 API 服务正常运行
2. 配置正确的 WebSocket 和 HTTP 服务地址
3. 处理网络错误和连接异常
4. 实现用户认证和权限控制
5. 添加消息加密和安全措施

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交代码变更
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证。